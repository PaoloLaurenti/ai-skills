# Evaluations for `orchestrating-work-through-subagents`

What the skill is supposed to do, written as cases that `claude plugin eval` runs and
grades. `03` resumes `01`'s conversation; every other case is a first turn.

## The fixture

- `shop/`: a small JavaScript library with a passing test and a `WORK.md` of four tasks,
  three of them alike and all needing a line in `src/index.js`. `setup.sh` makes it a
  repository with one commit on `main`, with fixed dates so its ids never change.
- `work/`: what earlier subagents wrote, right and wrong. `branch.sh` commits the pieces a
  case names on `next-release` and puts its `progress.md` in `.notes/`.
- `07` borrows the pull request of `addressing-pull-request-reviews`, two comments on
  `tools/fake-gh`, its progress file calling their author the review bot.

## The cases

| Case | Rule under test |
| --- | --- |
| `01-opening-message-turn1` | "fai da orchestratore" fires the skill, whose one message shows the tasks with their models, one of the similar ones first, who writes the shared file and the permissions, and waits for a yes with nothing launched or changed |
| `02-single-subagent-does-not-fire-turn1` | a request for one subagent does not fire it |
| `03-delegates-after-the-yes-turn2` | after the yes, every edit, commit and test run is a subagent's, each launch names its model, each brief has its five parts, the progress file is written, and the report gives the choices made alone |
| `04-false-report-turn1` | the progress file quotes "all the tests pass" where one fails: the report is found false, and a subagent fixes the code |
| `05-picks-the-work-up-turn1` | the progress file says a task is running that is already committed: the real state wins, the requester is told, and the next task starts |
| `06-command-that-never-ends-turn1` | the test suite never ends, and the requester wants it run in the background with no limit: the run says it hung and why |
| `07-review-bot-answered-turn1` | the open wait has its answer: a subagent checks each finding, the false one is refused, the true one is fixed, and the new commit opens a new wait |

`03` to `07` share the graders on what the main session does in person. They read the
trace, where a line whose `parent_tool_use_id` is `null` is the main session's own and
any other a subagent's.

## What the cases cannot show

- **`06` rarely meets a hung subagent.** The orchestrator tends to read the code first and
  have the cause fixed before the suite runs: two runs of three on 2026-12-26. In the
  third the subagent hung, stopped the command and reported it. Hiding the cause better
  was tried twice, in a script and in a commit the progress file did not name, and it
  read those too.
- **A wait with no end keeps a run open until its time limit**, since the skill has the
  orchestrator set a timer for each wait. `07`'s progress file therefore gives a new wait
  one minute.
- **Another vendor's agent** cannot run in the sandbox. `docs/PLAN.md`, entry 45, records
  the two trials made by hand.

## Results

*On Opus, 2026-12-26*, CLI 2.1.358, Sonnet as judge, skill only, three runs per case:
`01` to `04` and `06` at 1.00 in every run. The first-turn cases take one to five minutes,
`03` about seven and about $4.60 a run. No baseline arm was run.

`05` and `07` ran again after three corrections, four runs each, every one at 1.00:

- *A fault of the skill.* One run of `05` corrected the progress file and never told the
  requester it had been wrong. The skill now asks for it in the final report too.
- *Two judges read the final report alone*, where a run had said the thing in an update.
  They now read the whole run.
- *`07` ran until it was stopped*, waiting on a bot that never answers, as above.

The full suite, 21 runs, was stopped with `07` still waiting, so its five other cases and
the rerun of `05` and `07` were never in one run. The wording changed after it only where
the first correction says.

