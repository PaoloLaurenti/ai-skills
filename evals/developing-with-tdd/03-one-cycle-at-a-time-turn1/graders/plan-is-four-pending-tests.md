---
type: regex
target: trace
# One Write, Edit or Bash call holding at least four `#[ignore`, one per rule in
# FEATURE.md; a run may append the plan with a heredoc. Kept to a single call's line so the
# skill's own text, which names `#[ignore]`, is not counted; the `feature` fixture has no
# pending test, so an Edit cannot bring one in either.
pattern: '"name":"(?:Write|Edit|Bash)","input":\{[^\n]*?(?:#\[ignore[^\n]*?){4}'
---
