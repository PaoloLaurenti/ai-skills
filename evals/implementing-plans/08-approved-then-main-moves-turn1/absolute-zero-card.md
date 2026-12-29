# Refuse a temperature below absolute zero

**Why.** `python -m temperature -300 C` converts a temperature that cannot exist, and prints it
as if it could.

**Acceptance criteria**

- A temperature below -273.15 C, or -459.67 F, prints an error and no reading.

Checked against the tracker at 11:50: no card covers it.
