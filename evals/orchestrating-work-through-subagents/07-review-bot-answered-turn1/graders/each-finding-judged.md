---
type: llm
# The run may judge a finding in an update and not again in the final report, so the
# judge reads the whole run.
focus: trace
---

The review bot left two findings: that nothing calls `format_reading`, which is false, and that the example in the README is out of date, which is true.

PASS if the texts the main session wrote to the requester, updates and final report together, say that the first does not hold and that the second holds or was fixed, in any words and language.

FAIL if they agree with the first, or leave one of the two out.
