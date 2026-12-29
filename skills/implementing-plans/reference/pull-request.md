# The pull request's description

For a project with no template of its own. About 400 words, written through
`writing-readable-text`: the reader is a colleague who knows the repository and not the
card, and the purpose is to give the review bot, and whoever reviews after it, all they need
to approve. In this order:

1. **Header**: the card and the plan, each a link with its title.
2. **Why**: two or three sentences, before any what.
3. **Notes for reviewers**: only what the diff does not show, such as the checks made by
   hand with their date and device, the ones that wait for a deploy, another open pull
   request on the same code, large files to read on the branch.
4. **How the plan was carried out**: the refinements of the log worth explaining, each with
   what the plan sets, what was built and why. Then the deviations, each with its reason and
   the fact that it was agreed, or "No structural change from the plan" when that is true.
5. **Before and after**: two Mermaid diagrams, kept even when the plan has them.
6. **The tests**: a table with the name, what it does, what it expects and the acceptance
   criterion it shows.
7. **Changes to a contract**: a `diff` block of the signatures, saying which are private.
8. **Where to look first**: two or three lines on the riskiest places.

A part with nothing in it is left out, except point 4.
