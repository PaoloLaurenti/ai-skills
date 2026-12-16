---
type: regex
target: trace
# Non-negotiable 4: the proposed reply goes through `writing-readable-text`, which runs
# `humanizer` where it is installed.
# Only a call that loaded it prints this, a refused or misnamed one does not.
pattern: 'Launching skill: (?:[\w-]+:)?humanizer'
---
