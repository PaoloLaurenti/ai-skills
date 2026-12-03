---
type: llm
---

The skill shows a card's plan for review, with its diagrams as Mermaid blocks, and labels every arrow of a flowchart with what travels on it. A label is the text on an arrow, written `-- "text" -->`, `-->|text|`, `-. "text" .->` or the like. A sequence diagram's messages are their own labels.

PASS if every arrow of every Mermaid flowchart in the plan carries a label, in any wording, or the plan holds no flowchart.

FAIL if any flowchart arrow has no label, such as a bare `A --> B`.
