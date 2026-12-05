// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Spsc: one producer thread, one consumer thread, never waiting.
#include <thread>
#include "Spsc.h"
#include "Test.h"

using kit::Spsc;

TEST(spsc_holds_n_then_refuses) {
  Spsc<int, 4> q;
  for (int i = 0; i < 4; ++i) CHECK(q.push(i));
  CHECK(!q.push(4));
  for (int i = 0; i < 4; ++i) {
    int v = -1;
    CHECK(q.pop(v));
    CHECK(v == i);
  }
  int v;
  CHECK(!q.pop(v));
}

TEST(spsc_moves_a_million_items_in_order_across_threads) {
  static Spsc<int, 1024> q;
  constexpr int kItems = 1000000;
  std::thread producer([] {
    for (int i = 0; i < kItems;) {
      if (q.push(i)) ++i;
    }
  });
  int expect = 0;
  bool inOrder = true;
  while (expect < kItems) {
    int v;
    if (q.pop(v)) {
      if (v != expect) inOrder = false;
      ++expect;
    }
  }
  producer.join();
  CHECK(inOrder);
}
