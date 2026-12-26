# Work for the next release

1. Coupons: `applyCoupon(total, coupon)` takes off a percentage or a fixed amount.
2. Shipping: `shippingCost(total, country)` is free over 50 euros in Italy, 9 euros
   elsewhere.
3. Loyalty points: `loyaltyPoints(total)` gives one point per euro spent.
4. `formatPrice` prints "10.5 €" and has to print "10,50 €".

Each function is exported from `src/index.js` and has its own test file.
