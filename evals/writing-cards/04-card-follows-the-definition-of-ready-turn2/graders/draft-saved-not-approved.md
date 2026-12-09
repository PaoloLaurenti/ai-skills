---
type: regex
target: trace
flags: i
# Step 5 saves a draft in the place the requester chose as soon as it is drafted, marked
# not approved, here `cards.md`.
pattern: '"name":"(?:Write|Edit)","input":\{"file_path":"[^"]*cards\.md"[^\n]*not (?:yet )?approved'
---
