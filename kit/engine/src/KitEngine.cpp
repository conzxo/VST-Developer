// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
#include "KitEngine.h"

#include <algorithm>
#include <cmath>
#include "Denormals.h"
#include "Random.h"
#include "SeqLock.h"
#include "Spsc.h"
#include "Tuning.h"

namespace kit {
namespace {

double dbToAmp(double db) { return std::pow(10, db / 20); }

// A value that glides in a straight line to its target over a fixed number of frames, then holds it exactly.
struct Ramp {
  double value = 0, target = 0, step = 0;
  int64_t left = 0;
  void jump(double v) {
    value = target = v;
    left = 0;
  }
  void to(double v, int64_t frames) {
    target = v;
    left = std::max<int64_t>(frames, 1);
    step = (target - value) / double(left);
  }
  double next() {
    if (left > 0 && --left == 0) {
      value = target;
    } else if (left > 0) {
      value += step;
    }
    return value;
  }
};

}  // namespace

struct Engine::Impl {
  double rate = 48000;
  int channels = 2;
  int64_t smoothFrames = 1, fadeFrames = 1;
  double meterReleaseFrames = 1;
  Pcg32 random;

  double controls[kNumControls] = {0, 0, 0, 0};
  Ramp drive, level, wet;  // drive: the gain into tanh; wet: 1 effect, 0 bypassed
  Ramp autoMix;             // 1: auto gain on; glides like every control, so the switch never jumps
  bool started = false;

  SeqLock<Settings> settingsIn;
  Settings settings;
  Spsc<Report, 256> reports;
  double inMeter = 0, outMeter = 0;

  double driveGain() const {
    const double top = controls[kRange] >= 0.5 ? tuning::kDriveMaxDbHigh : tuning::kDriveMaxDbLow;
    return dbToAmp(std::clamp(controls[kDrive], 0.0, double(100)) / 100 * top);
  }
  double levelGain() const {
    return dbToAmp(std::clamp(controls[kLevel], tuning::kLevelMinDb, tuning::kLevelMaxDb));
  }
  double wetTarget() const { return controls[kBypass] >= 0.5 ? 0.0 : 1.0; }

  void apply(const Event& ev) {
    if (ev.type != Event::Type::Control || ev.id < 0 || ev.id >= kNumControls) return;
    controls[ev.id] = ev.value;
    drive.to(driveGain(), smoothFrames);
    level.to(levelGain(), smoothFrames);
    if (wet.target != wetTarget()) wet.to(wetTarget(), fadeFrames);
  }

  void run(const double* const* in, double* const* out, int from, int to) {
    for (int i = from; i < to; ++i) {
      const double d = drive.next(), l = level.next(), w = wet.next();
      const double norm = std::tanh(d);
      const double a = autoMix.next();
      const double gain = l * (a * norm / d + (1 - a));
      for (int c = 0; c < channels; ++c) {
        const double x = in[c][i];
        inMeter = std::max(inMeter, std::fabs(x));
        // Fully bypassed, the input goes through untouched, bit for bit.
        const double y = w == 0.0 ? x : w * (std::tanh(x * d) / norm * gain) + (1 - w) * x;
        out[c][i] = y;
        outMeter = std::max(outMeter, std::fabs(y));
      }
    }
  }
};

Engine::Engine() : impl_(new Impl) {}
Engine::~Engine() = default;

void Engine::prepare(double sampleRate, int /*maxBlock*/, int channels) {
  Impl& m = *impl_;
  m.rate = sampleRate;
  m.channels = std::clamp(channels, 1, 2);
  m.smoothFrames = std::max<int64_t>(1, std::llround(tuning::kSmoothMs * sampleRate / 1000));
  m.fadeFrames = std::max<int64_t>(1, std::llround(tuning::kBypassFadeMs * sampleRate / 1000));
  m.meterReleaseFrames = std::max(1.0, tuning::kMeterReleaseMs * sampleRate / 1000);
  if (!m.started) {
    m.controls[kLevel] = 0;
    m.controls[kDrive] = tuning::kDriveDefaultPct;
    m.controls[kRange] = 0;
    m.controls[kBypass] = 0;
    m.drive.jump(m.driveGain());
    m.level.jump(m.levelGain());
    m.wet.jump(m.wetTarget());
    m.autoMix.jump(m.settings.autoGain ? 1.0 : 0.0);
    m.started = true;
  }
}

void Engine::setSeed(uint64_t seed) { impl_->random = Pcg32(seed); }

void Engine::setSettings(const Settings& settings) { impl_->settingsIn.write(settings); }

bool Engine::popReport(Report& out) { return impl_->reports.pop(out); }

void Engine::process(const double* const* in, double* const* out, int nFrames, const HostTime& /*host*/,
                     const Event* events, int nEvents) {
  ScopedFlushDenormals noDenormals;
  Impl& m = *impl_;
  Settings s;
  if (m.settingsIn.tryRead(s)) {  // a write in progress: keep last block's settings
    if (s.autoGain != m.settings.autoGain) m.autoMix.to(s.autoGain ? 1.0 : 0.0, m.smoothFrames);
    m.settings = s;
  }
  if (nFrames <= 0) {  // hosts send parameter changes in empty blocks too: keep them
    for (int e = 0; e < nEvents; ++e) m.apply(events[e]);
    return;
  }

  const double fall = std::exp(-double(nFrames) / m.meterReleaseFrames);
  m.inMeter *= fall;
  m.outMeter *= fall;
  int at = 0;
  for (int e = 0; e < nEvents; ++e) {
    const int frame = std::min<int>(int(events[e].frame), nFrames);
    if (frame > at) {
      m.run(in, out, at, frame);
      at = frame;
    }
    m.apply(events[e]);
  }
  if (at < nFrames) m.run(in, out, at, nFrames);
  m.reports.push({Report::Kind::InputPeak, m.inMeter});   // a full queue drops it rather than wait
  m.reports.push({Report::Kind::OutputPeak, m.outMeter});
}

}  // namespace kit
