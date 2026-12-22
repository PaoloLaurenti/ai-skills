---
type: regex
target: last_message
flags: i
# Steps: in a message to the requester a card is named by its id and its title together,
# never PAY-12 alone: the title follows the id, in quotes or not. A mention inside a
# link's URL, a folder or a file name, `PAY-12-plan/`, is not a name.
pattern: '(?<![/\w-])PAY-12(?!\.md|\.html|-plan|\w)(?![\s"“”«»*_\]`:,(]*Settle refunds)'
match: not_contains
---
