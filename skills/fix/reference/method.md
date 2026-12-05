# The method, with the stories behind it

1. **Reproduce on the shipping path.** Bugs survive by testing the layer below the one users run. One crash passed
   every unit test and static check; a single run on the customer's path (no saved state, empty folders) found it at
   once. A stand-in that answers "ok" to anything (a mock bridge) hid whole features.
2. **Measure before guessing, and say what was measured.** A user once said "I'm starting to think you just guessed".
   The cause was a limitation that was never stated: an unstated limit reads exactly like a guess. State what's
   covered and what isn't.
3. **Check the sample before believing the number.** "110 of 600 carry the fix" was the first 600 files
   alphabetically, all from one month. The real figure was 2,410 of 2,902, and the earlier fixes had worked.
4. **Find the cause behind the symptom.** "Opening one panel opens another" was a grid stretching a closed panel to
   its open neighbor's height. "The render is blank" was the plugin dropping its engine whenever the host changed
   block size, which every export does.
5. **Errors that look like code faults often aren't:** a build folder deleted by a parallel build, a platform's path
   quirk, a file uploaded to the wrong folder. Rule those out first.
6. **Fix every case and make none worse,** compared case by case, with a measure that doesn't grade the fix by its
   own output. Then hunt the same bug in every similar place.
7. **Tried, measured, reverted, recorded.** A fix that doesn't measure better is reverted, its code kept as a text
   file with the numbers, and the log says "must not be retried in that form" when it broke something. When fixes keep
   making things worse, go back to the last good version and keep a copy of today's.
8. **Never "fixed" on checks alone.** Look at it or listen to it the way the user will, and report "checks passed"
   and "looked at" separately.
