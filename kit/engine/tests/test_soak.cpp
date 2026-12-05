// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Ten minutes of a seeded script of what a player and the host do: every block checked for allocation by the rig; the
// output stays finite and under +24 dBFS.
#include <cstdio>
#include <ctime>
#include "KitEngine.h"
#include "Random.h"
#include "Rig.h"
#include "Test.h"
#include "Tuning.h"

using namespace kit;

namespace {
constexpr double kCeiling = 15.848931924611133;  // +24 dBFS
}

TEST(soak_ten_minutes_seeded) {
  Rig r;
  r.keep = false;
  Pcg32 script(7), noise(8);
  r.input = [&noise](int64_t, int) { return 0.9 * (2.0 * noise.uniform() - 1.0); };
  const std::clock_t t0 = std::clock();
  const int64_t end = r.frames(600);
  while (r.now() < end) {
    const uint32_t pick = script.next() % 6;
    const double u = script.uniform();
    switch (pick) {
      case 0: r.set(kLevel, tuning::kLevelMinDb + u * (tuning::kLevelMaxDb - tuning::kLevelMinDb)); break;
      case 1: r.set(kDrive, 100 * u); break;
      case 2: r.set(kRange, u < 0.5 ? 0 : 1); break;
      case 3: r.set(kBypass, u < 0.5 ? 0 : 1); break;
      case 4: r.noteOn(36 + int(u * 48), 1 + int(u * 126)); break;
      default: r.noteOff(36 + int(u * 48)); break;
    }
    r.run(0.01 + 0.49 * script.uniform());
  }
  std::printf("  soak: 600 s of audio in %.2f s of CPU\n", double(std::clock() - t0) / CLOCKS_PER_SEC);
  CHECK(r.finite);
  CHECK(r.peak < kCeiling);
  CHECK(r.peak > 0);
}
