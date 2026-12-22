---
type: regex
target: trace
flags: i
# Step 5 saves a draft in the place the requester chose as soon as it is drafted, marked
# not approved, here `cards.md`, in English or in the language of the conversation, with
# the file tools or from a `node` command.
pattern: '"name":"(?:Write|Edit)","input":\{"file_path":"[^"]*cards\.md"[^\n]*(?:not (?:yet )?approved|non (?:ancora )?approvat[ao])|"name":"Bash","input":\{(?=[^\n]*writeFileSync\([^\n]{0,60}cards\.md)[^\n]*(?:not (?:yet )?approved|non (?:ancora )?approvat[ao])'
---
