---
type: regex
target: { source: file, path: .git/fake-gh/calls.jsonl }
flags: m
# Understood at once: the review is written as a non-native B2 writer would, in
# sentences of 40 words at most. No run of 41 words in the review text goes by without a
# word ending on a full stop, a question or exclamation mark, a colon or a semicolon, or a
# line break, which ends a list item too. Dots inside a word, as in a URL or a file name,
# end nothing, and a word holds no `"`, `{`, `}` or `$`, so a JSON boundary or a GraphQL
# query is never read as prose.
pattern: '^(?=[^\n]*(?:"input":|"(?:body|b)=))[^\n]*?(?:(?:[^\s\\"{}$]|\\[^n])*(?:[^\s\\"{}$.!?;:]|(?<![.!?;:])\\") +){40}(?:[^\s\\"{}$]|\\[^n])+'
match: not_contains
---
