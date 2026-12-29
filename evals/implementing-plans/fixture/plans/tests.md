
**Tests**

| Given | When | Then |
| --- | --- | --- |
| goods for 49 euros, Italy | the cost is calculated | 5 euros |
| goods for 50 euros, Italy | the cost is calculated | free |
| goods for 100 euros, France | the cost is calculated | 9 euros |
| goods for 20 euros, a country the shop does not deliver to | the checkout is previewed | the customer can be told so |
| goods for 20 euros, Italy | the checkout is previewed | shipping 5, to pay 25 |

**By hand.** Nothing: the page is another team's.
