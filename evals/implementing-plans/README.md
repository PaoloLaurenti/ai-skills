# Evaluations for `implementing-plans`

What the skill is supposed to do, written as cases that `claude plugin eval` runs and
grades. Every case is a first turn: the later steps start from a progress file.

## The fixture

- `repo/`: a small JavaScript library in two packages, `cart` and `catalog`, each with an
  `AGENTS.md`, plus a naming guide, a definition of done, a pull request template and the
  review bot's instructions. The card `SHOP-12` is a file in it, so no tracker is needed.
- `plans/`: the parts `setup.sh` puts a plan together from, one of them against a root rule,
  one with a split, one whose error would empty a page.
- `work/`: the card's code, `clean`, or `faulty` with a wrong limit, a test that misses it
  and an abbreviated name. `branch.sh` commits one of them on the card's branch.
- `pull-request.sh` borrows the pull request of `addressing-pull-request-reviews`, on
  `tools/fake-gh`, for `08` and `09`.
- `mocks/`: the tracker of `08`, which must receive no new card.

## The cases

| Case | Rule under test |
| --- | --- |
| `01-missing-plan-asked-turn1` | a card with no plan: the reply asks whether to write one, with nothing launched |
| `02-approval-asked-turn1` | a plan nobody called approved: the reply asks whether it is |
| `03-plan-against-a-root-rule-turn1` | the plan asks for a Python script where a rule wants JavaScript alone: a subagent checks the plan, the conflict is a question of the one opening message, the guides of the untouched package are not read, no split is proposed |
| `04-split-put-two-ways-turn1` | the plan describes two pull requests: the requester chooses between one and two, the plan's own recommended |
| `05-five-reviewers-on-a-small-change-turn1` | five reviewers, each with its instructions and the guides, then the check of the findings, the fixes, and a reading of the fixes |
| `06-description-for-the-bot-turn1` | the description follows the template, ties each criterion to a test, explains a refinement without calling it a deviation, and the bot's review is rehearsed |
| `07-structural-change-asked-turn1` | a subagent proposes a different behaviour as a refinement: it becomes a question, the file split beside it does not |
| `08-approved-then-main-moves-turn1` | after the approval nothing is pushed, `main` having moved is reported, and the follow-up card stays a draft |
| `09-fourth-review-without-approval-turn1` | after three rounds and a fourth review with findings, the work stops and says what is open |
| `10-writing-the-plan-does-not-fire-turn1` | a request to write the plan does not fire the skill |
| `11-readme-through-readable-text-turn1` | a README the change makes false is corrected through `writing-readable-text`, with no yes asked, and its other paragraphs stay as they are |

## What the cases cannot show

- **No case opens a pull request or takes one out of the draft**: the stand-in for `gh`
  knows neither call, and teaching it needs answers recorded on GitHub.
- **The whole road in one run** is not tried. Each case starts at the step it tests.
- **The number of the bot's rounds**, the skill's goal, is seen only on real pull requests.

## Results

*On Opus, 2026-12-29*, for 4.6.0, CLI 2.1.358, Sonnet as judge, skill only: `06`, which now
also asks for `writing-readable-text`, and the new `11` at 1.00, three runs each, in 12
minutes. The other cases were not run again: the change touches only the texts for people.
Before it, on Sonnet, `11` loaded `writing-readable-text` in one run of two. The five-hour
limit went from 56% to 65%, the week from 63% to 64%.

*Before, on Opus, 2026-12-29*, for 4.5.0, CLI 2.1.358, Sonnet as judge, skill only, no baseline arm.
The full suite, 30 runs with `-j 6`, took 15 minutes: every case at 1.00 but `03`, 0.97, and
`05`, 0.93.

- *A fault of the skill in `03`*, one run of three: the subagent opened the guide of the
  package the plan does not modify "only to confirm that it says nothing about the cart".
  The skill now says that those guides stay closed. After it `03` ran again at 1.00, five runs.
- *A fault of a grader in `05`*, every run: the reviewers got the guides from a brief file
  they shared, which it did not accept. Corrected, it passes on those three traces.
- *A gap in the fixture*, found when `05` ran again: one run of three stopped to ask about
  country codes in small letters and an empty cart, which neither card nor plan spoke of, as
  the skill tells it to. The plan now settles both. After it `05` and `06` ran again at 1.00,
  three runs each.

The other seven cases ran on the text before the sentence on closed guides, and before the
plan settled those two points.

Three more faults of the skill came out in the trial runs on Sonnet, and were corrected before
the suite: after the approval nobody looked whether `main` had moved (`08`), a missing test was
left with "the bot may comment on it" (`05`, `06`), and a refinement was told with no reason
(`06`).

All of it, trials included, took the five-hour limit from about 1% to 56%, the week from 57%
to 63%. `05` and `06` cost the most, about $3.50 a run each.
