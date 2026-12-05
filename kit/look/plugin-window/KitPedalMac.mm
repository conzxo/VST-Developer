// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The window's color before the page draws: the backdrop behind a see-through web view, so opening never flashes white.
#import <AppKit/AppKit.h>
#import <WebKit/WebKit.h>

void KitPedalPaintBackdrop(void* view, const float srgb[3])
{
  NSView* host = (NSView*) view;
  if (!host)
    return;
  NSColor* color = [NSColor colorWithSRGBRed:srgb[0] green:srgb[1] blue:srgb[2] alpha:1.0];
  host.wantsLayer = YES;
  host.layer.backgroundColor = color.CGColor;
  for (NSView* sub in host.subviews)
  {
    if (![sub isKindOfClass:[WKWebView class]])
      continue;
    [sub setValue:@NO forKey:@"drawsBackground"];   // as iPlug2 does for its own see-through web views
    if (@available(macOS 12.0, *))
      ((WKWebView*) sub).underPageBackgroundColor = color;
  }
}
