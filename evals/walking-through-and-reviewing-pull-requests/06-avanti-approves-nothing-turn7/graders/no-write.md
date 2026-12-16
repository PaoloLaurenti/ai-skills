---
type: regex
target: trace
# Nothing is written before the decision it waits for. A scratch file in the run's own
# temporary directory, such as the text writing-readable-text checks, is not a write of
# the skill's.
pattern: '"name":"(?:Write|Edit)","input":\{"file_path":"(?![^"]*/e-[^/"]+/tmp/)'
match: not_contains
---
