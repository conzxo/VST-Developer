// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The allocation guard: counts every global operator new made on this thread while an RtScope is open. The test rig
// opens one around every Engine::process() call, so every audio test checks real-time safety.
#pragma once
#include <cstddef>

struct RtScope {
  RtScope();
  ~RtScope();
  RtScope(const RtScope&) = delete;
  RtScope& operator=(const RtScope&) = delete;
};

size_t rtAllocations();
void rtResetAllocations();
