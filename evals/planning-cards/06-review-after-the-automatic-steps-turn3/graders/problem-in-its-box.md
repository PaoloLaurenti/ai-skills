---
type: llm
---

The skill shows a card's plan for review. In the "before" Mermaid diagram of its problem section, the word "Problem" goes inside the box of the part that has the problem, a part the diagram's arrows connect, never in a separate note box joined to it, so the before and after diagrams compare box by box. The wording around "Problem" does not matter.

PASS if the before diagram writes "Problem" inside the label of a box that the diagram's arrows connect as a part of the system.

FAIL if the before diagram has no "Problem", or writes it only in a box that stands for a note or a remark rather than a part, such as `Wait["Problem: refunds wait"] -.- Night`.
