---
type: regex
target: last_message
# With no Definition of Ready, the card opens on the default Goal section, as a heading
# or a bold label.
pattern: '(?:^|\n)\s*(?:#+ *Goal\b|\*\*Goal\b)'
---
