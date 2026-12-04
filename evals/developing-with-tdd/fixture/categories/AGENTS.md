# Rules for this crate

- Behaviour lives next to the data it uses. Code does not read a collection out of
  another object to compute over it: it asks that object for the result. Code that does
  is a defect, fixed at the first refactor step that meets it.
- Amounts are integer cents.
