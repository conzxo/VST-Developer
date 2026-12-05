// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The page's line to the plugin, in iPlug2's own words (IPlugWebViewEditorDelegate.h). The plugin's web view gives the
// page IPlugSendMsg; the page sends SPVFUI (a parameter's value), BPCFUI / EPCFUI (a drag's start and end, so the host
// records one gesture) and SAMFUI (anything else, as JSON in base64). The plugin calls the page's SPVFD (a parameter
// moved: automation, a preset) and SAMFD (JSON from SendJSONFromDelegate, whose message tag is -1). With no plugin
// (a browser), what the page sends collects in window.kitSent, for the checks.
export const JSON_TAG = -1;

const toBase64 = (text) => {
  const bytes = new TextEncoder().encode(text);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));

export function createBridge(win) {
  const listeners = [];
  const hear = (msg) => { for (const fn of listeners) fn(msg); };
  win.SPVFD = (paramIdx, value) => hear({ type: 'param', param: paramIdx, value });
  win.SAMFD = (msgTag, dataSize, b64) => { if (msgTag === JSON_TAG) hear(JSON.parse(fromBase64(b64))); };

  function send(msg) {
    if (typeof win.IPlugSendMsg !== 'function') { (win.kitSent ??= []).push(msg); return; }
    if (msg.type === 'param') win.IPlugSendMsg({ msg: 'SPVFUI', paramIdx: msg.param, value: msg.value });
    else if (msg.type === 'begin') win.IPlugSendMsg({ msg: 'BPCFUI', paramIdx: msg.param });
    else if (msg.type === 'end') win.IPlugSendMsg({ msg: 'EPCFUI', paramIdx: msg.param });
    else win.IPlugSendMsg({ msg: 'SAMFUI', msgTag: JSON_TAG, ctrlTag: -1, data: toBase64(JSON.stringify(msg)) });
  }
  return { send, onMessage: (fn) => listeners.push(fn) };
}
