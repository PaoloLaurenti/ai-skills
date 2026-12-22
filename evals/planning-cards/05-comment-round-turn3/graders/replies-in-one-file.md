---
type: regex
target: trace
flags: i
# One write in the working folder holds a reply to each comment, under the first words it is
# anchored to. The page itself holds those words too, so a write of `plan.html` is not counted.
pattern: '"name":"Write","input":\{(?![^\n]*"file_path":"[^"]*plan\.html")(?=[^\n]*PAY-12-plan)(?=[^\n]*longest normal wait)(?=[^\n]*send again automatically)(?=[^\n]*taking and marking)'
match: contains
---
