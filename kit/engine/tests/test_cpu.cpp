// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The CPU budget: the heaviest case, timed by this thread's CPU time (what the engine costs, however busy the machine
// is). When the wall clock ran far longer than the CPU time, the machine was too busy to say, and the test skips.
#include <chrono>
#include <cstdio>
#include "KitEngine.h"
#include "Random.h"
#include "Rig.h"
#include "Test.h"
#if defined(_WIN32)
#include <windows.h>
#else
#include <time.h>
#endif

using namespace kit;

namespace {

double threadCpuSeconds() {
#if defined(_WIN32)
  FILETIME created, ended, kernel, user;
  GetThreadTimes(GetCurrentThread(), &created, &ended, &kernel, &user);
  const auto ticks = [](const FILETIME& t) { return (uint64_t(t.dwHighDateTime) << 32) | t.dwLowDateTime; };
  return double(ticks(kernel) + ticks(user)) * 1e-7;
#else
  timespec t{};
  clock_gettime(CLOCK_THREAD_CPUTIME_ID, &t);
  return double(t.tv_sec) + 1e-9 * double(t.tv_nsec);
#endif
}

// The demo's budget: 2% of real time for the heaviest case. A real engine sets its own from its design.
constexpr double kBudget = 0.02;

}  // namespace

TEST(cpu_budget_heaviest_case) {
  Rig r;
  r.keep = false;
  Pcg32 noise(3);
  r.input = [&noise](int64_t, int) { return 2.0 * noise.uniform() - 1.0; };
  Settings s;
  s.autoGain = true;
  r.e.setSettings(s);
  r.set(kDrive, 100);
  r.set(kRange, 1);
  const double seconds = 10;
  const double cpu0 = threadCpuSeconds();
  const auto wall0 = std::chrono::steady_clock::now();
  r.run(seconds);
  const double cpu = threadCpuSeconds() - cpu0;
  const double wall = std::chrono::duration<double>(std::chrono::steady_clock::now() - wall0).count();
  std::printf("  cpu: %.4f s for %.0f s of stereo audio (%.3f%% of real time)\n", cpu, seconds, 100 * cpu / seconds);
  if (wall > 3 * cpu) SKIP("the machine is busy");
  CHECK(cpu <= kBudget * seconds);
}
