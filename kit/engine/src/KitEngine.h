// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The engine's façade: the one header the plugin includes. Plain C++17; the engine keeps its internals behind a pimpl,
// so a plugin wrapper (iPlug2, JUCE, anything) never sees them and the engine can move to another wrapper unchanged.
// The demo engine is the demo pedal's sound: level, drive, a range switch and a click-free bypass.
#pragma once
#include <cstdint>
#include <memory>

namespace kit {

struct HostTime {
  bool playing = false;
  double tempo = 120.0;
  double ppq = 0.0;  // at the block's frame 0
};

enum Control : int32_t { kLevel, kDrive, kRange, kBypass, kNumControls };  // plain values: dB, 0-100 %, 0|1, 0|1

struct Event {
  enum class Type : uint8_t { Control, Midi };
  Type type = Type::Control;
  uint32_t frame = 0;    // offset in the block; events come sorted by frame
  int32_t id = 0;        // Control: a Control
  double value = 0;      // Control: the plain value
  uint8_t midi[3] = {};  // Midi: status, data 1, data 2
};

struct Settings {        // any thread, through a seqlock
  bool autoGain = false; // takes the drive's small-signal gain back out, so turning Drive up doesn't turn it up
};

struct Report {          // to the UI, through a one-producer queue
  enum class Kind : uint8_t { InputPeak, OutputPeak } kind = Kind::InputPeak;
  double value = 0;
};

class Engine {
 public:
  Engine();
  ~Engine();
  Engine(const Engine&) = delete;
  Engine& operator=(const Engine&) = delete;

  // Main thread, never while process() runs.
  void prepare(double sampleRate, int maxBlock, int channels);
  void setSeed(uint64_t seed);

  // Any thread but the audio thread. None of these ever blocks process().
  void setSettings(const Settings& settings);
  bool popReport(Report& out);  // one consumer thread

  // Audio thread. nFrames <= maxBlock. Never allocates, locks, touches files or throws.
  void process(const double* const* in, double* const* out, int nFrames, const HostTime& host, const Event* events,
               int nEvents);

 private:
  struct Impl;
  std::unique_ptr<Impl> impl_;
};

}  // namespace kit
