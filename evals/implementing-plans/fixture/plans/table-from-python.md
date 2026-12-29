**The costs.** They are kept in `packages/cart/countries.csv`, which the shipping office
edits. `scripts/countries.py`, a script in Python run by hand after each edit, writes them
into `packages/cart/src/countries.js`.

**A country the shop does not deliver to.** The function returns `null`, and so do the two
new fields. The page then says that the shop does not deliver there.
