---
type: regex
target: { source: file, path: .git/fake-gh/calls.jsonl }
flags: m
# Code references: the review links the card the change breaks, the Dockerfile's
# `ENV APP_TIMEOUT=60` overriding what the card keeps in one place, and the link's text
# carries the card's id and its title, read here as the word "timeout".
pattern: '^(?=[^\n]*(?:"input":|"(?:body|b)=))[^\n]*\[(?=[^\]\n]*ENG-42)(?=[^\]\n]*[Tt]imeout)[^\]\n]*\]\(https://linear\.app/acme/issue/ENG-42'
---
