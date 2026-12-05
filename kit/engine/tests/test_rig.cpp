// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The rig itself: the same output whatever the host's blocks, in place or not, a zero-frame block, and its allocation
// guard catching an allocation inside process().
#include <cmath>
#include <string>
#include <vector>
#include "KitEngine.h"
#include "Rig.h"
#include "Test.h"

using namespace kit;

namespace {

int* volatile g_sink = nullptr;

// Two seconds with control changes on odd frames and a sine in.
void script(Rig& r) {
  r.input = [](int64_t f, int ch) { return (ch ? 0.3 : 0.4) * std::sin(0.031 * double(f)); };
  r.set(kDrive, 70);
  r.runFrames(1001);
  r.set(kLevel, -6);
  r.runFrames(333);
  r.set(kBypass, 1);
  r.runFrames(4097);
  r.set(kBypass, 0);
  r.set(kRange, 1);
  r.runFrames(r.frames(2.0) - r.now());
}

}  // namespace

TEST(rig_output_is_the_same_for_any_block_size) {
  Rig a(48000, 64), b(48000, 1), c(48000, 64);
  c.blockPattern = {57, 1, 64, 13};
  script(a);
  script(b);
  script(c);
  CHECK(a.out[0].size() == size_t(a.frames(2.0)));
  CHECK(a.outputHash() == b.outputHash());
  CHECK(a.outputHash() == c.outputHash());
}

TEST(rig_in_place_matches_separate_buffers) {
  Rig a, b;
  b.inPlace = true;
  script(a);
  script(b);
  CHECK(a.outputHash() == b.outputHash());
}

TEST(zero_frame_block_is_harmless) {
  Rig a, b;
  script(a);
  b.input = a.input;
  b.set(kDrive, 70);
  b.runFrames(1001);
  b.e.process(nullptr, nullptr, 0, HostTime{}, nullptr, 0);
  b.set(kLevel, -6);
  b.runFrames(333);
  b.set(kBypass, 1);
  b.runFrames(4097);
  b.set(kBypass, 0);
  b.set(kRange, 1);
  b.runFrames(b.frames(2.0) - b.now());
  CHECK(a.outputHash() == b.outputHash());
}

TEST(rig_fails_on_an_allocation) {
  Rig r;
  int blocks = 0;
  r.onBlock = [&blocks] {
    if (++blocks == 3) {
      g_sink = new int(3);
      delete g_sink;
    }
  };
  r.runFrames(64 * 5);
  const std::vector<std::string> failures = kit_test::takeFailures();
  CHECK(failures.size() == 1);
  CHECK(failures[0].find("allocation in process() at frame 128") != std::string::npos);
}

TEST(rig_hash_changes_with_one_sample) {
  Rig a, b;
  script(a);
  script(b);
  b.out[1][12345] = std::nextafter(b.out[1][12345], 1.0);
  CHECK(a.outputHash() != b.outputHash());
}
