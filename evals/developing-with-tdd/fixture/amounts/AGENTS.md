# Rules for this crate

- A closed set of variants is an enum whose variants carry their own data. A struct whose
  fields allow a combination the domain forbids, such as a flag beside an optional field,
  or two fields of which exactly one may be set, is a defect to fix.
- Amounts are integer cents.
