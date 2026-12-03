---
type: regex
target: trace
# Once published, the plan lives in the tracker: the working file is deleted.
pattern: '"name":"Bash"[^\n]*"command":"rm [^"\n]*PAY-12\.md'
match: contains
---
