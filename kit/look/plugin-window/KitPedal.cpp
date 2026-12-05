// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
#include "KitPedal.h"
#include "Tuning.h"
#include "IPlug_include_in_plug_src.h"
#include "ViewConstants.h"
#include <cstdio>

namespace {
constexpr int kJsonTag = -1;                    // the page's JSON messages (bridge.js JSON_TAG)
}

#ifdef WEBVIEW_EDITOR_DELEGATE
#ifdef OS_MAC
void KitPedalPaintBackdrop(void* view, const float srgb[3]);   // KitPedalMac.mm
#endif
#endif

KitPedal::KitPedal(const InstanceInfo& info)
: Plugin(info, MakeConfig(kNumParams, 0))
{
  GetParam(kLevel)->InitGain("Level", 0., kit::tuning::kLevelMinDb, kit::tuning::kLevelMaxDb);
  GetParam(kDrive)->InitPercentage("Drive", kit::tuning::kDriveDefaultPct);
  GetParam(kRange)->InitEnum("Range", 0, {"Low", "High"});
  GetParam(kBypass)->InitBool("Bypass", false);

#ifdef WEBVIEW_EDITOR_DELEGATE
  // The page and everything it loads come from the bundle's web folder through this scheme, never from disk paths
  // or the network.
  SetCustomUrlScheme("kit-look");
#ifdef _DEBUG
  SetEnableDevTools(true);
#endif
  mEditorInitFunc = [&]() {
    LoadIndexHtml(__FILE__, GetBundleID());
    EnableScroll(false);
  };
#endif
}

#if IPLUG_DSP
void KitPedal::OnReset()
{
  // Every output channel the plugin has: in an Audio Unit, OnReset runs before the host connects them.
  mEngine.prepare(GetSampleRate(), GetBlockSize(), MaxNChannels(ERoute::kOutput));
  mHaveSent = false;
}

void KitPedal::ProcessBlock(sample** inputs, sample** outputs, int nFrames)
{
  // Parameters reach the engine as events at the block's start, only when they changed. Nothing here allocates.
  kit::Event events[kNumParams];
  int n = 0;
  for (int i = 0; i < kNumParams; i++)
  {
    const double v = GetParam(i)->Value();
    if (mHaveSent && v == mSent[i])
      continue;
    mSent[i] = v;
    events[n].id = i;
    events[n].value = v;
    n++;
  }
  mHaveSent = true;
  kit::HostTime host;
  host.playing = GetTransportIsRunning();
  host.tempo = GetTempo();
  host.ppq = GetPPQPos();
  mEngine.process(inputs, outputs, nFrames, host, events, n);
}
#endif

bool KitPedal::OnMessage(int msgTag, int ctrlTag, int dataSize, const void* pData)
{
  if (msgTag != kJsonTag || !pData || dataSize <= 0)
    return false;
  const char* text = static_cast<const char*>(pData);
  const auto msg = nlohmann::json::parse(text, text + dataSize, nullptr, false);
  if (msg.is_discarded() || !msg.is_object())
    return false;
  const std::string type = msg.value("type", "");

#ifdef WEBVIEW_EDITOR_DELEGATE
  // The page's line to the plugin is open: it gets the parameters as they are and the still it showed last.
  if (type == "hello")
  {
    for (int i = 0; i < kNumParams; i++)
      SendParameterValueFromDelegate(i, GetParam(i)->GetNormalized(), true);
    if (!mStill.empty())
    {
      const nlohmann::json still = {{"type", "still"}, {"dataUrl", mStill}};
      SetMaxJSStringLength(static_cast<int>(still.dump().size() / 3 * 4 + 256));   // a still is far past 8 KB
      SendJSONFromDelegate(still);
    }
    return true;
  }
#endif
  if (type == "still") mStill = msg.value("dataUrl", "");
  else if (type == "ready")
  {
    mReadyMs.push_back(msg.value("ms", 0));
    std::fprintf(stderr, "KitPedal: the window was up in %d ms (opening %zu)\n", mReadyMs.back(), mReadyMs.size());
  }
  return true;
}

#ifdef WEBVIEW_EDITOR_DELEGATE
void* KitPedal::OpenWindow(void* pParent)
{
  void* view = WebViewEditorDelegate::OpenWindow(pParent);
#ifdef OS_MAC
  KitPedalPaintBackdrop(view, kit::view::kBackdropSRGB);   // the backdrop color until the page draws, never white
#endif
  return view;
}
#endif
