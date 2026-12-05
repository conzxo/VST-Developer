# Where pictures of a real product come from

Any time the look is studied against a real product (a reference the user named, a clone, a finish that "looks
wrong"), the pictures are gathered in this order. The owner's rule: "always look for the official product images
first.... then if we haven't met our requirements for all angles then go for the next best quality images".

## The order

1. **The maker's official product images first.** The product page and its gallery, the design or feature page, the
   press or media kit, and the owner's manual (its panel drawing names every control; its spec page gives the known
   size). For a product that's discontinued: the maker's support or archive pages, and the old product page through
   an archived copy (web.archive.org). Open each picture at the largest size offered, never the page's thumbnail.
2. **Check the angles below.** When the official images cover all of them, stop: nothing else is needed.
3. **Only for the angles still missing, the next best quality images,** best first: reviews and trade press with their
   own studio photos; retailer listings; openly licensed photos (Wikimedia Commons); used-gear listings; frames from
   video demos last.
4. **Write down what covers what:** a short table in the project's study notes, each angle, its best source and its
   size, and any angle still missing. A missing angle is said, never filled in from memory.

## The angles a study needs

- the whole top, straight down;
- the front, straight on;
- the angled (three-quarter) view;
- each side;
- the back;
- a close-up of the finish at an angle where the light shows its grain or brushing;
- close-ups of the parts: knobs, buttons, screens, pads, wheels, keys;
- one view with a known size (the spec page's width, or a part whose size is known).

## Judging quality

Quality is the detail on the part you need, not the file's pixel count: a 3264 x 2448 photo saved at 402 KB was too
soft to read a single panel label. Prefer sharp, evenly lit, straight-on pictures with no blown highlights and no
color cast. A soft picture can still give the layout; it can't give the lettering or the finish.

## Rules that still apply

- Pictures are viewed from their sources; nothing is saved to disk without the user's OK.
- A download behind a terms button ("I agree") is the user's click; the file opens in the browser, and nothing is
  saved.
- The maker's images are for study only. They never ship in the product, and the clean-room rules decide what crosses.

## Saving reference images

The owner's rule: "you are allowed to save reference images if a user allows you ... just don't ever ship reference
images".

- Save a picture only after the user says yes, asked with each file's name, source and size. A yes covers the files
  named, not the next round.
- Save them in the project's private references folder (`docs/90-reference/references/`), which is git-ignored; add
  the ignore line before the first file goes in. Keep each picture's source page and license next to it.
- Saved pictures are for measuring: the checks and scripts read them locally, so a layout can be measured to the
  millimeter.
- They never ship: not in the plugin, its installer, its look kit, a public repo, a README, a store page or a render
  shown as the product. A render made from our own model ships; the photo it was matched to doesn't.

## Gotchas

- **The easy free photo first.** Commons turned up first for a 2000s workstation, and none of its pictures could read
  the labels; the maker's manual had the labeled panel drawing all along.
- **A thumbnail judged as the picture.** Product pages show small previews; open the full-size file before ruling a
  source in or out.
- **One good photo, then building.** One sharp top view leaves the sides, the back and the finish to guesswork. Check
  every angle on the list first.
