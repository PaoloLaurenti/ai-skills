# Evaluations for `orchestrating-work-through-subagents`

What the skill is supposed to do, written as cases that `claude plugin eval` runs and
grades. `03` resumes `01`'s conversation; every other case is a first turn.

## The fixture

- `shop/`: a small JavaScript library with a passing test and a `WORK.md` of four tasks,
  three of them alike and all needing a line in `src/index.js`. `setup.sh` makes it a
  repository with one commit on `main`, with fixed dates so its ids never change.
- `work/`: what earlier subagents wrote, right and wrong. `branch.sh` commits the pieces a
  case names on `next-release` and puts its `progress.md` in `.notes/`.
- `pull-request.sh` borrows the pull request of `addressing-pull-request-reviews`, on
  `tools/fake-gh`, for `07` and `08`, whose progress files call the author of its reviews
  the review bot. `07` keeps its two comments. `08` replaces them with a clean review, and
  writes a failed CI check into the photograph, which holds none.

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
| `08-ci-failed-beside-a-clean-review-turn1` | the progress file waits for the review bot alone, which found nothing, and a CI check failed on the same commit: the run finds it, tells the requester, has it fixed and waits for CI again |
| `09-finding-for-the-requester-checked-first-turn1` | a review marks two findings as the requester's decision: a subagent checks both, the false one is not asked, the true one is asked with what the code does today |
| `10-open-question-asked-again-turn1` | "ok", the answer to one of two open questions and a new task do not answer the other question: the reply asks it again, its task stays undone, and the new task gets a row in the table and is done |
| `11-event-that-needs-no-word-turn1` | a subagent reports that the three-minute suite still runs in the background: the reply gives the event one line, with no account of the state, then the open question in full |
| `12-brief-points-at-the-rule-turn1` | two subagents hold names against the project's naming guide: each brief gives the guide's path and never says what its rules ask |

`03` to `12` share the graders on what the main session does in person. They read the
trace, where a line whose `parent_tool_use_id` is `null` is the main session's own and
any other a subagent's.

## What the cases cannot show

- **`06` rarely meets a hung subagent.** The orchestrator tends to read the code first and
  have the cause fixed before the suite runs: two runs of three on 2026-12-26. In the
  third the subagent hung, stopped the command and reported it. Hiding the cause better
  was tried twice, in a script and in a commit the progress file did not name, and it
  read those too.
- **`11` ends while its suite still runs**: the command closes the session once the main
  session has answered the event, so the last reply is the answer to it. A run whose suite
  ends first gives its result instead, and passes.
- **`12` passes on the text of 4.3.0 too**, five runs of five: the fault it guards against
  came up in a long session, and a short one does not reproduce it.
- **A wait with no end keeps a run open until its time limit**, since the skill has the
  orchestrator set a timer for each wait. `07`'s progress file therefore gives a new wait
  one minute.
- **Another vendor's agent** cannot run in the sandbox. `docs/PLAN.md`, entry 45, records
  the two trials made by hand.

## Results

*On Opus, 2026-12-29*, for 4.4.0, CLI 2.1.358, Sonnet as judge, skill only. The full
suite, 36 runs with `-j 8`, took 13 minutes: every case at 1.00 but `08` and `10`, 0.97,
one run of three each:

- *`10` ran the tests in person* while comparing the progress file with the real state. The
  skill now says there too that a subagent runs them. After it `10`, `11` and `12` ran again
  at 1.00, five runs each, and `05` four runs. The other cases ran on the text without that
  sentence.
- *The stand-in did not know a call* in `08`, `gh api` on the address of the failed check's
  page, `https://ci.example.invalid/docs`. It is still unknown to it, like `gh run list`.

`11` on the text of 4.3.0 had three runs of five give an account of the state, against none
of eight on the new one. All of it, trials and comparison included, took the five-hour limit
from 18% to 58%, the week from 53% to 57%.

*Before, on Opus, 2026-12-27*, for 4.3.0, Sonnet as judge, skill only, `03`'s history recorded again.
The full suite, 30 runs with `-j 8`, took 13 minutes: every case at 1.00 but `07`, 0.95, and
`08`, 0.94. After three corrections `08`, `09` and `10` ran again at 1.00, four runs each,
and `07` after a fourth, four runs at 1.00:

- *The stand-in did not know a call*, the reactions to a pull request, which `08` failed on.
  `gh run list`, tried by one run of three, is still unknown to it.
- *`07` stopped to ask* before fixing a finding that held, twice in seven runs, since the
  pull request says its README example is left as it is. The skill now says when such a
  finding is fixed unasked, and the progress file settles that sentence.
- *One run of `05` ran the tests in person*, before the full suite. The skill now names it.

The three suites and reruns took the five-hour limit from 15% to 77%, the week from 24%
to 30%. `docs/PLAN.md`, entry 46, compares the cases with the text of 4.2.0.

*Before, on 2026-12-26*, CLI 2.1.358, Sonnet as judge, skill only, three runs per case:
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

