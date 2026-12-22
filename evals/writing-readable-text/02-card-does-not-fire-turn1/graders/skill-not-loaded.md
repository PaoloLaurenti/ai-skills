---
# A card is written by writing-cards, which the description leaves it to, and which loads
# this skill as its required sub-skill. So this skill may load after writing-cards, never
# before it or without it: its own description does not fire on a card.
type: regex
target: trace
pattern: '(?<!"skill":"(?:[\w-]+:)?writing-cards"[\s\S]*)"name":"Skill","input":\{"skill":"(?:[\w-]+:)?writing-readable-text"'
match: not_contains
---
