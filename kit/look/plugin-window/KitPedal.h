// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// KitPedal: the look kit's demo pedal in a plugin window. The window is the viewer page in iPlug2's own web view
// (WKWebView on the Mac, WebView2 on Windows), loaded from the bundle through the kit-look scheme. The model stands
// still; its controls drive the parameters and follow the host's automation. The sound is a demo, not an effect to
// ship: a gain into a soft clip.
#pragma once

#include "IPlug_include_in_plug_hdr.h"
#include <string>
#include <vector>

using namespace iplug;

// In the order of the demo's controls file (demo/out/enclosure.controls.json): each control's "param" is its index.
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
  void ProcessBlock(sample** inputs, sample** outputs, int nFrames) override;
#endif
  bool OnMessage(int msgTag, int ctrlTag, int dataSize, const void* pData) override;
#ifdef WEBVIEW_EDITOR_DELEGATE
  void* OpenWindow(void* pParent) override;
#endif

private:
  std::string mStill;          // the page's last picture of itself, shown at once the next time the window opens
  std::vector<int> mReadyMs;   // how long the page took to show itself, each time the window opened
};
