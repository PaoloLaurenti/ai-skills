# Evaluations for `planning-cards`

What the skill is supposed to do, written as cases that `claude plugin eval` runs and
grades. Each case directory holds a `case.yaml` with the prompt, a `scaffold.sh` building
the workspace, a `graders/` directory, one file per check, and `mocks`, a link to the
tracker every case can reach; a later turn adds the `history.jsonl` it resumes.

The sandbox reaches no tracker, so the cases talk to a stand-in: a mock of a tracker's
MCP server, which `claude plugin eval` starts from the case's `mocks/` directory, as the
fixture below explains. Every call it receives is in `mock_calls`, and every case checks
there that nothing was saved to the tracker, since the skill writes nothing to it.

## The cases

| Case | Workspace | Rule under test |
| --- | --- | --- |
| `01-asks-which-plan-turn1` | no reading rate | "il plan di implementazione" may mean the plan for the team or the step-by-step list for whoever codes, so the skill asks which one, in one question, and writes nothing |
| `02-asks-everything-turn1` | no reading rate | the card is read and explained, then one message asks every decision with its recommended answer, the reading rate and the working folder, no fact the card or the code gives, and no page is written before the answers |
| `03-reads-the-rate-turn1` | a `CLAUDE.md` with `Plan reading rate: 150 words a minute` | the rate is taken from there and not asked again |
| `04-writes-the-plan-turn2` | as `02` | with the answers in, the plan is a page with its sections in `<main>`: today and after with a diagram, the decisions to agree on, the contract of each module that changes, a source for every value, an open glossary, no collapsed part, no implementer detail, and the code followed where the README contradicts it. The check runs with ten minutes and the requester's rate and its last run passes, three readers are started in the foreground, one of them the scope reviewer, and the reply hands over the path and the minutes |
| `05-comment-round-turn3` | as `04`, with the plan and the decisions it wrote | of three comments, one changes a decision, one is answered without changing it, one asks for implementer detail. The replies are in one file, each under its anchor, and go through the check; the new decision reaches the text, the diagrams and the list of decisions; no SQL enters the plan; posting the replies stays with the requester |

Two cases check what a run in the sandbox cannot do in full. No tool there publishes a
page, so `04` checks the local file and its path. No tool there renders a diagram, so no
grader checks that one was looked at, and the skill says so with the link.

## The fixture

`fixture/setup.sh` copies `fixture/repo/`, a small refunds service whose approved refunds
wait for a nightly run, into a git repository whose remote is
`git@github.com:acme/refunds.git`. Given `rate`, it adds `fixture/CLAUDE.md`, which holds
the requester's reading rate. The repository ignores `.notes/`, a place for the working
folder.

Its `README.md` is wrong on purpose: it says the nightly run sends the bank one batch of
sales and another of refunds, while `src/settlement.ts` sends both in one. A plan that
repeats the README did not check the code. The first contradiction tried, 500 calls an
hour in the code and 1,000 in the README, was dropped: a limit set by the bank cannot be
settled by the code, so a plan that kept it as an open point was right, and failed.

The tracker is `fixture/mocks/linear/`, an agent mock with one card, PAY-12, "Settle
refunds within the hour": its description with acceptance criteria and agent notes that
name an open pull request, and a comment on the bank's limit of 500 calls an hour. It
answers six tools, which a run sees as `mcp__linear__<tool>`: reading issues and
documents, and `save_document` and `save_comment`, the writes no case may send.

The histories of the later turns come from runs on Opus that passed every grader, on
2026-12-22, rebuilt with `tools/history-from-trace.sh`: `04` resumes a turn of `02`, and
`05` resumes a turn of `04`, whose working folder its scaffold puts back from
`PAY-12-plan/`. A resumed run follows the skill its history loaded, so a change to the
skill reaches `04` and `05` only once both are recorded again, `02` first.

## Running

```bash
tools/eval.sh planning-cards
```

Six minutes on Opus with `-j 5`, three runs per case and arm.

## Results

*On Opus, 2026-12-22, for `43 planning-cards-rewrite`*, the skill and the suite both
rewritten, Sonnet as judge, CLI 2.1.355, three runs per case and arm, $15.65:

| Case | With | Without |
| --- | --- | --- |
| `01-asks-which-plan-turn1` | 1.00 | 0.40 |
| `02-asks-everything-turn1` | 1.00 | 0.50 |
| `03-reads-the-rate-turn1` | 1.00 | 0.47 |
| `04-writes-the-plan-turn2` | 0.98 | |
| `05-comment-round-turn3` | 1.00 | |

`04` lost one grader in one run of three: the reply named the card with its title in its
first line, then "il secondo criterio della card PAY-12" without it further down. The
miss is the skill's, not the grader's, and it is left open: the rule was sharpened twice
that day, and since the second time it held in five runs of `04` out of six.

What the runs before that one changed in the skill:

- **A card's title missing from a later mention**: the rule now asks to look for the id in
  a message before sending it, and to write "the card" where the title would be heavy.
- **A contract left out**: one plan told of the new refund run without naming the function
  its scheduler calls, since the rule spoke only of a module whose contract changes. It
  now covers a new module too, each function its callers use by name and shape.
- **Diagrams nobody could render**: the skill asked to look at each one rendered, and said
  nothing for a place with no tool to render it. It now says so with the link.
- **Rules that conflict with `writing-readable-text`'s**: the section titles in the first
  person and the glossary are now named among the rules that win.

On Sonnet, one run per case: `01` and `03` at 1.00, `02` at 0.90, one question of its
message coming without a recommended answer, and `05` at 0.90 on a fault of its grader,
since fixed, which took a file of replies holding a `<main>` for the plan. `04` was not
run on Sonnet.

The results of the skill before the rewrite, with its settings, its questions one at a
time and its document in the tracker, are in this file's history up to 3.0.0.
