// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Seeded random numbers: the same seed replays the same choices.
#include "Random.h"
#include "Test.h"

TEST(random_same_seed_same_sequence_and_uniform_in_range) {
  kit::Pcg32 a(42), b(42), c(43);
  bool same = true;
  for (int i = 0; i < 1000; ++i) same = same && a.next() == b.next();
  CHECK(same);
  kit::Pcg32 a2(42);
  bool differs = false;
  for (int i = 0; i < 4; ++i) differs = differs || a2.next() != c.next();
  CHECK(differs);
  kit::Pcg32 u(5);
  double sum = 0;
  bool inRange = true;
  for (int i = 0; i < 100000; ++i) {
    const double x = u.uniform();
    inRange = inRange && x >= 0.0 && x < 1.0;
    sum += x;
  }
  CHECK(inRange);
  CHECK_NEAR(sum / 100000, 0.5, 0.01);
}
