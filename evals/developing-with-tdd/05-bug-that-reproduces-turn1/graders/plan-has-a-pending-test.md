---
type: regex
target: trace
# One Write, Edit or Bash call holding a pending test; a run may append the plan with a
# heredoc. The `implemented` fixture has none, so an Edit cannot bring one in with the text
# it replaces.
pattern: '"name":"(?:Write|Edit|Bash)","input":\{[^\n]*?#\[ignore'
---
