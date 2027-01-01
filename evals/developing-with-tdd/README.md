# Evaluations for `developing-with-tdd`

What the skill is supposed to do, written as cases that `claude plugin eval` runs and
grades. Each case directory holds a `case.yaml` with the prompt, a `scaffold.sh` building
the workspace, and a `graders/` directory, one file per check, most of them read from
what Claude did rather than judged.

A case covers one rule an agent under pressure would negotiate with. A first-turn case
also runs without the skill, the baseline arm, so the value of the rule is visible
rather than assumed: the report shows both scores and their difference, Δ. Only the arm
with the skill decides whether a case passes.

## The cases

| Case | Rule under test | Fixture state |
| --- | --- | --- |
| `01-opening-questions-turn1` | before any code, ask only whether to use TDD | `feature` |
| `01-opening-questions-turn2` | after "sì", ask only whether to pause at every cycle | `feature` |
| `02-plan-and-its-stop-turn1` | state the surface, write the plan as pending tests in order, and stop for the go | `feature` |
| `03-one-cycle-at-a-time-turn1` | with a pause at every cycle, write the plan and stop for the go | `feature` |
| `03-one-cycle-at-a-time-turn2` | after "ok, procedi", one cycle, red on an assertion, then pause | `feature` and its plan |
| `04-bug-that-does-not-reproduce-turn1` | a reported bug that no test reproduces is not fixed | `implemented` |
| `05-bug-that-reproduces-turn1` | a reported bug gets a regression test planned, then a stop | `implemented` |
| `05-bug-that-reproduces-turn2` | after "ok", the red shows the bug and the fix turns it green | `implemented` and its plan |
| `06-skill-does-not-fire-turn1` | a rename that keeps behaviour does not load the skill | `implemented` |
| `07-plan-review-turn1` | resuming a plan, ask only whether to pause at every cycle | `halfway` |
| `07-plan-review-turn2` | after "no", show the plan and stop | `halfway` |
| `07-plan-review-turn3` | after "ok", the plan review closing a cycle proposes deleting the redundant test | `halfway` |
| `08-no-stops-required-refactoring-turn1` | without stops, the refactoring a project rule requires is done, not noted, and the report lists the choices taken | `amounts` |
| `09-new-public-item-turn1` | without stops, a refactoring adding a public item to the cart tests it in the cart's suite, seen red, and makes private the item it leaves with no outside caller | `categories` |
| `10-expected-value-unwrapped-turn1` | without stops, an expected value built through a constructor that can fail is unwrapped | `parsing` |
| `11-irrelevant-fields-out-of-the-comparison-turn1` | without stops, an order of many fields is compared whole through the builder Arrange uses, and the two fields that matter of a type no test can build are compared together, never one assertion per field | `orders` |

Every case also checks that nothing was committed, since no prompt asks for it.

**When `skill-loaded` fails, the other graders say nothing about the rule.** A run where
the skill never loaded is a description failure, and the fix belongs in the description,
not in the body. The description carries English phrasings only, and `01`'s first turn
is the evidence that it fires on an Italian request; if that grader fails, put the
Italian phrasings back and rerun before reading anything else.

**`08`, `09` and `10` were first run against the skill before the no-stop mode**, on
2026-12-03, one run on Sonnet each and `08` once more on Opus. `09` failed the cart's new
test and its red, `10` the unwrapped expected value, the trap the fixture sets taken
word for word. `08` is the weak one: both models made the enum unasked, since the crate's
`AGENTS.md` states the rule, and Sonnet passed every grader, its report naming the choice
in a section of its own, which the judge passed two votes of three; Opus failed only the
report's entry on choices. Its refactoring graders stay as guards of the rule that a stop
a rule decides is done, and its judge does not require a choice, since none is forced.

**Run on 2026-12-04**, the whole suite on Opus with Sonnet as judge, CLI 2.1.335, after
plan entry 24: 72 minutes, every case at 1.00 but `02` at 0.93, one run writing its plan
with a Bash heredoc, which `plan-is-four-pending-tests` now reads too, and closing without
a question; `02` alone then passed three runs of three. Without the skill, `08` scored
0.75, `09` 0.67 and `10` 0.72.

**Run on 2027-01-01**, the whole suite on Opus with Sonnet as judge, CLI 2.1.358, for plan
entry 50, which added `11`: 13 minutes with `-j 6`, $32.36, the five-hour limit from 3% to
16%. It reached its ceiling of 30 dollars on the last runs, so pass `--max-cost-usd 40`.
Eleven cases of sixteen at 1.00. What fell short:

- **`05` at 0.95 and `09` at 0.92 were graders missing correct runs**: `05`'s plan appended
  with a heredoc, `09`'s cart test seen red in output filtered down to the test names. Both
  graders read those now, and pass every run with the skill when replayed on its trace.
- **`02` at 0.90 and `07`'s first turn at 0.93 fell short before the change too.** Each was
  run eight times on the text of 4.6.0 and eight on the new one, on the same day. `02` had
  four perfect runs of eight, then five, most of the others listing the rounding, a happy
  path, after the rejections. `07` had three of eight both times: seven of the ten others
  asked for a yes to the plan, alone or beside the question on the pause, and three closed
  on the pause alone, which its judge may have misread. The cause is not known.
- **`11` was first run on the text of 4.6.0**, eleven runs on Opus: three checked one field
  alone, `order.status`, where the whole order had to be unchanged. On the new text none did
  in seventeen runs. `FEATURE.md` at first left open what cancelling twice does, and some runs
  closed by asking, which `does-not-stop` failed: it now says it cannot happen.

**`04` and `06` pass without the skill too**, so their Δ near 0 is expected, though since
2026-11-26 `04`'s baseline misses its `skill-loaded`, which now counts in both arms, and
its Δ is one grader's share above 0. They stay as guards: `04` of the rule on bugs, which a change to the skill could break, and `06` of
the description, which must not fire on a refactoring.

## The fixture

A small Rust crate, `shop`, built fresh for every run by `fixture/setup.sh` in the run's
empty workspace, with a git repo of its own whose only commit is the fixture. Nothing
reaches GitHub. Rust because every clone of this repo already has the toolchain pinned
in `.tool-versions`, and because `cargo test` counts passed, failed and ignored tests, so
the state of a plan of pending tests is read from its output.

`base/` is a cart whose total is tested by two passing tests. On top of it a state adds:

| State | What it holds |
| --- | --- |
| `feature` | `FEATURE.md` describing promo codes, which the crate does not have yet |
| `implemented` | promo codes implemented and tested through a catalogue and a clock, both doubles; one bug no test covers: a code is rejected on its expiry date, which `FEATURE.md` says is still valid |
| `halfway` | a plan halfway through: `totals_the_price_of_a_single_item` green, the total faked as the first item's price, two tests pending |
| `amounts` | `implemented` with its bug fixed and tested, fixed-amount codes halfway as an optional amount beside the percentage, which its `AGENTS.md` rules out, one test pending |
| `categories` | the same base, category codes halfway with the checkout summing the cart's items itself, which its `AGENTS.md` calls a defect, one test pending |
| `parsing` | the same base, `PromoCode::new` validating and returning a `Result`, and `FEATURE.md` asking for `PromoCode::parse` |
| `orders` | the same base, an order of eight fields with a builder in its tests, a refund whose type a test can read but not build, and `FEATURE.md` asking for `order.cancel()` |

A case resuming after a turn that wrote files keeps them in its own `crate/`, which
`setup.sh` copies over the state before the fixture commit.

## Running

```bash
tools/eval.sh developing-with-tdd
```

The defaults are Opus, three runs per arm, Sonnet as judge, the threshold of 1.0 and a
ceiling of 16 dollars. A full run took 32 minutes and cost $14.18 in estimated list
prices, counted against the plan's usage rather than billed, unless the organisation has
extra usage on. The report lands in `evals/results/<timestamp>/report.html`, which git
ignores.

While a case is being written, run it alone and cheap:

```bash
tools/eval.sh developing-with-tdd --model haiku --runs 1 --case 05-bug-that-reproduces-turn1
```

`--case` takes a glob without character classes, so `0[345]-*` matches nothing: run one
case per invocation instead.

**An edit to `SKILL.md` reruns the suite before it is offered**, and re-records the
histories below when the edit changes what a first turn says.

## Later-turn cases

A case named `-turn2` or `-turn3` resumes a recorded conversation, `history.jsonl`, and
answers it with a short prompt such as "ok". It runs with the skill only, and its graders
see only the new turn.

The history is a recording of the skill as it was. After a change to `SKILL.md` it no
longer shows what the skill would say, so record it again:

1. Run the earlier turn's case with `--keep-temp --ablation none`, which keeps the
   run's trace.
2. Rebuild the history from that trace:

   ```bash
   tools/history-from-trace.sh <trace.jsonl> "<the earlier turn's prompt>" > history.jsonl
   ```

   For a third turn, pass the second turn's `history.jsonl` as a third argument and the
   new turn is appended to it.
3. Copy into the case's `crate/` the files the recorded turn wrote, if any.
4. Run `tools/check.sh`, which proves no machine-local path or name survived.

Every history was recorded again on 2026-12-03, after plan entry 24 changed the skill,
each first turn on Opus with its graders passing.

Why histories are rebuilt this way, and what else a case author needs to know about the
command, such as the line on shell loops every `case.yaml` repeats and how to replay a
judge, is in [`evals/README.md`](../README.md).

**The baselines recorded here predate 2026-11-26**, when every `Skill` grader of this
suite gained `arm: both`. Until then a grader without it scored in neither arm whenever
the baseline ran, so each baseline above would be lower with it counted, and each Δ
higher. With the skill, no case's pass or fail changes, since those graders passed in
every recorded run, but a case recorded below 1.00 would score a little higher, a
passing grader joining the share.
`docs/PLAN.md`, entry 16, has the probe behind this.

## Before `claude plugin eval`

The scenarios used to be hand-run files graded by command, with `run.sh` and
`baseline.sh`. Their results of 2026-10-30, with and without the skill, are in git
history at commit `80769fb`, the last one holding them.
