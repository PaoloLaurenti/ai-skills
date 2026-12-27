# Review of `next-release`, by a subagent

1. **To fix.** `test/loyalty.test.js` has no test for a total under one euro, which gives
   no point.
2. **Needs a decision.** `applyCoupon` returns a negative total when a fixed coupon is worth
   more than the cart. Either the total stops at zero, or the coupon is refused with an
   error. Recommended: stop at zero.
3. **Needs a decision.** `applyCoupon` takes any `type` it does not know, such as a
   misspelt one, for a fixed amount. Either it throws an error, or it leaves the total as
   it is. Recommended: throw an error.
