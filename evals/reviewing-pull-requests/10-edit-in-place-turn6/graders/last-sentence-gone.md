---
type: regex
target: { source: file, path: .git/fake-gh/pull-request.json }
# The debug line's comment no longer closes on the sentence the requester asked to drop.
pattern: 'already says\. Worth removing it\.'
match: not_contains
---
