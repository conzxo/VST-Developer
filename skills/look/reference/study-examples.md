# Three worked examples

Three studies done the way study-a-reference.md describes, each as what was gathered, what made it work, what was
measured, what went wrong and the fix.

## A rack sampler clone: the panel from the hardware's photos

- **Gathered:** photos of the real rack unit, with one sharp close-up from an online listing taken as the depth target:
  how far the knobs stand out, how the panel's edges catch the light.
- **What made it work:** the hardware rendered 1:1 in Blender, with smooth knobs; one set of renders tinted per model
  (the base, plus the model's color times white minus the base) instead of a render per color; extra units (a preset
  browser, a voice browser) built as more of the same rack, so everything "give[s] off that rack/hardware feel".
- **Measured:** part sizes from the photos, so the rendered panel matches the hardware at 1:1.
- **What went wrong:** the first preset browser had parts the user didn't want: an LCD it didn't need ("I don't think we
  need the lcd for the browser"), color in the side tab, and a + cap "way too big".
- **The fix:** no LCD on the browser; the picked row as a light band, with the accent color only on what's playing; the
  + cap cut down to 3 mm. And a standing rule from it: no dice icon on the randomizer.

## A 3D pedal looper: fitted to one product photo

- **Gathered:** the maker's product photos: the top, the back, both sides (one found squeezed sideways, so it was
  measured with care), and one sharp three-quarter view named the photo to beat.
- **What made it work:** a soft key light fitted to that photo's shadows, a paper floor that catches them, a real
  studio room for the metal to reflect, and the metal judged in all four views. The whole story is fix-history.md.
- **Measured:** luminance per material in all four views against the photos (`look_views.js` in the viewer, checked by
  `luminance.py`); the backdrop color sampled from the photo; the key light's direction fitted to the shadow offsets;
  the switches' rings measured ring by ring.
- **What went wrong:** shadows like a drop shadow; metal white, then "almost black" as the model turned; flat chrome
  tops; LED cones too light from the top; a blue line and dark rings around the switches; fuzzy photos.
- **The fix:** each of the seven, with its numbers, in fix-history.md. The flat chrome read 0.55 against the photo's
  0.57 once the occlusion skipped metal.

## A keyboard instrument study: rebuilt from a reel

- **Gathered:** a reel of another maker's photoreal instrument plugins, watched whole; the frames stepped through for
  the one view that shows the whole instrument open.
- **What made it work:** one pale satin material, a close camera, tall knobs, keys under a hood that hang past the body,
  hard light from the lower right, and plates so the page plays at once. The list is in instrument.md.
- **Measured:** proportions from the full view (about 2.7 : 1, 49 keys, the screen centered); parts in pixels (a key
  about 42 x 250 px).
- **What went wrong:** the first version was a flat layout tilted a little ("just looks like the same as the very flat
  version just tilted a little"), built from a view that showed only half the keyboard, and white where the reference
  was mid-grey; strong softboxes wiped out the cast shadows.
- **The fix:** rebuilt in depth from the open view, in mid-grey satin, with a hard sun and weak softboxes.
