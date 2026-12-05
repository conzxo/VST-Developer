// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// A wait-free queue for one producer thread and one consumer thread, holding up to N items.
#pragma once
#include <array>
#include <atomic>
#include <cstddef>

namespace kit {

template <class T, size_t N>
class Spsc {
  static_assert(N > 0, "Spsc needs room for at least one item");

 public:
  bool push(const T& v) {  // false when full: the producer drops it rather than wait
    const size_t w = write_.load(std::memory_order_relaxed);
    if (w - read_.load(std::memory_order_acquire) == N) return false;
    buf_[w % N] = v;
    write_.store(w + 1, std::memory_order_release);
    return true;
  }
  bool pop(T& out) {
    const size_t r = read_.load(std::memory_order_relaxed);
    if (r == write_.load(std::memory_order_acquire)) return false;
    out = buf_[r % N];
    read_.store(r + 1, std::memory_order_release);
    return true;
  }

 private:
  std::array<T, N> buf_{};
  alignas(64) std::atomic<size_t> write_{0};
  alignas(64) std::atomic<size_t> read_{0};
};

}  // namespace kit
