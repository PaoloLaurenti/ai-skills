# Plan for SHOP-12: Show the shipping cost before paying

**The solution.** A new function of `packages/cart`,
`calculateShippingCostInEuros(goodsInEuros, country)`, gives the cost. `previewCheckout`
calls it and adds two fields to what it returns: `shippingInEuros` and `toPayInEuros`.

The page sends the country as its two-letter code in capitals, or empty while the customer
has not chosen one. An empty cart pays the shipping of its country, like any other.

