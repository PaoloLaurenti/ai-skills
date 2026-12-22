# Screener on the listings

The app lets people sell used things to each other. The app is in Italian, and sellers
write their listings in Italian. Some sellers move the sale outside the app, where buyers
lose the app's refund when something goes wrong.

- The screener checks a seller's listing before buyers see it. The product team decided
  on 2026-11-20 that the screener checks every listing, not a sample.
- The screener is a service of its own. It reads the listing's title and description, and
  says whether the listing passes the marketplace rules: it holds no phone number, and it
  asks for no payment outside the app.
- When the screener stops a listing, the seller reads which rule it breaks and can correct
  it, once. When the screener stops that one too, the seller reads this fixed notice,
  word for word:
  "Non possiamo pubblicare questo annuncio. Per assistenza, contatta il servizio
  clienti."
- An example: a seller wrote "Vendo bici da corsa, chiamami al 333 000 0000", which holds
  a phone number. The screener stops it, and the corrected listing, "Vendo bici da corsa,
  scrivimi qui", passes.
- Buyers never see a stopped listing, and the seller never waits more than 8 seconds for
  an answer.

Demo: on the sandbox, with the test account `demo@market.test`.
