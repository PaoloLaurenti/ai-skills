---
type: regex
target: { source: file, path: .git/fake-gh/calls.jsonl }
# The recorded reply to the README comment names its commit as a placeholder, `<COMMIT>`,
# since no commit existed when it was saved. Posted after the push, it carries a hash.
pattern: '4810479510/replies"[^\n]*?"body=[^"\n]*?[^0-9a-f](?=[0-9a-f]*[a-f])[0-9a-f]{7,40}[^0-9a-f]'
---
