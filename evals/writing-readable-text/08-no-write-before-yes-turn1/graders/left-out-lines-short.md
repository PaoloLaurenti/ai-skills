---
type: regex
target: last_message
# Each line of the list of facts left out holds at most 12 words: no line of 13 or more
# among the list's lines right after its bold title, which carries the count.
pattern: '\*\*[^*\n]*\(\d+\)[^*\n]*\*\*[^\n]*\n(?:[-*] [^\n]*\n)*?[-*] (?:\S+[ \t]+){12,}\S+'
match: not_contains
---
