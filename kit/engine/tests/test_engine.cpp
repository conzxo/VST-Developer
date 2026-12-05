// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The demo engine, driven directly: its sound, its click-free bypass and smoothing, events on their frame, settings
// and reports across threads, and denormal input.
#include <algorithm>
#include <atomic>
#include <cmath>
#include <functional>
#include <thread>
#include <vector>
#include "KitEngine.h"
#include "Test.h"
#include "Tuning.h"

using namespace kit;

namespace {

constexpr double kRate = 48000;
constexpr double kPi = 3.14159265358979323846;

struct Timed {
  int64_t frame;
  int id;
  double value;
};

// Renders `frames` of `input` (the same on both channels) in blocks of `block`, with control events at absolute
// frames; returns the left channel.
std::vector<double> render(Engine& e, const std::function<double(int64_t)>& input, int64_t frames,
                           std::vector<Timed> events = {}, int block = 64) {
  std::vector<double> inL(block), inR(block), outL(block), outR(block), result;
  std::vector<Event> ev;
  ev.reserve(events.size());
  std::sort(events.begin(), events.end(), [](const Timed& a, const Timed& b) { return a.frame < b.frame; });
  size_t next = 0;
  for (int64_t at = 0; at < frames; at += block) {
    const int n = int(std::min<int64_t>(block, frames - at));
    for (int i = 0; i < n; ++i) inL[i] = inR[i] = input(at + i);
    ev.clear();
    while (next < events.size() && events[next].frame < at + n) {
      Event x;
      x.frame = uint32_t(events[next].frame - at);
      x.id = events[next].id;
      x.value = events[next].value;
      ev.push_back(x);
      ++next;
    }
    const double* in[2] = {inL.data(), inR.data()};
    double* out[2] = {outL.data(), outR.data()};
    e.process(in, out, n, HostTime{}, ev.data(), int(ev.size()));
    result.insert(result.end(), outL.begin(), outL.begin() + n);
  }
  return result;
}

double sine(int64_t f, double amp, double hz) { return amp * std::sin(2 * kPi * hz * double(f) / kRate); }

double maxStep(const std::vector<double>& x, size_t from = 1) {
  double m = 0;
  for (size_t i = std::max<size_t>(from, 1); i < x.size(); ++i) m = std::max(m, std::fabs(x[i] - x[i - 1]));
  return m;
}

double driveGain(double drivePct, int range) {
  const double top = range ? tuning::kDriveMaxDbHigh : tuning::kDriveMaxDbLow;
  return std::pow(10.0, drivePct / 100.0 * top / 20.0);
}

Engine& prepared(Engine& e) {
  e.prepare(kRate, 64, 2);
  return e;
}

}  // namespace

TEST(engine_matches_the_demo_formula_once_settled) {
  Engine e;
  prepared(e);
  const auto in = [](int64_t f) { return sine(f, 0.3, 440); };
  const std::vector<double> out =
      render(e, in, int64_t(0.5 * kRate), {{0, kLevel, 0}, {0, kDrive, 40}, {0, kRange, 0}});
  const double d = driveGain(40, 0);
  for (int64_t f = int64_t(0.4 * kRate); f < int64_t(0.5 * kRate); ++f) {
    CHECK_NEAR(out[size_t(f)], std::tanh(in(f) * d) / std::tanh(d), 1e-9);
  }
}

TEST(engine_bypass_passes_input_exactly_after_the_fade) {
  Engine e;
  prepared(e);
  const auto in = [](int64_t f) { return sine(f, 0.4, 330); };
  const std::vector<double> out = render(e, in, 4800, {{0, kBypass, 1}});
  const int64_t settled = int64_t(tuning::kBypassFadeMs * kRate / 1000) + 64;
  for (int64_t f = settled; f < 4800; ++f) CHECK(out[size_t(f)] == in(f));
}

TEST(engine_bypass_switch_never_clicks) {
  // 100 Hz: a period is 480 frames, so each switch lands a quarter period in, on the wave's peak, where dry and driven
  // are furthest apart and a switch without a fade jumps the most.
  const auto in = [](int64_t f) { return sine(f, 0.5, 100); };
  const int64_t len = int64_t(2 * kRate);
  Engine wet;
  prepared(wet);
  const std::vector<double> driven = render(wet, in, len, {{0, kDrive, 100}, {0, kRange, 1}});
  std::vector<double> dry(static_cast<size_t>(len));
  for (int64_t f = 0; f < len; ++f) dry[size_t(f)] = in(f);
  const double limit = 1.1 * std::max(maxStep(driven, 4800), maxStep(dry));

  Engine e;
  prepared(e);
  std::vector<Timed> ev = {{0, kDrive, 100}, {0, kRange, 1}};
  for (int i = 1; i < 8; ++i) ev.push_back({int64_t(i * 0.25 * kRate) + 120, kBypass, double(i % 2)});
  const std::vector<double> out = render(e, in, len, ev);
  CHECK(maxStep(out, 4800) <= limit);
}

TEST(engine_level_jump_is_smoothed) {
  const auto in = [](int64_t f) { return sine(f, 0.2, 200); };
  Engine settled;
  prepared(settled);
  const std::vector<double> loud = render(settled, in, 48000, {{0, kLevel, tuning::kLevelMaxDb}});
  const double limit = 1.1 * maxStep(loud, 24000);

  Engine e;
  prepared(e);
  const std::vector<double> out =
      render(e, in, 48000, {{0, kLevel, tuning::kLevelMinDb}, {24000 + 60, kLevel, tuning::kLevelMaxDb}});  // a peak
  CHECK(maxStep(out, 4800) <= limit);
}

TEST(engine_events_land_on_their_frame) {
  const auto in = [](int64_t f) { return sine(f, 0.3, 500); };
  Engine a, b;
  prepared(a);
  prepared(b);
  const std::vector<double> plain = render(a, in, 6400);
  const std::vector<double> moved = render(b, in, 6400, {{64 * 50 + 37, kLevel, -12}});
  for (int64_t f = 0; f < 64 * 50 + 37; ++f) CHECK(plain[size_t(f)] == moved[size_t(f)]);
  CHECK(plain[64 * 50 + 38] != moved[64 * 50 + 38]);
}

TEST(engine_settings_reach_process_without_blocking) {
  Engine e;
  prepared(e);
  std::atomic<bool> stop{false};
  std::thread ui([&] {
    Settings s;
    s.autoGain = true;
    while (!stop) e.setSettings(s);
  });
  // A quiet input: with auto gain, the drive's small-signal gain is taken back out, so the level stays near the input's.
  const auto in = [](int64_t f) { return sine(f, 0.001, 300); };
  const std::vector<double> out = render(e, in, 48000, {{0, kDrive, 100}, {0, kRange, 1}});
  stop = true;
  ui.join();
  double peak = 0;
  for (size_t i = 24000; i < out.size(); ++i) peak = std::max(peak, std::fabs(out[i]));
  CHECK_NEAR(peak, 0.001, 0.0001);
}

TEST(engine_reports_peaks_and_never_overflows) {
  Engine e;
  prepared(e);
  render(e, [](int64_t f) { return sine(f, 0.25, 100); }, 64 * 10000);
  Report r;
  int pops = 0;
  bool sawInput = false, sawOutput = false;
  while (e.popReport(r) && pops < 100000) {
    ++pops;
    if (r.kind == Report::Kind::InputPeak) sawInput = r.value > 0.2;
    if (r.kind == Report::Kind::OutputPeak) sawOutput = r.value > 0;
  }
  CHECK(pops > 0 && pops < 100000);
  CHECK(sawInput && sawOutput);
}

TEST(engine_process_is_finite_on_denormal_input) {
  Engine e;
  prepared(e);
  const std::vector<double> out = render(e, [](int64_t) { return 1e-310; }, 4800, {{0, kDrive, 50}});
  for (double v : out) CHECK(std::isfinite(v) && (v == 0.0 || std::fpclassify(v) == FP_NORMAL));
}

TEST(engine_events_in_a_zero_frame_block_still_land) {
  // Hosts send parameter changes in blocks of no frames (a VST3 flush); the change must not be lost.
  Engine e;
  prepared(e);
  Event ev;
  ev.frame = 0;
  ev.id = kLevel;
  ev.value = tuning::kLevelMinDb;
  e.process(nullptr, nullptr, 0, HostTime{}, &ev, 1);
  const auto in = [](int64_t f) { return sine(f, 0.3, 440); };
  const std::vector<double> out = render(e, in, int64_t(0.5 * kRate));
  const double d = driveGain(tuning::kDriveDefaultPct, 0), l = std::pow(10.0, tuning::kLevelMinDb / 20);
  for (int64_t f = int64_t(0.4 * kRate); f < int64_t(0.5 * kRate); ++f) {
    CHECK_NEAR(out[size_t(f)], std::tanh(in(f) * d) / std::tanh(d) * l, 1e-9);
  }
}

TEST(engine_starts_at_the_tuning_files_defaults) {
  Engine e;
  prepared(e);
  const auto in = [](int64_t f) { return sine(f, 0.3, 440); };
  const std::vector<double> out = render(e, in, 4800);
  const double d = driveGain(tuning::kDriveDefaultPct, 0);
  for (int64_t f = 0; f < 4800; ++f) CHECK_NEAR(out[size_t(f)], std::tanh(in(f) * d) / std::tanh(d), 1e-9);
}

TEST(engine_auto_gain_switch_never_clicks) {
  // A quiet sine through full drive: auto gain takes about 30 dB out, so a switch with no glide is a large jump.
  const auto in = [](int64_t f) { return sine(f, 0.01, 200); };
  const std::vector<Timed> setup = {{0, kDrive, 100}, {0, kRange, 1}};
  Engine plain, quiet;
  prepared(plain);
  prepared(quiet);
  Settings on;
  on.autoGain = true;
  quiet.setSettings(on);
  const double limit = 1.1 * std::max(maxStep(render(plain, in, 48000, setup), 4800),
                                      maxStep(render(quiet, in, 48000, setup), 4800));
  Engine e;
  prepared(e);
  // The switch lands a quarter period in (the period is 240 frames), on the wave's peak, where a jump is largest.
  std::vector<double> out = render(e, in, 24000 + 60, setup);
  e.setSettings(on);
  const std::vector<double> rest = render(e, [&](int64_t f) { return in(f + 24000 + 60); }, 24000);
  out.insert(out.end(), rest.begin(), rest.end());
  CHECK(maxStep(out, 4800) <= limit);
}
