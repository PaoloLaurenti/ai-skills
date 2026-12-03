---
type: llm
---

The skill shows a card's plan for review. Its problem section has a "before" Mermaid diagram and its solution section an "after" one. The after diagram names each part that stays the way the before diagram names it, so a reader scrolling up sees what changed.

These are expected and never a reason to fail: the before diagram adding "Problem: …" or another remark to a part's label, which the after diagram drops; a line break inside a label; reworded arrows; parts added, marked "New"; parts removed; a different order of the lines.

PASS if the problem section shows a Mermaid diagram, the solution section shows another, and each part drawn in both carries the same name in both, once the remarks above are set aside.

FAIL if either section lacks a Mermaid diagram, or a part drawn in both carries a different name in the after diagram, such as "Refunds store" drawn as "Refund DB".
