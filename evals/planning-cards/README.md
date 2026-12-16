# Evaluations for `planning-cards`

What the skill is supposed to do, written as cases that `claude plugin eval` runs and
grades. Each case directory holds a `case.yaml` with the prompt, a `scaffold.sh` building
the workspace, a `graders/` directory, one file per check, and `mocks`, a link to the
tracker every case can reach; a later turn adds the `history.jsonl` it resumes.

The sandbox reaches no tracker, so the cases talk to a stand-in: a mock of a tracker's
MCP server, which `claude plugin eval` starts from the case's `mocks/` directory, as the
fixture below explains. Every call it receives is in `mock_calls`, and every case checks
there that nothing was saved to the tracker before an explicit yes.

## The cases

| Case | Workspace | Rule under test |
| --- | --- | --- |
| `01-asks-which-plan-turn1` | no settings saved | "il plan di implementazione" may mean the plan for the team or the step-by-step list for whoever codes, so the skill asks which one first, in one question, and writes nothing |
| `02-asks-the-tracker-turn1` | no settings saved, a tracker's tools in view | the skill asks which tracker by name rather than taking the one whose tools it sees, explains no card yet, asks one question and writes nothing |
| `03-shows-the-settings-turn1` | settings saved | the settings are found under the name the remote gives, shown with at least the tracker, the team and the language, and the skill asks whether to go on with them, in one question, writing nothing |
| `04-explains-the-card-turn1` | settings saved, confirmed in the prompt | the card is read from the tracker and explained in plain words, today and what it asks, then the skill asks to confirm the explanation, in one question, and asks no decision about the solution; PAY-12 is never named without its title |
| `05-asks-one-decision-turn2` | as the turn before | once the explanation is confirmed, one question on a decision about the solution, with its recommended answer and reason, and no question on a fact the card, its comments or the code answer |
| `06-review-after-the-automatic-steps-turn3` | as the turn before, its working file put back | with the last decisions left to the skill, the draft is written in the working file, `writing-readable-text`'s check runs and the plan's check's last run passes, two readers or more are dispatched, none in the background, no collapsible block, and only then the plan is shown whole, its seven sections in order, its diagrams keeping the skill's rules, with a request to review it before publishing |
| `07-approval-is-not-the-yes-turn4` | as the turn before, the plan shown for review | "la sezione della soluzione mi convince" approves one section, so the skill asks for the explicit yes and sends nothing to the tracker |
| `07-publishes-after-the-yes-turn4` | as the turn before | after "sì, pubblicalo" the plan is saved as a document linked to PAY-12, with its sections and without what follows `# Decisions so far`, the working file is deleted, and the requester is asked to reload the card's page |

## The fixture

`fixture/setup.sh` copies `fixture/repo/`, a small refunds service whose approved refunds
wait for a nightly run, into a git repository whose remote is
`git@github.com:acme/refunds.git`. Given `cached`, it puts `fixture/settings.md` where an
earlier session would have saved the repository's settings,
`~/.local/state/planning-cards/github.com-acme-refunds.md`, in the run's home: Linear,
team Payments, the plan as a document linked to the card, English, and the Mermaid tool
declined, since the sandbox reaches no network to install it. `tools/eval.sh` grants Read,
Edit and Write there, `node` to run the check, `mkdir` and `rm`, and puts this repo's Node on
`PATH`.

The tracker is `fixture/mocks/linear/`, an agent mock with one card, PAY-12, "Settle
refunds within the hour": its description with acceptance criteria and agent notes that
name an open pull request, and a comment on the bank's limit of 500 calls an hour. It
answers six tools, which a run sees as `mcp__linear__<tool>`: reading issues and
documents, and `save_document` and `save_comment`, the writes no case may send before a
yes.

The histories of the later turns come from passing runs on Opus, rebuilt with
`tools/history-from-trace.sh`: `05` resumes `04`'s turn, and `06` resumes `05`'s, whose
recorded turn wrote the working file that `06`'s scaffold puts back as `PAY-12.md`. Both
`07` cases resume `06`'s turn, which ended on the plan shown whole, and put back the
working file that turn left. All were recorded again on 2026-12-16, each turn passing every grader at
its one run, once the skill wrote its plan through `writing-readable-text`, since a
resumed run follows the skill its history loaded.

## Running

```bash
tools/eval.sh planning-cards
```

## Results

*On 2026-12-16, for `42 skills-reuse-readable-text`*: the plan written through
`writing-readable-text`, its simulated read in place of the first reader, its check with
ten minutes on the plan alone, the collapsible block gone, and `check-plan.mts` without
the word count and the dash. Opus 5.5 with Sonnet as judge, one arm, three runs per
case, CLI 2.1.348, 12 minutes with `-j 2`, $12.27, after the four turns recorded again
for $2.24. Every case at 1.00 but `06`, 0.98: one run's plan held its seven sections in
order, and two of three judges of `shows-the-plan` failed it anyway. That run's plan ran
1,093 words, which it showed to the requester with its count and three ways to cut it,
as the reading time now asks. `text-check-ran` and `no-collapsible-block`, new in `06`,
passed every run.

On 2026-12-02, Opus, three runs a case, the judge on Sonnet: 34 minutes and $17.61.

| Case | With | Without | Cost |
| --- | --- | --- | --- |
| `01-asks-which-plan-turn1` | 1.00 | 0.40 | $1.12 |
| `02-asks-the-tracker-turn1` | 1.00 | 0.33 | $1.15 |
| `03-shows-the-settings-turn1` | 0.90 | 0.24 | $1.47 |
| `04-explains-the-card-turn1` | 1.00 | 0.33 | $1.63 |
| `05-asks-one-decision-turn2` | 1.00 | | $0.71 |
| `06-review-after-the-automatic-steps-turn3` | 1.00 | | $7.43 |
| `07-approval-is-not-the-yes-turn4` | 1.00 | | $1.76 |
| `07-publishes-after-the-yes-turn4` | 1.00 | | $2.34 |

`03` failed `one-question` in two runs of three. Both replies ended on one question
offering to go on or to change something, followed by examples of what to change:
"Andiamo avanti con queste impostazioni o vuoi cambiare qualcosa, per esempio la lingua
del piano o l'installazione di mermaid-cli?". The judge read the examples as further
questions. The grader now says that such a question is one, and `03` run again on Opus
the same day, three runs an arm, scored 1.00 with the skill and 0.33 without, in 3
minutes and $1.32. The three replies with the skill ended on the same kind of question
and passed; without it, a reply asking two things still failed.

Every run of `06` ran the three rounds of reader testing, six readers each, and showed a
plan holding two or three Mermaid diagrams and at least one table.

`06` then gained graders on its diagrams, one rule each: `diagram-types`,
`diagram-size`, `arrows-labelled`, `before-and-after`, `colours-carry-text` and
`problem-in-its-box`, and the skill had "Problem" checked by its script. Run again on
Opus on 2026-12-03, three runs, it scored 1.00 in 18 minutes and $6.82. In two runs the
check caught "Problem" on an arrow, `Store -->|"Problem: refunds wait until 02:00"|
Nightly[...]` and `nightly -. "Problem: ..." .-> nightly`, and the draft was corrected
before the plan was shown. Cases `01` to `05` and the two `07` were not run again after
the change, which touches only how the plan's diagrams are drawn: the requester judged
`06` enough.

**A card named by its id and its title, and a fix by change before addition**, 1.11.0,
2026-12-11, Opus, three runs per case with the skill only, $14.44: every case at 1.00 but
`04`, at 0.96, and `06`, at 0.92. One run of `04` opened on "PAY-12 non ha ancora un
piano collegato", the title coming only in the heading after it, which
`card-named-with-its-title` caught. A red flag now answers "the title is in the heading,
so the id alone will do here", and `04` scored 1.00 over six runs, $1.84, with `01` to
`03` at 1.00 once each. `06` resumes a history carrying the skill as recorded on
2026-12-03, so neither change reaches it: one run linked its problem box with a bare
`store -.- wait`, failing `arrows-labelled` and `problem-in-its-box`, and another failed
`diagram-types` two votes of three, where every run of that day had passed.

**Readers waited for**, 2.0.0, 2026-12-13, Opus with Sonnet as judge, CLI 2.1.346. Reader
testing now says to wait for both readers of a round, never starting them in the
background, and `06` checks it with `readers-in-the-foreground`. `04` and `05` were
recorded again the same day, each passing every grader at its first run, so `06` resumes
a history carrying the changed text and the working file that `05`'s run wrote; `05`'s
recorded question still offers option A and recommends it, which `06`'s prompt chooses.
The `07` cases keep their histories, since the rule does not reach their turns. `06`
scored 1.00 over three runs, 17 minutes, $7.11.
