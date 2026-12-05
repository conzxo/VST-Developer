// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The allocation guard counts only what's allocated inside an RtScope.
#include "RtAlloc.h"
#include "Test.h"

namespace {
// Release builds may drop a new that's deleted unseen; storing the pointer here keeps every allocation real.
int* volatile g_sink = nullptr;
}  // namespace

TEST(alloc_guard_counts_only_inside_a_scope) {
  rtResetAllocations();
  g_sink = new int(1);
  delete g_sink;
  CHECK(rtAllocations() == 0);
  {
    RtScope scope;
    g_sink = new int(2);
    delete g_sink;
  }
  CHECK(rtAllocations() == 1);
  {
    RtScope scope;
    g_sink = new int[10];
    delete[] g_sink;
  }
  CHECK(rtAllocations() == 2);
  rtResetAllocations();
}
