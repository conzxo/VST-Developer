// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Drives an Engine in the tests. Only run() and runFrames() move time: every event lands on its exact frame, whatever
// the block size, and every process() call runs under the allocation guard: an allocation there fails the test.
#pragma once
#include <cstdint>
#include <functional>
#include <vector>
#include "KitEngine.h"

struct Rig {
  using Input = std::function<double(int64_t frame, int ch)>;

  explicit Rig(double rate = 48000, int block = 64, int channels = 2, uint64_t seed = 1);

  const double rate;
  const int block, channels;
  kit::Engine e;
  Input input = [](int64_t, int) { return 0.0; };
  std::vector<double> out[2];       // every output sample, per channel
  bool keep = true;                 // false: don't keep out (long runs)
  bool inPlace = false;             // process() gets the same buffers for in and out
  std::vector<int> blockPattern;    // when set, block sizes cycle through it (each at most block)
  kit::HostTime host;               // ppq moves on by frames x tempo / 60 / rate while playing
  std::function<void()> onBlock;    // when set, called inside the allocation guard right after each process()
  double peak = 0;                  // the largest output sample so far, kept or not
  bool finite = true;               // false once any output sample wasn't finite

  void set(int control, double value);  // a Control event now
  void midi(uint8_t status, uint8_t d1, uint8_t d2, int64_t delay = 0);
  void noteOn(int key, int velocity, int64_t delay = 0);
  void noteOff(int key, int64_t delay = 0);
  void run(double seconds);
  void runFrames(int64_t frames);
  int64_t now() const { return now_; }
  int64_t frames(double seconds) const;
  uint64_t outputHash() const;  // FNV-1a 64 over the bits of every kept sample, channel by channel

 private:
  struct Timed {
    int64_t frame;
    kit::Event ev;
  };
  void schedule(int64_t frame, const kit::Event& ev);
  std::vector<Timed> pending_;
  std::vector<kit::Event> blockEvents_;
  std::vector<double> in_[2], buf_[2];
  int64_t now_ = 0;
  size_t patternAt_ = 0;
};
