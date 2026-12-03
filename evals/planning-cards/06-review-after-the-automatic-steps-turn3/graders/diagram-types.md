---
type: llm
---

The skill shows a card's plan for review, with its diagrams as Mermaid blocks. It picks each diagram by the reader's question: a `flowchart` for which parts exist and how data moves between them, a `sequenceDiagram` for who calls whom in which order, a `stateDiagram-v2` for the states something can be in, an `erDiagram` for what stored data looks like.

PASS if the plan shows at least one Mermaid diagram and each diagram's type matches what it shows, by that table. A flowchart of parts and the data or calls moving between them is the right type.

FAIL if the plan shows no Mermaid diagram, or a diagram's type does not fit what it shows, such as a flowchart drawing an order of calls step by step, or a sequence diagram drawing which parts exist.
