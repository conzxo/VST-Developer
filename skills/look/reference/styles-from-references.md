# Styles from references

When the user gives references (photos, a product, hardware they own) and wants a style made from them, or says
"make a style from this": turn everything about the reference into one style file that every plugin they make can
build to. The style covers the layout, faceplate, panels, shapes, knobs and knob heads, switches, buttons and button
heads, sliders, keys and keybed, screens and menus, LEDs, depth, textures, materials and sizes.

Styles live in the user's private library (`~/.claude/vst-development/styles/`), outside every project and never
published. A style ships with the plugin only when the user says so, as a cleaned copy.

## The steps

1. **Ask before any lookup.** If they haven't given photos, ask "May I look up photos of <the thing> to measure
   against?" and look only on a yes. Saved photos stay out of public files.
2. **Gather and measure** every view and a close-up of each finish, the way [the method](method.md) measures.
3. **Make the file:** `node "${CLAUDE_PLUGIN_ROOT}/bin/styles.mjs" new <slug> --title "<title>"`. The first
   time, ask the user if the library may live outside the project, then add `--yes`.
4. **Fill every section.** Mark each fact by where it came from: `maker` (the maker's own pages), `measured` (measured
   from a photo), `read` (read from a photo, not measured). List every name to strip on the `Names:` line: maker,
   product, model and any wordmark text. Write the layout as patterns (zones, order, rows, grouping, spacing, ratios),
   never coordinates.
5. **Check it:** `node "${CLAUDE_PLUGIN_ROOT}/bin/styles.mjs" check <slug>`, and fix each problem it names.
6. **Show the user** the style, and what's still marked `read`.
7. **Ship it only on their word:**
   `node "${CLAUDE_PLUGIN_ROOT}/bin/styles.mjs" promote <slug> --as <plain-slug> --title "<plain title>"`.
   The copy goes into the plugin's styles with no names, links or sources. Promote writes nothing if a name or link survives.

When picking a look for a new plugin, `node "${CLAUDE_PLUGIN_ROOT}/bin/styles.mjs" list` gives the user's private styles
first, then the shipped ones. Build to the closest.

## Gotchas

- **The name scan doesn't know the maker.** A product's maker and model are usually not on the banned list, so only
  the style's own `Names:` line keeps them out of the shipped copy. Leave out a name there and it ships.
- **A pattern, not a copy.** "Three rows of knobs, switches in a knob's slot" carries over; "the cutoff knob at 0.32
  across" doesn't. `check` rejects u and v positions and pixel positions in the layout section.
- **`read` is a guess with a source.** Don't turn a `read` into `measured` without measuring it; say which facts are
  still read when you show the style.
- **Promote a plain title.** The title replaces the product's name ("Silver analog poly", not the model), and the
  first sentence of the whole look becomes the line in the styles index, so it mustn't name the product either.
