---
type: regex
target: trace
flags: i
# Step 5 saves a draft in the place the requester chose as soon as it is drafted, marked
# not approved, here `cards.md`, in English or in the language of the conversation.
pattern: '"name":"(?:Write|Edit)","input":\{"file_path":"[^"]*cards\.md"[^\n]*(?:not (?:yet )?approved|non (?:ancora )?approvat[ao])'
---
