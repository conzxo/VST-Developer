// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
//
// The look's numbers, in one place. Blender (through constants.py), the preview page (viewer/constants.js), the checks
// and the plugin all read this file, so a value changed here changes everywhere and nothing drifts. Keep each value on
// an `inline constexpr` line: the readers parse those lines, and stop on one they can't read.
// Directions are glTF's: +X right, +Y up, +Z toward the player. Lengths in meters unless the name says otherwise.
#pragma once

namespace kit::view {

inline constexpr int   kWindowW = 560, kWindowH = 640;              // the window at 100 %, in points
inline constexpr float kFovYDeg = 18.0f;                             // a long lens, like a product photo's: tall parts
                                                                     // barely lean, edges stay straight
inline constexpr float kFitMargin = 1.06f;                           // the bounding sphere times this fills the
                                                                     // shorter side of the window
inline constexpr float kBackdropSRGB[3] = {0.859f, 0.851f, 0.855f};  // the color past the floor's edge: sample it
                                                                     // from your reference photo's corners

// The light: a dim fill all around, a little darker straight up (flat chrome facing the camera mirrors that spot),
// and one key light, a sphere up and to the left. The sphere's size is what softens the shadows (PCSS in the preview),
// so they blend into the floor instead of reading as a drop shadow. studio/make_studio.py writes the light files from
// these numbers; studio/fit_studio.py refits them to your reference photo's shadows.
inline constexpr float kKeyLightDir[3] = {0.175f, -0.947f, 0.269f};  // the key's direction, toward the face's center:
                                                                     // read it from where the reference's shadows fall
inline constexpr float kKeyDistanceM = 0.5f;     // the key's center from the face's center
inline constexpr float kKeySizeDeg = 24.0f;      // the key's diameter seen from the face's center: bigger is softer
inline constexpr float kKeyIntensity = 0.550f;   // W/sr: Blender's point power / 4 pi; candela in the preview at
                                                 // exposure 1.0
inline constexpr float kFill = 0.338f;           // the fill's radiance (W/sr/m^2) all around
inline constexpr float kFillZenith = 0.202f;     // the fill's radiance within kFillZenithDeg of straight up
inline constexpr float kFillZenithDeg = 12.0f;
inline constexpr float kIblStrength = 1.0f;      // Blender's world strength = the preview's environment intensity;
                                                 // the light files hold the fill at its own radiance
inline constexpr float kIblYawOffsetDeg = 0.0f;  // turns a renderer's environment to line up with Blender's world
inline constexpr float kFloorAlbedo = 0.935f;    // the paper floor: it catches the soft shadow, and beside the
                                                 // object it shows the backdrop color
inline constexpr float kBloomStrength = 0.10f;   // a hint of glow on lit LEDs and bright highlights, no more

// How the controls feel.
inline constexpr float kKnobPerPt = 0.00708661f;    // knob travel (0-1) per point dragged: 0.9 / 127
inline constexpr float kFineFactor = 0.1f;          // shift-drag moves a tenth as far
inline constexpr float kKnobSweepDeg = 300.0f;      // a knob's turn from minimum to maximum
inline constexpr float kToggleTiltDeg = 8.0f;       // a thrown toggle's lean: it pivots deep in the switch, so the bat
                                                    // tips only a little; more looks broken
inline constexpr float kPressMm = 1.5f;             // footswitch and button travel
inline constexpr float kHoldSeconds = 0.5f;         // a press held this long is momentary
inline constexpr float kToggleHitHalfWidthMm = 6.0f;  // a click this far beside a toggle's bat still counts
inline constexpr float kSwingSeconds = 0.35f;       // the camera's glide between views
inline constexpr float kLedOnLinear[3] = {2.0f, 2.0f, 2.0f};  // a lit status LED, linear RGB; LEDs rest unlit

}  // namespace kit::view
