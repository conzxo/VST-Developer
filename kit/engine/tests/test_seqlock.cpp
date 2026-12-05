// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// SeqLock: a value writers share with any number of readers; readers never block a writer.
#include <atomic>
#include <thread>
#include "SeqLock.h"
#include "Test.h"

using kit::SeqLock;

namespace {
struct P {
  double a = 3;
  int b = 7;
};
struct Pair {
  long a = 0, b = 0;
};
}  // namespace

TEST(seqlock_read_before_write_gives_defaults) {
  SeqLock<P> s;
  CHECK(s.read().a == 3 && s.read().b == 7);
}

TEST(seqlock_round_trip_and_version_moves) {
  SeqLock<P> s;
  const uint64_t v0 = s.version();
  s.write({5, 9});
  P p;
  CHECK(s.tryRead(p));
  CHECK(p.a == 5 && p.b == 9);
  CHECK(s.version() == v0 + 2);
}

TEST(seqlock_no_torn_reads_across_threads) {
  // The writer keeps writing until the reader has read enough, so the two always overlap, however the threads are
  // scheduled (on a busy machine a fixed count of writes can finish before the reader runs at all). The cap stops a
  // seqlock whose reads never succeed from hanging the test; it fails the count instead.
  constexpr long kReads = 10000, kMaxWrites = 50000000;
  SeqLock<Pair> s;
  std::atomic<long> reads{0};
  std::atomic<bool> done{false};
  std::thread writer([&] {
    for (long i = 1; i <= kMaxWrites && reads < kReads; ++i) s.write({i, -i});
    done = true;
  });
  long torn = 0;
  while (!done) {
    Pair p;
    if (s.tryRead(p)) {
      ++reads;
      if (p.a != -p.b) ++torn;
    }
  }
  writer.join();
  CHECK(torn == 0);
  CHECK(reads >= kReads);
}

TEST(seqlock_two_writers_never_tear) {
  // A UI thread and a host's state-restore thread may both set settings; their writes must not mix.
  SeqLock<Pair> s;
  std::atomic<bool> stop{false};
  auto writer = [&](long sign) {
    for (long i = 1; !stop; ++i) s.write({sign * i, -sign * i});
  };
  std::thread w1(writer, 1), w2(writer, 1000003);
  long reads = 0, torn = 0;
  while (reads < 2000000) {
    Pair p;
    if (s.tryRead(p)) {
      ++reads;
      if (p.a != -p.b) ++torn;
    }
  }
  stop = true;
  w1.join();
  w2.join();
  CHECK(torn == 0);
}
