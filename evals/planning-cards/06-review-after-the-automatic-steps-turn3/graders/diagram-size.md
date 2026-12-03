---
type: llm
---

The skill shows a card's plan for review, with its diagrams as Mermaid blocks, and keeps each diagram to about fifteen nodes, splitting a larger one. A node is a box, a store or a participant; arrows, labels and notes are not nodes.

PASS if every Mermaid diagram in the plan has about fifteen nodes or fewer; up to eighteen still counts as about fifteen.

FAIL if any Mermaid diagram in the plan has more than eighteen nodes.
