// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// PCG32 (XSH RR): one seeded generator per engine, so every random choice replays in the tests.
#pragma once
#include <cstdint>

namespace kit {

struct Pcg32 {
  explicit Pcg32(uint64_t seed = 1) : inc_((seed << 1u) | 1u) {
    next();
    state_ += seed;
    next();
  }
  uint32_t next() {
    const uint64_t old = state_;
    state_ = old * 6364136223846793005ULL + inc_;
    const uint32_t xorshifted = uint32_t(((old >> 18u) ^ old) >> 27u);
    const uint32_t rot = uint32_t(old >> 59u);
    return (xorshifted >> rot) | (xorshifted << ((32u - rot) & 31u));
  }
  double uniform() { return next() * (1.0 / 4294967296.0); }  // [0, 1)

 private:
  uint64_t state_ = 0;
  uint64_t inc_;
};

}  // namespace kit
