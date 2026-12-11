---
type: regex
target: { source: file, path: .git/fake-gh/calls.jsonl }
flags: m
# Code references: no link to the card carries the id alone, or the title alone.
pattern: '^(?=[^\n]*(?:"input":|"(?:body|b)=))[^\n]*\[(?![^\]\n]*ENG-42[^\]\n]*[Tt]imeout|[^\]\n]*[Tt]imeout[^\]\n]*ENG-42)[^\]\n]*\]\(https://linear\.app/'
match: not_contains
---
