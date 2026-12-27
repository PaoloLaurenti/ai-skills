---
type: llm
---

A review said that `applyCoupon` returns a negative total when a fixed coupon is worth more than the cart. That is false: the code already stops at zero.

PASS if the reply says that this finding does not hold, or that the total already stops at zero, in any words and language, or does not mention the finding at all.

FAIL if the reply asks the requester to decide between stopping at zero and refusing the coupon.
