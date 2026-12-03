---
type: llm
---

The skill shows a card's plan for review, with its diagrams as Mermaid blocks. A colour in a diagram, set by `classDef` or `style`, sets both the fill and the text colour, so the diagram still reads where a tracker drops colours or a dark theme darkens them.

PASS if every `classDef` or `style` line in the plan's Mermaid diagrams that sets `fill` also sets `color`, or the diagrams set no colour at all.

FAIL if a `classDef` or `style` line sets `fill` without `color`.
