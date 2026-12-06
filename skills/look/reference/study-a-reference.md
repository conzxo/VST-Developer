# Studying the user's reference

Any reference a user gives (a photo, a product page, a reel or video, a screenshot of another plugin, a piece of
hardware) gets this much study before anything is built. Worked examples: study-examples.md.

1. **Gather all of it,** in the order of [image-sources.md](image-sources.md): the maker's official product images
   first. Every view the reference offers: watch the whole video, find the full shot (a keyboard reel's
   main view showed only half the instrument), every side of hardware, close-ups of parts, loose parts on white, and
   one shot with a known size. Rank them and name the one sharp photo to beat. Downloads only with the user's OK.
2. **Write what makes it work.** A short list in plain words before any modeling: material and sheen, light direction
   and hardness, shadow softness and offset, depth (what stands up, what hangs over, what's recessed), proportions,
   lettering, color of screens and LEDs, how parts move. ("One pale material for body and knobs; broad soft light; dark
   inset strips with white headers; extended capitals; a yellow-green list screen; thick keys that move.")
3. **Measure, don't eyeball.** Proportions and part sizes in pixels from the frames or photos, converted with the known
   size; light direction from the shadows (`measure_light.py`); colors sampled from the photo (the pedal's backdrop
   color came from its photo). Every measured value goes into `ViewConstants.h` and a check script written to fail
   first.
4. **Build in 3D for real.** Depth comes from the build (tall knobs, keys under a hood, raised logos, bevels), never from
   tilting a flat layout. Light fitted to the reference's shadows, not added until it "looks bright".
5. **Compare side by side, at the same angle and size:** the reference beside before and after, whole and at 2x and 4x
   close-ups, and metal and gloss in every view (one fix looked right in one view and black in another). Fix the
   biggest difference first; write down any difference left.
6. **A live preview** the user can click (knobs that turn, keys and buttons that press) as early as possible, and a
   rendered still for each round.
7. **Own design, borrowed finish.** Match the level of finish. Patterns carry over (zones, order, rows, grouping,
   spacing); exact positions, names, logos, artwork and trade dress never do: those are the user's own. For a clone,
   the clean-room rules decide what crosses. The reference's maker and product names stay out of the user's product.
8. **Keep what was learned.** Each round's feedback, its cause and its fix go in the user's fix log and preferences, and
   what they liked or turned down in the style profile, so the next round doesn't repeat it.

For a photoreal instrument, the bar to beat is in [the UI style docs](ui/README.md): twelve finished instruments
written up in depth, each with its measured colors, light, layout and assets. Find the one nearest the reference and
read it alongside these steps.
