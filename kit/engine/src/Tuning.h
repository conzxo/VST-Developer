// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Every value set by ear or measured, in one place, each with where it came from and what would settle it. The engine's
// code uses these names, never the numbers (check-tuning.mjs fails on a stray number). Format, one per line:
//   inline constexpr double kName = value;  // by ear|measured|maker: what it is; waits on <what settles it>
#pragma once

namespace kit {
namespace tuning {

inline constexpr double kBypassFadeMs = 10;    // by ear: bypass crossfade, no click; waits on a listen in the DAW
inline constexpr double kSmoothMs = 20;        // by ear: level and drive glide, no zipper noise; waits on a listen
inline constexpr double kDriveMaxDbLow = 12;   // by ear: Drive's top gain, Range low; waits on the demo's sound check
inline constexpr double kDriveMaxDbHigh = 30;  // by ear: Drive's top gain, Range high; waits on the demo's sound check
inline constexpr double kDriveDefaultPct = 40;  // by ear: the demo's starting Drive; waits on the demo's sound check
inline constexpr double kLevelMinDb = -24;     // maker: the Level knob's bottom (the plugin's parameter); waits on nothing
inline constexpr double kLevelMaxDb = 12;      // maker: the Level knob's top (the plugin's parameter); waits on nothing
inline constexpr double kMeterReleaseMs = 300; // by ear: the meters' fall; waits on the UI's meter check

}  // namespace tuning
}  // namespace kit
