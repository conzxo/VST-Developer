// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Flushes denormal (tiny) numbers to zero for the scope's life, then puts the old state back. Denormals make filters
// and reverbs that decay toward silence slow down many times over. x86_64: FTZ (bit 15) and DAZ (bit 6) of MXCSR.
// arm64 (Apple Silicon): FZ (bit 24) of FPCR. Elsewhere it does nothing.
#pragma once
#include <cstdint>
#if defined(__x86_64__) || defined(_M_X64)
#include <xmmintrin.h>
#endif

namespace kit {

struct ScopedFlushDenormals {
#if defined(__x86_64__) || defined(_M_X64)
  ScopedFlushDenormals() : old_(_mm_getcsr()) { _mm_setcsr(old_ | 0x8040u); }
  ~ScopedFlushDenormals() { _mm_setcsr(old_); }

 private:
  unsigned old_;
#elif defined(__aarch64__) && !defined(_MSC_VER)
  ScopedFlushDenormals() {
    __asm__ __volatile__("mrs %0, fpcr" : "=r"(old_));
    const uint64_t flush = old_ | (uint64_t(1) << 24);
    __asm__ __volatile__("msr fpcr, %0" : : "r"(flush));
  }
  ~ScopedFlushDenormals() { __asm__ __volatile__("msr fpcr, %0" : : "r"(old_)); }

 private:
  uint64_t old_ = 0;
#else
  ScopedFlushDenormals() {}
  ~ScopedFlushDenormals() {}
#endif

 public:
  ScopedFlushDenormals(const ScopedFlushDenormals&) = delete;
  ScopedFlushDenormals& operator=(const ScopedFlushDenormals&) = delete;
};

}  // namespace kit
