# The AI tells only eyes can catch

`ai-tells.mjs` finds the tells a script can see in code and strings. These are the ones it can't. Look at a screenshot
of the whole window, at 1x and 2x, for each one. Report it as "looked at", never as a check that passed. A look the user
turns down later goes in their `docs/90-reference/ai-tells.json` if a pattern can find it, or here if only eyes can.

| Tell | What to look for | The fix |
| --- | --- | --- |
| Smudgy shading | Soft gradients smeared over an edge or across a face where light wouldn't fall that way; edges that blur instead of turning. | Sharp edges with small, real bevels; shading from the studio light, not painted on. |
| "Clipart" metal | Metal that reads white, flat grey or black, or a chrome streak drawn on; the same shine from every angle. | Metal measured against photos in all four views (`look_views.js`, `luminance.py`): silver from every side. |
| Icon rings | An icon inside a circle or rounded square for no reason, often in the accent color. | The icon alone, or no icon: not every feature needs one. |
| Panel stacks | Boxes inside boxes inside boxes, each with its own border and background. | One surface; group with space and alignment, not frames. |
| The window tinted the accent color | The whole background washed in the brand or synth color. | A neutral body; the accent only where it marks something (a value, a lit state). |
| Color boxes on list items | Every row or chip with its own colored square or pill. | Plain rows; color only on the one that is selected. |
| Logo gradients | A logo or title filled with a gradient, often purple to pink. | One flat color, as printed on hardware. |
| Grey boxes behind pictures | A picture sitting on a grey rectangle or card that isn't part of the design. | The picture on the surface itself, or cut out cleanly. |
| Small cropped screen close-ups | Marketing shots of tiny cropped bits of the UI that don't show what the product is. | Show the whole window, then one close-up with a reason. |
| Plain lists as a design | A page or panel that is just a bulleted list with icons. | Lay it out: a real control, a table, a picture with words beside it. |
| Flashy color wipes | Animated gradient sweeps, shimmer, glows that pulse. | Motion only where hardware moves: a knob turns, a switch throws, an LED lights. |
| Centered identical cards | A row of three or four same-size cards, centered, each with an icon, a title and a line. | Vary the layout by what each thing is; break the grid. |
| Gray-on-gray | Grey text on a grey surface, too faint to read. | Text at 4.5:1 contrast or more; check it. |

The script's list, for the record: em dashes, arrow stat lines (`20.5 GB -> 6.6 GB`), middle dots, all-caps stat
lines, dice icons or names, native `<select>` dropdowns, neon glows, purple gradients, red dots marking a choice, and
filler slogans ("unlock your", "elevate your", "next-level", "seamless").
