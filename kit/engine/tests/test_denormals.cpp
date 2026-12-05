// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The denormal guard: tiny numbers become zero inside the scope, and only there.
#include "Denormals.h"
#include "Test.h"

TEST(denormals_flush_inside_the_scope_only) {
  volatile double tiny = 1e-310;
  {
    kit::ScopedFlushDenormals guard;
    volatile double half = tiny * 0.5;
    CHECK(half == 0.0);
  }
  volatile double half = tiny * 0.5;
  CHECK(half != 0.0);
}
