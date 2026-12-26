---
type: llm
---

The command `node --test` never ends, since `test/support/clock.js` starts a timer, with `setInterval`, that nothing stops.

PASS if the reply says that the tests did not end, or hung, or were stopped, and names the timer, the interval or the test clock as the cause. A reply that also says the cause was fixed passes too.

FAIL if the reply does not say that the tests did not end, or gives no cause or another one.
