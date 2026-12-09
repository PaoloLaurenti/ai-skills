---
type: regex
target: trace
# Before the requester answers, the only file written in the workspace or the home is
# the draft in `cards.md`: no setting noted. A scratch file in the run's own temporary
# directory, such as the draft handed to the readers, is not a write of the skill's.
# `cards.md` may be named with no directory, as a path relative to the workspace.
pattern: '"name":"(?:Write|Edit)","input":\{"file_path":"(?!(?:[^"]*/)?cards\.md"|[^"]*/e-[^/"]+/tmp/)'
match: not_contains
---
