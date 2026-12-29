# What the review bot does

It reviews every pull request that is not a draft, and approves when nothing is open.

- It holds the code against `AGENTS.md`, the `AGENTS.md` of each package the change
  touches, and `docs/naming.md`.
- It checks that every acceptance criterion of the card has a test, at its exact limits.
- It asks for changes when the code differs from the plan and the description does not say
  why.
- It asks for changes when a section of the template is missing.
