# The reference hunt

When the user describes a look but has no reference, go find references for them, bring them back, and ask. Keep going
until the user is satisfied or says stop.

## The six steps

1. **Turn the description into searches,** in the user's words and in the trade's words ("warm vintage console",
   "brushed aluminum rack unit", "white satin keyboard synth"). Several searches at once.
2. **Run it in the background,** as a subagent, so the session keeps going. It comes back with its findings.
3. **Bring back a contact sheet:** one local page, `docs/90-reference/references/round-<N>.html`, with 8 to 12
   candidates in two or three directions. Each is a picture with its source link, what it shows, and which of the
   user's words it matches. Pictures are shown from their source pages; nothing is saved to disk without the user's OK.
4. **Ask, in one plain message:** which are right, which are close and what's off, which are wrong.
5. **Go again from the answers:** narrower searches toward what was liked, away from what wasn't, and a new sheet
   (round 2, 3, and on). Don't stop until the user is satisfied or says to stop. Each round is logged in
   `docs/90-reference/references/HUNT-LOG.md`.
6. **The chosen references become the project's references,** and go through the full study
   (study-a-reference.md).

After each round, update the style profile from what was liked and turned down (style-profile.md).

## The subagent's brief

Give the subagent this, filled in:

> Find references for a plugin look the user described as: "<their words>". Search in their words and in the trade's
> words, several searches at once, across: product pages of plugin and hardware makers; music gear marketplaces and
> retailer listings; design galleries (Behance, Dribbble); UI reference libraries (Refero, if it's installed); plugin
> review and news sites; video demos and reels (look at frames); forums. Bring back 8 to 12 candidates in 2 or 3
> distinct directions. For each: the picture's https URL, the page it's on (https), a short title, what it shows, the
> user's words it matches, and its direction. Write them as `candidates.json`:
> `{"round": N, "description": "...", "searches": [...], "candidates": [{"direction", "title", "image", "source",
> "shows", "matches": [...]}]}`. Save no pictures. Steer toward: <what was liked>; away from: <what wasn't>.

Then write the sheet and open it for the user:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/contact-sheet.mjs" candidates.json "<project>"
```

It refuses a round with fewer than 8 or more than 12 candidates, one direction or four, a link that isn't https, or a
candidate that matches none of the user's words, and says which. It never writes over an earlier round: the next one
is `round-<N+1>`.

## The three questions

1. Which are right?
2. Which are close, and what's off about them?
3. Which are wrong?

## Gotchas

- **A sheet shown before its pictures were looked at.** The subagent writes captions from page text, not from the
  pictures. Open the sheet and look at every picture first: drop any that shows the wrong thing (the back of a unit, a
  panel of another color) and correct any caption that says what isn't there. In the first test round 2 of 11 were
  wrong.
- **One round isn't a hunt.** Rounds go on until the user is satisfied or says stop. Never decide for them that it's
  close enough.
- **The same directions again.** A round after "none of these" needs new searches, not the next page of the old ones.
- **A picture saved "just to look at".** Show it from its source; saving needs the user's OK.
- **The trade's words only.** The user's own words find what they mean; the trade's words find what it's called. Use
  both.
