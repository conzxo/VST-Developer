# The whole instrument: a keyboard instrument study

A whole keyboard instrument in 3D, made as a look study against a reel of another maker's photoreal instrument
plugins. It's in the kit as `kit/look/instrument/`, the second demo next to the pedal: offer it for any keyboard synth
or instrument plugin.

## The rules, in the user's words

- **The bar:** "I need it to look as real/glossy and 3D 4K professional, luxurious as his does".
- **Depth, not tilt:** "that kind of just looks like the same as the very flat version just tilted a little". Rebuild
  from the view where the instrument is shown open, never a flat layout turned in 3D.
- **What depth means:** "look at the depth, look at the quality, the keys kind of hang out of the board, knobs and
  sliders have shadow and high depth"; "look at the mod wheels, look at the way his brand logo pops out of the keyboard
  in the bottom left".
- **The whole instrument:** "thats only half of the keyboard". Proportions come from the full view: about 2.7 : 1, 49
  keys, the screen centered.
- **Match the finish; never copy the reference's layout, name or artwork.** The design, names and art are the user's
  own.

## What made it work

- **Mid-grey satin, not white:** one pale molded material for body and knobs, with a soft drift in roughness and a fine
  grain; a clear coat on keys, screen and logos.
- **A close camera:** lens 42 mm at about 100 units, tilted 13°, so tall parts lean away from the center as in a real
  photo.
- **Tall parts:** knobs about twice as tall as wide, tapered, with a pointer across the top and down the side; a tall
  ribbed fader; faceted pitch and mod wheels in a raised plate; raised logos, extruded and beveled.
- **Keys that hang:** 20 mm below the panel under a sloped hood, hanging past the body; thick, and moving when played.
- **The panel:** dark inset strips with white headers; extended capitals for the lettering; a yellow-green list screen.
- **Hard directional light:** a sun at strength 3.3 with a 9° angle, from the lower right, so shadows fall up and to
  the left. Softboxes kept weak: strong ones wiped out the cast shadows.
- **Clean shading:** bevel after the cuts, and weighted normals; otherwise the body shades in facets.
- **Plates, so it plays at once:** one render at rest, every even white key down, every odd white key down (so a
  pressed key shows its neighbor's wall), every black key down, every button down; plus a control map in JSON (knob
  centers, button rectangles, key outlines). The page paints the knob pointers, the screen and the LEDs, and swaps in
  key and button plates as they're played.
- **Timing** on a quad-core Intel Mac: a half-size plate (1920 x 900) at 24 samples about 4 min; the full 3840 x 1800
  frame at 64 samples about 25 to 30 min a pass.

## Reading a reel as a reference

- Watch the whole clip before judging it. The main view may show only half the instrument; find the full shot.
- On Instagram, signed out, `/reel/<id>/` plays where `/reels/` doesn't.
- Step through the frames, and measure parts in pixels (a key was about 42 x 250 px there), converted with one part of
  known size.
- Say plainly when the audio wasn't heard.
- Nothing is downloaded without the user's OK: frames are looked at in the browser.
