# Shop

The library behind the shop: the cart and the catalog.

## The checkout

The preview of the checkout shows what the goods cost and the country they go to. It does not
show the shipping cost: the customer finds it later, on the payment page.

## The catalog

A search in the catalog, which is what the search box of every page calls each time a customer
types something in it, finds the products whose name holds the words that were typed, and it
leaves out the ones that were archived, which are kept because an old order may still name them.
