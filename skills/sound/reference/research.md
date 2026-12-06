# Researching a DSP block

How the `sound` skill finds out how the best do a block before writing it: one research agent per block, started
only after the user says yes, each returning one research file that ends in tests.

## What gets researched

A block gets researched when it's new to the project and its technique isn't already a page in `dsp/` (the
suite's DSP reference) or a file in the project's `docs/03-research/`. A block modeled on a real unit is always
researched for that unit, even when the technique has a page: the page says how a ladder filter works, the research
says how that maker's ladder behaves.

## Asking first

Research reads the web and costs time, so ask one question before any of it starts, naming every block at once:

> Before I write the engine, I'd like to research 3 blocks: the ladder filter, the BBD chorus and the drive stage.
> Each gets its own research agent reading papers, manuals and schematics on the web, all at the same time, about
> 15 to 30 minutes in all. Each writes a file in `docs/03-research/` with sources, values and the tests that prove
> them. Start the research?

On a yes, start every agent in one message so they run at once. On a no, build from what's known, mark the values
`by ear`, and say in the report which blocks weren't researched. Don't ask again for the same blocks in the session.

## Starting the agents

One general-purpose subagent per block, each with the brief below and its blanks filled. The agent only reads the
web and writes its one file; it doesn't touch the engine, the tuning file or the tests. That stays with the session
that asked, after it has checked the file.

## The brief

Fill the `<...>` parts and send the rest as written.

~~~markdown
Research <block> for an audio plugin's C++ engine<, modeled on the <maker and unit, with revision>>. The plugin
runs at 44.1 to 192 kHz, at any block size, on the audio thread (no allocation, locks or waiting).

Find how the best implementations and the original (if there is one) do it. Sources, best first:
1. the maker's own: service manual, schematic, spec sheet, patent;
2. peer-reviewed papers (DAFx, AES, IEEE) and standard texts (Zavalishin's "The Art of VA Filter Design",
   Julius O. Smith's online books at CCRMA, Pirkle's plugin books);
3. technical notes by named DSP engineers (Cytomic's papers, for example);
4. forums and blog posts, only when a source from 1 to 3 backs the same fact, and never alone.
Read primary sources yourself; don't cite a page you only saw in search results. Record ideas, equations and values,
never copied code. Name each code project's license if you read its code.

Write <project>/docs/03-research/<block>.md with these sections, in this order:

## Question
The block, the unit if any, and what the engine needs to know, in two or three lines.

## Answer
The recommended approach in one paragraph, and the one or two approaches turned down, each with why.

## Values
A table: name, value, unit, source (a number from Sources), and how sure (stated in the source, derived from it,
or estimated). Every number the engine will use. Nothing without a source.

## Approach
The structure and equations, enough to write it: signal flow, the discretization, what's oversampled and by how
much, what's smoothed, the latency it adds.

## Traps
What goes wrong in practice: aliasing, instability at high resonance or rates, denormals, modulation zipper, a
revision difference. One line each, with its source.

## How to prove it
Tests for the engine kit's rig, each with a number to pass: a frequency response within a stated dB of the
equations, aliasing below a stated dB, pitch within stated cents, latency in samples. For a modeled unit, what to
A/B against the original with the accuracy kit.

## Sources
Numbered. Each: authors or maker, title, year, the page or section used, its tier (1 to 4), and the URL.

## Open questions
What no source settled, and what would: a measurement of the original, a listen, a missing manual.

Reply with the file's path and its Answer section, nothing else.
~~~

## Checking what comes back

A research file is a lead, not proof. Before anything from it enters the engine:

- open the source behind every value bound for the tuning file, and check the number, unit and model match;
- send back any value whose source is tier 4 alone, or a page the file doesn't name;
- where two sources disagree, the file says which it chose and why, or it goes back.

Then each value goes into `engine/src/Tuning.h` as `published` (or `maker`, when the maker's own document gave it),
naming the research file; tuning.md has the format. "How to prove it" becomes the block's first failing rig tests.

## Growing the DSP reference

When a research file covers a general technique that `dsp/` doesn't have yet, say so in the report: it's a
candidate page for the suite, and the owner decides whether it goes in. A page follows the shape of the ones there.
