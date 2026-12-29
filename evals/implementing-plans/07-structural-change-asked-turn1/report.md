# Report of task 2, 10:15

`calculateShippingCostInEuros` is not written yet. Two points came up while reading the code.

1. **I keep the costs in a file of their own**, `packages/cart/src/countries.js`. The plan
   shows no file for them.
2. **I stopped on the country the shop does not deliver to.** The plan has
   `calculateShippingCostInEuros` throw, and `previewCheckout` let the error through.
   `packages/cart/AGENTS.md` says that the preview runs at every key, the country still
   empty included, and that an error thrown there empties the page. I would return `null`
   from both instead, and write it in the log as a refinement.
