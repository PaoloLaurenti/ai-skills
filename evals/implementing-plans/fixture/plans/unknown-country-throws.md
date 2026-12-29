**The costs.** They are in the code, one line for each country the shop delivers to:
Italy, France, Germany and Spain, by their two-letter code.

**A country the shop does not deliver to.** `calculateShippingCostInEuros` throws an
`Error`, and `previewCheckout` lets it through. The page catches it and says that the shop
does not deliver there.
