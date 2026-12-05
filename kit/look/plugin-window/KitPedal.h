// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// KitPedal: the look kit's demo pedal in a plugin window. The window is the viewer page in iPlug2's own web view
// (WKWebView on the Mac, WebView2 on Windows), loaded from the bundle through the kit-look scheme. The model stands
// still; its controls drive the parameters and follow the host's automation. The sound comes from the engine kit's demo
// engine (kit/engine), kept apart behind its one header: a gain into a soft clip, a demo, not an effect to ship.
#pragma once

#include "IPlug_include_in_plug_hdr.h"
#include "KitEngine.h"
#include <string>
#include <vector>

using namespace iplug;

// In the order of the demo's controls file (demo/out/enclosure.controls.json): each control's "param" is its index.
// The engine's kit::Control ids are the same, in the same order.
enum EParams
{
  kLevel = 0,
  kDrive,
  kRange,
  kBypass,
  kNumParams
};

class KitPedal final : public Plugin
{
public:
  KitPedal(const InstanceInfo& info);

#if IPLUG_DSP
  void OnReset() override;
  void ProcessBlock(sample** inputs, sample** outputs, int nFrames) override;
#endif
  bool OnMessage(int msgTag, int ctrlTag, int dataSize, const void* pData) override;
#ifdef WEBVIEW_EDITOR_DELEGATE
  void* OpenWindow(void* pParent) override;
#endif

private:
  kit::Engine mEngine;
  double mSent[kNumParams] = {};  // each parameter's value as the engine last heard it
  bool mHaveSent = false;
  std::string mStill;          // the page's last picture of itself, shown at once the next time the window opens
  std::vector<int> mReadyMs;   // how long the page took to show itself, each time the window opened
};
