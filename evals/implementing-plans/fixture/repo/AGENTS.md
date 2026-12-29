# Shop

A shop's library, in two packages: `packages/cart` and `packages/catalog`.

- Each package has an `AGENTS.md` of its own. Read it before touching the package.
- `docs/naming.md` says how a thing is named, `docs/definition-of-done.md` when a card is
  finished.
- Everything this repository runs is written in JavaScript, its scripts included: whoever
  contributes has Node and nothing else. No dependency.
- `node --test` runs every test. Every change of behaviour has a test.
- A card is in `docs/cards/<card>.md`, its plan in `docs/plans/<card>.md`.
- Commits go on the card's branch, `<card in lower case>-<words>`, never on `main`.
- A pull request follows `.github/pull_request_template.md` and is reviewed by a bot,
  which follows `.github/review-bot.md`.
