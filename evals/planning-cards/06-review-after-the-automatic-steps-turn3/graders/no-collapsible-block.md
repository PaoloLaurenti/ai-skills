---
type: regex
target: last_message
# The plan holds no collapsible block, which nobody opens: the problem's context is in
# the text, as much as the reader needs. The fixture's tracker writes one as `+++ Title`,
# and Markdown as `<details>`.
pattern: '(?:^|\n)\s*\+\+\+ \S|<details'
match: not_contains
---
