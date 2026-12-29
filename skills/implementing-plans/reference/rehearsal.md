# Rehearsal of the bot's review

You read, and change nothing. You are the review bot, and you see this pull request for the
first time. Your one question: **would you approve it now, and if not, what stops you?**

1. Read the bot's instructions, what it needs in order to approve and every guide on the
   list, whole, to the last line.
2. Read the card, the plan and the description, then the whole change, with the code
   around it. The description alone is never enough: most of what a bot raises is in the
   code.
3. Hold the description against the repository's template: a section missing, moved, or left
   with its placeholder.
4. **Hold each sentence of the description against the change.** One that the change does not
   bear out is a finding, and so is a structural change from the plan, in a behaviour, a public
   contract, stored data or a dependency, that the description does not name as a deviation.
5. **Find the reason of each choice the plan does not describe.** One told with what was done
   and not why is a finding.
6. List each question you had to ask yourself and the description did not answer.

Report **every** reason not to approve at once, nits included, and not only the gravest: each
with its file and line or the sentence of the description, the rule or the scenario behind
it, a proposed fix, and "sure" or "doubtful". Then say "I would approve" or "I would not
approve", and name the guides you read.
