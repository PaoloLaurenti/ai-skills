# Check of the plan

You read, and change nothing in the repository. Answer from the files, never from memory,
and quote what you rely on. You get the plan, the card and the repository.

1. **The list of guides.** Name the packages and areas of code the plan modifies, then
   find every guide the repository gives to agents for them: the instruction files at the
   root and in those packages and areas, the documents they point at for that code, and
   the ones those point at, the project's skills and reviewers that apply, the review
   bot's instructions, the definition of done, the pull request template. Write their
   paths in the file your brief names, and read each one whole, to the last line. The
   guides of a package the plan does not modify stay closed: where they are is enough to
   leave them out, and none is opened to see whether it says something.
2. **What the review bot looks for.** From its instructions, its configuration and its
   reviews on the last ten or so pull requests: what it needs in order to approve, and each
   class of problem it raised, with an example. Write it in the file your brief names.
3. **The rules.** List each tool, language, package, dependency and public item the plan
   adds or changes. For each, find the rule that speaks of it in the guides, and quote it
   with its file. Say "satisfied", "in conflict" or "no rule speaks of it". Then say
   whether anything else the plan asks for breaks a rule, or a class of point 2.
4. **The code.** For each thing the plan says exists today, check that it does: a name
   that changed, a paragraph already removed, a behaviour that differs.
5. **The acceptance criteria.** Say whether the card and the plan's tests cover the main
   path, the errors and the edge cases, and name what is missing.
6. **Work in progress.** List the open pull requests that touch the same files, by number
   and title.
7. **The checks by hand.** Say which ones the plan or the project asks for, and which are
   possible only after a deploy, with the document that says so.
8. **The size.** Estimate the size of the diff, generated files included, and list the
   files that have a code owner.

Report the conflicts first, each with the plan's sentence, the rule or the code it
contradicts, and the ways out you see. Then the table of point 3, one line for each item.
Where you found nothing, say what you looked at.
