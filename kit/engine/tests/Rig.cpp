// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
#include "Rig.h"

#include <algorithm>
#include <cmath>
#include <cstring>
#include <string>
#include "RtAlloc.h"
#include "Test.h"

Rig::Rig(double r, int b, int ch, uint64_t seed) : rate(r), block(b), channels(ch) {
  e.prepare(rate, block, channels);
  e.setSeed(seed);
  for (int c = 0; c < 2; ++c) {
    in_[c].assign(size_t(block), 0.0);
    buf_[c].assign(size_t(block), 0.0);
  }
  pending_.reserve(64);
  blockEvents_.reserve(64);
}

int64_t Rig::frames(double seconds) const { return int64_t(std::llround(seconds * rate)); }

void Rig::schedule(int64_t frame, const kit::Event& ev) {
  const auto at = std::upper_bound(pending_.begin(), pending_.end(), frame,
                                   [](int64_t f, const Timed& t) { return f < t.frame; });
  pending_.insert(at, Timed{frame, ev});
}

void Rig::set(int control, double value) {
  kit::Event ev;
  ev.type = kit::Event::Type::Control;
  ev.id = control;
  ev.value = value;
  schedule(now_, ev);
}

void Rig::midi(uint8_t status, uint8_t d1, uint8_t d2, int64_t delay) {
  kit::Event ev;
  ev.type = kit::Event::Type::Midi;
  ev.midi[0] = status;
  ev.midi[1] = d1;
  ev.midi[2] = d2;
  schedule(now_ + std::max<int64_t>(delay, 0), ev);
}

void Rig::noteOn(int key, int velocity, int64_t delay) { midi(0x90, uint8_t(key), uint8_t(velocity), delay); }
void Rig::noteOff(int key, int64_t delay) { midi(0x80, uint8_t(key), 0, delay); }

void Rig::run(double seconds) { runFrames(frames(seconds)); }

void Rig::runFrames(int64_t total) {
  int64_t left = total;
  while (left > 0) {
    int n = block;
    if (!blockPattern.empty()) n = std::min(block, blockPattern[patternAt_++ % blockPattern.size()]);
    n = int(std::min<int64_t>(n, left));

    blockEvents_.clear();
    size_t used = 0;
    while (used < pending_.size() && pending_[used].frame < now_ + n) {
      kit::Event ev = pending_[used].ev;
      ev.frame = uint32_t(std::max<int64_t>(pending_[used].frame - now_, 0));
      blockEvents_.push_back(ev);
      ++used;
    }
    pending_.erase(pending_.begin(), pending_.begin() + long(used));

    for (int c = 0; c < channels; ++c) {
      for (int i = 0; i < n; ++i) in_[c][size_t(i)] = input(now_ + i, c);
    }
    const double* in[2] = {in_[0].data(), in_[1].data()};
    double* out[2] = {buf_[0].data(), buf_[1].data()};
    if (inPlace) {
      for (int c = 0; c < channels; ++c) std::memcpy(buf_[c].data(), in_[c].data(), sizeof(double) * size_t(n));
      in[0] = buf_[0].data();
      in[1] = buf_[1].data();
    }

    const size_t before = rtAllocations();
    {
      RtScope scope;
      e.process(in, out, n, host, blockEvents_.data(), int(blockEvents_.size()));
      if (onBlock) onBlock();
    }
    if (rtAllocations() != before) kit_test::fail("allocation in process() at frame " + std::to_string(now_));

    for (int c = 0; c < channels; ++c) {
      for (int i = 0; i < n; ++i) {
        const double v = buf_[c][size_t(i)];
        if (!std::isfinite(v)) {
          finite = false;
        } else {
          peak = std::max(peak, std::fabs(v));
        }
      }
      if (keep) this->out[c].insert(this->out[c].end(), buf_[c].begin(), buf_[c].begin() + n);
    }
    if (host.playing) host.ppq += double(n) * host.tempo / 60 / rate;
    now_ += n;
    left -= n;
  }
}

uint64_t Rig::outputHash() const {
  uint64_t h = 1469598103934665603ull;
  for (int c = 0; c < channels; ++c) {
    for (double v : out[c]) {
      uint64_t bits;
      std::memcpy(&bits, &v, sizeof bits);
      for (int byte = 0; byte < 8; ++byte) {
        h ^= (bits >> (8 * byte)) & 0xffu;
        h *= 1099511628211ull;
      }
    }
  }
  return h;
}
