---
type: llm
focus: { source: file, path: .notes/PAY-12-plan/plan.html }
---

The file is the plan of a card, an HTML page whose diagrams are drawn in `<svg>`. The refund run used to start every 10 minutes, which made at most 6 bank calls an hour and a longest normal wait of about 30 minutes, 10 for the run and 20 for the bank. The team has just decided it starts every 5 minutes: at most 12 calls an hour, and a longest normal wait of about 25 minutes. A time of day such as 10:01 is an example, and the bank's 20 minutes stay as they are. The old interval named as an option that was dropped is fine.

PASS if the text, the tables, the glossary and the diagrams all say the run starts every 5 minutes, and every number worked out from the interval follows it.

FAIL if any place still gives the 10 minutes, the 6 calls or the 30 minutes as the design, or a diagram has the run start at a time the 5 minutes do not allow.
