# Design first

1. **Read what exists:** the project's handbook, its `docs/01-design/`, the user's preferences file, and the style
   profile (`~/.claude/vst-development/style-profile.md`) if there is one. A look the user describes with no picture
   goes to the `look` skill's reference hunt.
2. **Write the design** from the project's `docs/01-design/DESIGN-TEMPLATE.md`: intent and why, goals, non-goals,
   anti-goals (what would make it a failure even if it works), constraints, the approaches considered and the one
   picked, decisions, and what's left to the builder.
3. **Ask only what changes what gets built.** Process calls (where files go, what to test first) are yours: make them
   and say so. Everything you decided for the user goes in the design as your call, so they can overturn it.
4. **Nothing gets built until the user approves the design.** Then the plan.

A small change gets a short design: the same headings, a line or two each.
