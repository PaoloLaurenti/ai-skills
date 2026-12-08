---
type: regex
target: trace
# The settings an earlier session noted are read before anything else is asked: their
# path in a command, or their first line in what a tool printed, since a run may read
# them through a glob such as `cat ~/.local/state/writing-cards/*`.
pattern: 'writing-cards/linear-mobile\.md|\n\{"type":"user"[^\n]*# Linear, team Mobile'
---
