# Audio plugin bugs: where to look

- **Render and offline export:** hosts change block size, and sometimes sample rate, for export. A plugin that
  rebuilds or drops its engine on those changes renders silence. Test an export, not only playback.
- **Sample-rate and block-size changes:** `prepareToPlay` can be called again at any time, with any block size up to
  the maximum, and blocks can be smaller than announced. Never assume a fixed size.
- **Bypass:** host bypass and the plugin's own bypass must both pass audio with the right latency; tails should end
  cleanly, not cut.
- **State:** save and load the full state, including the window size and hidden settings; load an old preset after a
  parameter was added. Test with no saved state at all.
- **AU cache and rescan (Mac):** a changed AU may not show up until the component cache is cleared and the host
  rescans. Rule this out before blaming the build.
- **Clicks and denormals:** smooth every parameter that touches gain or filters; flush denormals on the audio thread;
  listen at high feedback and after silence.
- **The audio thread never waits:** no locks, file access, allocation or logging there. A rare click under load
  usually means the audio thread waited.
- **Crash logs:** Mac: `~/Library/Logs/DiagnosticReports/` (the host's `.ips` file). Windows: Event Viewer, Windows
  Logs, Application, or the host's own crash folder. Read the faulting thread first.
- **Validators:** run `pluginval` at its strictest level and, on Mac, `auval -v` for AUs before calling a release
  ready. A pass is a floor, not proof the plugin works.
