// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// A seqlock for any number of writers and readers, for trivially copyable T. The value lives in atomic 64-bit words,
// so a read racing a write is never undefined behavior; the sequence number tells a torn read. Writers take turns (a
// writer may wait for another writer, so never write from the audio thread); tryRead makes one attempt and never
// waits (the audio thread uses it); read retries.
#pragma once
#include <atomic>
#include <cstddef>
#include <cstdint>
#include <cstring>
#include <thread>
#include <type_traits>

namespace kit {

template <class T>
class SeqLock {
  static_assert(std::is_trivially_copyable<T>::value, "SeqLock copies T word by word");
  static constexpr size_t kWords = (sizeof(T) + 7) / 8;

 public:
  SeqLock() { write(T{}); }  // a read before any write gives T's defaults, not zero bytes
  void write(const T& v) {
    uint64_t buf[kWords] = {};
    std::memcpy(buf, &v, sizeof(T));
    while (writing_.test_and_set(std::memory_order_acquire)) std::this_thread::yield();
    const uint64_t s = seq_.load(std::memory_order_relaxed);
    seq_.store(s + 1, std::memory_order_relaxed);
    std::atomic_thread_fence(std::memory_order_release);
    for (size_t i = 0; i < kWords; ++i) words_[i].store(buf[i], std::memory_order_relaxed);
    seq_.store(s + 2, std::memory_order_release);
    writing_.clear(std::memory_order_release);
  }
  bool tryRead(T& out) const {
    const uint64_t s0 = seq_.load(std::memory_order_acquire);
    if (s0 & 1u) return false;
    uint64_t buf[kWords];
    for (size_t i = 0; i < kWords; ++i) buf[i] = words_[i].load(std::memory_order_relaxed);
    std::atomic_thread_fence(std::memory_order_acquire);
    if (seq_.load(std::memory_order_relaxed) != s0) return false;
    std::memcpy(&out, buf, sizeof(T));
    return true;
  }
  uint64_t version() const { return seq_.load(std::memory_order_acquire); }  // changes with every write
  T read() const {
    T v;
    while (!tryRead(v)) std::this_thread::yield();
    return v;
  }

 private:
  std::atomic_flag writing_ = ATOMIC_FLAG_INIT;
  std::atomic<uint64_t> seq_{0};
  std::atomic<uint64_t> words_[kWords] = {};
};

}  // namespace kit
