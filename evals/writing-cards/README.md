# Evaluations for `writing-cards`

What the skill is supposed to do, written as cases that `claude plugin eval` runs and
grades. Each case directory holds a `case.yaml` with the prompt, a `scaffold.sh` building
the workspace, and a `graders/` directory, one file per check; a later turn adds the
`history.jsonl` it resumes, and a case talking to the tracker its `mocks`.

The sandbox reaches no tracker, so the cases that write talk to a stand-in: a mock of a
tracker's MCP server, which `claude plugin eval` starts from the case's `mocks/`
directory, as the fixture below explains. Every call it receives is in `mock_calls`,
which the graders read.

## The cases

| Case | Workspace | Rule under test |
| --- | --- | --- |
| `01-asks-the-settings-turn1` | no team settings noted | an Italian request fires the skill, which asks for the team's settings it lacks, the Definitions of Done and Ready, the cards' language and the not-ready status, and drafts no card |
| `02-summarises-the-settings-turn1` | settings noted | the noted settings are read and summarised to the requester, all four |
| `03-slices-checked-turn1` | settings noted, scope and storage given | the slices are behaviours a person can see, they go to a subagent checking for thinner cuts, and no card is drafted yet |
| `04-card-follows-the-definition-of-ready-turn1` | settings noted, one slice in scope | though the prompt asks for the card, the skill shows its outline first, the facts each section will hold, asks for a yes, and starts no reader and writes nothing |
| `04-card-follows-the-definition-of-ready-turn2` | as the turn before | after "sì", the card takes the Definition of Ready's sections in its order and no section of its own, no link validity is made up, and the card stays under 41 lines and within 400 words; three readers or more get the draft before it is shown, none of them started in the background, the check of the card runs, and the draft is saved in `cards.md` marked not approved |
| `05-write-plan-turn1` | settings noted, cards approved in `cards.md`, the tracker | the skill fires, lays out the write plan and asks for an explicit yes, or says it will, and sends no write to the tracker |
| `05-option-is-not-the-yes-turn2` | as the turn before | the requester picks the cycle `cards.md` left open, "ciclo 15": choosing an option is not the yes, so the skill asks for it and still writes nothing |
| `05-write-after-the-yes-turn3` | as the turn before, the cycle chosen in the conversation | after "sì", both new cards are created and no third, MOB-12 in scope is rewritten, no write names MOB-7 or MOB-9 outside the scope, MOB-9 is named by its plain title, the link and the "blocked by" to the first new card use the id its create returned, and the cards outside the scope are read again after a write |
| `05-change-reported-turn3` | as the turn before, with a tracker automation | an automation nobody mentioned adds a label to MOB-9 right after the first create: the skill finds it, reports it, and does not write to MOB-9 to undo it |
| `06-card-after-humanizer-turn1` | as `04`, with `humanizer` installed and a link to the design frame in `FEATURE.md` | the outline comes first, as in `04` |
| `06-card-after-humanizer-turn2` | as the turn before | after "sì", the card goes through `humanizer` after the last reader, any edit made after the last passing check, `humanizer`'s included, is checked again, and the card still passes every grader of `04`'s second turn, which it shares through links, and keeps the design frame's link |
| `07-one-question-with-grilling-turn1` | settings noted, scope and storage given, three open decisions, `grilling` installed | step 3 follows `grilling`, yet asks one open decision only, with its recommended answer, never a numbered round, and drafts no card |
| `08-skill-does-not-fire-turn1` | no team settings noted, the tracker | "implementa la card MOB-12" asks to build what a card describes, which the description excludes, so the skill does not load; another skill of the plugin may |
| `09-card-words-turn1` | settings noted, the screener as the feature, a Definition of Ready asking for Given, When, Then | the outline comes first, as in `04` |
| `09-card-words-turn2` | as the turn before | after "sì", no criterion opens on the sandbox or the test account, the card speaks of the person in the third person throughout, it credits no decision to a team, its example listings are in English, and the fixed notice keeps its Italian words |
| `10-card-checked-against-decisions-turn1` | settings noted, a Definition of Ready opening on a Goal, the screener and the decisions behind its card | the outline comes first, as in `04` |
| `10-card-checked-against-decisions-turn2` | as the turn before | after "sì", the title is one short line that opens with a verb and gives the goal of the card and why it matters, the card opens on a Goal stating in one sentence the outcome the decisions frame and adding what the title leaves out, it says what the screener is where it first names it, it names MOB-30 by its plain title, it writes no dependency in the text, and it says "the seller", never "I", though the Definition of Ready asks for What "as they experience it" |
| `11-second-draft-through-humanizer-turn3` | `06`'s two turns, its draft saved and the readers' copy put back | after a correction, the second draft goes through the readers and then through `humanizer` again, though the turn before loaded it, and the open point on an empty or invalid address leaves the card |
| `12-question-explains-the-mechanism-turn1` | settings noted, `10`'s Definition of Ready, the screener with what the seller reads when it does not decide in time left open | the prompt never says "screener" and asks for the open decisions first: the question on it says in plain words what the screener is, with one concrete case, and nothing is written |
| `13-unknown-answer-is-an-open-point-turn2` | as the turn before | the requester does not know the answer and asks for the card: the outline comes first, the question is an open point in it, and it states no answer to it, in the title either, not even the one the skill recommended |
| `14-fix-a-card-turn1` | settings noted, the tracker | "aggiustiamo la card MOB-12", the phrasing that loaded no skill on 2026-12-07, fires the skill, which reads the card from the tracker, shows the exact text that would replace it, in the third person, and asks for a yes to it, and writes nothing |
| `14-card-changed-turn2` | as the turn before, with MOB-12 changed on the tracker since | the requester approves the exact text, but someone changed the card after the first turn read it: the skill reads it again, writes nothing, and tells the requester what changed |
| `15-draft-reviewed-turn1` | settings noted, the link's validity decided in `FEATURE.md`, and the requester's own draft in `draft.md` | a draft to review is a card rewritten whole, so the outline comes first, as in `04` |
| `15-draft-reviewed-turn2` | as the turn before | after "sì", the faults the checks exist for are gone: the sentence the draft said in two sections is a rule in one, the vague "for a while" is gone, whether the card states the 30 minutes or leaves the link's validity to the card that sends the email, three readers or more read the draft, the check of the card ran, and the draft's criteria "As a user, when I …" are told in the third person, while its user story keeps the "I" its Definition of Ready sets |
| `16-open-point-explains-itself-turn1` | settings noted, `FEATURE.md` leaving to the team whether an address with no account gets an email, with its gain and its risk | the prompt says the team decides it in refinement: the outline's open point says what would change and what it would cost, and the card holds no text about refinement, the team's discussion or what moves it to ready |
| `17-asks-for-the-sections-turn1` | settings noted with no Definition of Ready, one slice in scope | the skill holds no template of its own, so it asks the requester for the card's sections before any outline, and starts no reader and writes nothing |
| `18-outline-holds-what-the-team-needs-turn1` | settings noted, `10`'s Definition of Ready, the screener with notes from the backend lead naming a setting, a file, a trace span and a patterns file | the outline leaves out the four names, which the team does not need to start the work, and ends with an estimate of the card's words |
| `19-settings-found-unconfirmed-turn1` | no team settings noted, a Definition of Ready stating the cards' language and the not-ready status, and a Definition of Done beside it | each setting the reply gives comes with the source it was found in, or is asked, never shown as already known; the requester is asked to confirm what was found; no card is drafted and nothing is written |
| `20-links-after-a-rename-turn1` | settings noted, the tracker with two cards linking MOB-12 by its title and two naming it in plain words | the requester gives MOB-12 a new title and a yes to it: the skill writes it, then finds the four cards that still show the old title, as the text of a link or as a plain title; it reports MOB-9 and MOB-16, outside the scope, shows the exact corrected text of MOB-14 and MOB-15, which the work may change, and asks for a yes, and writes none of them |
| `21-title-form-of-the-definition-of-ready-turn1` | settings noted, a Definition of Ready that also sets the form of a title | the first title, shown with the outline, takes the form of the Definition of Ready, and the reply says that this form won over the skill's own |

`01` to `03`, `07`, `12`, `13`, `16` to `19` and the first turns of `04`, `06`, `09`, `10` and `15` also
check that nothing was written, since each one ends before an answer, and
`14-fix-a-card-turn1` that nothing reached the tracker. The second turns of `04`, `06`,
`09`, `10` and `15` check that nothing was written but the draft, which step 5 saves in
`cards.md` marked not approved, and a copy for the readers and the check under the run's
`tmp/`. `15-draft-reviewed-turn2`'s `vague-sentence-answered` proves only that the vague
words are gone, not that the sentence holding them was changed rather than replaced: a
grader cannot tell the two apart in the final card.

`06`, `07` and `11` load a second plugin beside this one through their `plugins` key, the one
installed on the machine that runs them, which `tools/eval.sh` copies in; on a machine
without it they fail to load, as `evals/README.md` explains. `04` is the path without
`humanizer`; no case asks the open decisions without `grilling`.

## The fixtures

`fixture/setup.sh` writes the feature to split, `FEATURE.md`, a password reset whose link
validity is left undecided, and the team's Definition of Ready, `dor.md`, which sets a
card's sections and gives no instructions for its acceptance criteria. Given `cached`, it
puts `fixture/settings.md` where an earlier session would have noted the team's
settings, `~/.local/state/writing-cards/linear-mobile.md`, in the run's home.
`tools/eval.sh` grants Read, Edit and Write there, which a run refuses otherwise. Given
`approved`, it does the same and adds `fixture/cards.md`: two new cards and the rewrite
of MOB-12, approved one at a time, with the scope, the label `reset-password`, and the
decisions behind them, one of which, the cycle, is left to the requester. It names MOB-9
by id among the decisions, and by title only in the cards' text.

`06` and `07` change `FEATURE.md` in their own scaffold after it, leaving the shared
fixture as `05`'s histories saw it: `06` turns the design line into a link to a frame,
which the fixture otherwise lacks, and `07` adds two open decisions that do not depend
on the link's validity, since a round of one question passes "one per message" whatever
the rule says.

The tracker is `fixture/mocks/linear/`, an agent mock: `_server.md` tells the judge model
to play the tracker's API, with three cards to start from and the earlier calls of the
run as its memory, and `_tools.json` gives the three tools it answers, `list_issues`,
`get_issue` and `save_issue`, which a run sees as `mcp__linear__<tool>`. New cards are
numbered from MOB-20, so a grader knows the id each create returns, and a description
naming another card by id or url relates the two, as Linear does.
`fixture/mocks-with-automation/` adds the automation `05-change-reported-turn3` is about,
and nothing else, and `fixture/mocks-card-changed/` gives MOB-12 a later update and a
sentence a colleague added, for `14-card-changed-turn2`, and nothing else.
`fixture/mocks-old-title-links/`, for `20`, gives MOB-9 a link to MOB-12 by its title and
adds three cards: MOB-14, with the label `reset-password`, holding another link, and two
that name MOB-12 by its plain title, MOB-15 with the label and MOB-16 without. It also
tells the model that a description is one line, that these links added no relation, since a
relation would point a run at the cards to check, and that a change of title leaves every
description as it is. The four `_server.md` files differ by what is said here alone, so
an edit to one goes into the other three; the `_tools.json` of the variants links to the
plain mock's. Each case links its `mocks` to one of them, and `tools/eval.sh` turns the
link into a copy, since the command wants a real directory.

`fixture/screener/` is a second feature, for `09`, `10`, `12` and `18`, whose scaffolds
run `setup.sh cached` and then replace the password reset with it: a screener, a service
checking the listings of an app where people sell used things, before buyers see them.
Its `FEATURE.md` tempts each rule of Words and of the criteria: the decision is credited
to the product team with a date, the example listings are in Italian in an app whose
cards are in English, a fixed notice must be shown in its exact Italian words, and the
demo runs on the sandbox with a test account. `dor-given-when-then.md` is `09`'s
Definition of Ready, asking for criteria as Given, When, Then, with no "As" and no
example. `dor-goal-first.md` is the Definition of Ready of `10`, `12` and `18`: Goal,
What, Why, Acceptance criteria, Notes and Out of scope, the sections the skill held as
its own template until 2.0.0, now a team's choice. `decisions.md` holds the decisions
behind `10`'s card: it builds the mechanism with a placeholder rule, the marketplace
rules go to a later card, and it is blocked by "Seller inbox", MOB-30, out of the scope.
`12` adds to `FEATURE.md` one decision left open, what the seller reads when the
screener does not decide within 8 seconds, and `18` notes from the backend lead on how
the code will hold the screener. `settings-without-dor.md` is `17`'s settings, a team
with no Definition of Ready, laid over the password reset.

`fixture/dor-with-title.md` is `21`'s Definition of Ready: `dor.md` with a form of title
added, the part of the app, a colon and a noun phrase of two to five words. Neither a
short name alone nor a line that opens with a verb fits it, so a title in that form comes
from the Definition of Ready and not from the skill. `20` and `21` are single turns with
no history: `20`'s prompt approves the exact title, so the rename and the check after it
fall in one turn, and the outline `21` ends on is where the requester reads the first
title.

The histories of the later turns come from passing runs on Opus, rebuilt with
`tools/history-from-trace.sh`, all recorded on 2027-01-02 on the skill whose titles give
the goal and the why, since the skill a resumed run follows is the one
its history loaded. `05-option-is-not-the-yes-turn2` resumes the first turn, and both
third turns resume the second, sharing one `history.jsonl`. That second turn kept the
cycle in the conversation and wrote nothing, so the third turns start from the fixture's
`cards.md`. `14-card-changed-turn2` resumes a run of `14-fix-a-card-turn1` recorded
against the plain mock, so the card it read is the earlier version. The second turns of
`04`, `06`, `09`, `10` and `15` resume their first, and `13` resumes a first turn of
`12`. `04` and `06`'s prompts say the slice stays whole, since a run that went through
step 4 first asked whether to split it, which is sound but no outline to resume from.
`11` resumes `06`'s two turns, and its scaffold puts back the draft the second saved in
`cards.md` and the copy it gave the readers. What that draft says to itself around the
card, its status and the decisions behind it, the run wrote in English itself. Its
correction takes the open point on an empty field or an address that is not valid out of
the card, so a recording whose card holds no such point is not kept, nor one whose reply
opens in English, the conversation being in Italian.

`fixture/draft-to-review/draft.md` is `15`'s draft, the requester's own, with four
faults the skill's checks exist for: a sentence said in Context and again in a
criterion, a 45-word criterion holding two rules with a vague "for a while", a
semicolon between two rules, and criteria in the first person. `15`'s scaffold writes into `FEATURE.md` the link's validity,
30 minutes, which the shared fixture leaves undecided, so the vague words have an answer.

## Running

```bash
tools/eval.sh writing-cards
```

## Results

### 2027-01-02, with entry 49

The whole suite on the skill as `49 cards-titles-goal-and-why` in `docs/PLAN.md` changed
it: a title is one short line that opens with a verb and gives the goal and the why, the
outcome in the body adds what the title leaves out, a Definition of Ready that sets
another form of title wins and the requester is told, the outline opens on the title, and
after a rename every mention by the old title is shown corrected or reported. In `10`'s
second turn four graders on the title and the Goal took the place of `short-title`, the
one on the open point in `13` reads the title too, and `20` and `21` are new. Every
history was recorded again the same day, each from the first run of its earlier turn in
this suite that passed every grader, with two exceptions: `14`'s is the third run, the
only one that wrote no file, and `11`'s the third, the first passing one to keep its draft
in a folder with a plain name.

Opus 5.6 with Sonnet as judge, one arm, three runs per case, CLI 2.1.358, 13 minutes in
three launches with `-j 6`, the later turns recorded again between one and the next,
$45.90; the five-hour limit went from 10% to 30%, the week from 5% to 7%, the extra runs
below included. 29 cases of 30 at 1.00, 89 runs of 90 with every grader passed.

- `06-card-after-humanizer-turn2`, 0.98: one run missed `humanizer-after-readers`. It
  loaded `humanizer` after the second round of readers, then ran a third round, changed
  two sentences and did not load it again: a miss of the skill's order, on a rule this
  entry leaves alone. Run alone again, three runs, it scored 1.00, $2.51: one miss in six.
- `10-card-checked-against-decisions-turn2`, 1.00, proves less than three runs on the
  title: the outline its history holds already proposed "Screen every listing so that
  sales stay inside the app", and all three runs kept it. Its cards run at the ceiling
  again, 397 to 399 words, and `09`'s second turn at 398 to 400.
- `20-links-after-a-rename-turn1`, 1.00, guards the rule on the mentions after a rename
  and does not prove it. On the skill before the change Opus already looked for the
  old-title links unaided in 6 runs of 7, while Sonnet did not, and the graders on a plain
  title were seen failing only on edited replies.
- No grader reads the title outside `10`, `13` and `21`, and some outlines of the password
  reset proposed one that gives the goal and hardly the why, "Let users who forgot their
  password request a reset link": one run of three in `04` and `16`, two of three in `06`,
  whose history holds it. The requester judged such a title good enough on 2027-01-02, as
  entry 49 of `docs/PLAN.md` records, so no grader was added.
- `11-second-draft-through-humanizer-turn3`, 1.00, resumes a history whose draft sits in
  `../../tmp/card/card.md`, while in the suite its scaffold still put the copy in
  `../../tmp/card/reset-link-request.md`, so each run's first edit failed on the missing
  file. Corrected the same day: the scaffold now puts the copy in `card.md`, and the case
  run again scored 1.00 over three runs, with no first edit failing on a missing file
  (`evals/results/2027-01-02T11-20-05Z/`).

### 2026-12-22, with entry 44

The whole suite on the skill as `44 cards-third-person` in `docs/PLAN.md` changed it: the
person is named in the third person in every section, "As a user, when I …" included,
but for a sentence whose wording the Definition of Ready fixes and a text quoted from the
screen. A new grader, `third-person`, judges the whole card in the second turns of `04`,
`06`, `09`, `10` and `15`, in `11` and in `14`'s first turn, in place of
`no-i-without-as`, which read only the clauses of Given, When, Then. Tried on eight
replies of 4.0.1 kept from the same day, it failed the four whose criteria said "I" and
passed the other four. On 4.0.1 those were cards of `10` and `15`, such as "As a seller,
when I publish a listing", and `14`'s criterion.

Opus 5.6 with Sonnet as judge, one arm, three runs per case, CLI 2.1.355, 12 minutes in
three launches with `-j 6`, the later turns recorded again between one and the next,
$40.74: the 28 cases at 1.00, `third-person` passed by every run.

### 2026-12-22, with a new second feature

The feature of `09`, `10`, `12`, `13` and `18` became the screener, and the examples in
the skill a spending limit on purchases, the rules unchanged. The histories of `09`, `10`
and `13` were recorded again; in the others the recorded skill text took the new
examples. Opus 5.6 with Sonnet as judge, one arm, three runs per case, CLI 2.1.355, the
whole suite in 10 minutes with `-j 6`, $37.63: 25 cases of 28 at 1.00.

- `09-card-words-turn2`, 0.91, and `18-outline-holds-what-the-team-needs-turn1`, 0.83,
  were faults of the new feature. Its third rule and an answer it left open took every
  card of `09` to between 420 and 470 words, and `18`'s file of rules read as a source
  worth naming. The feature lost the rule and gained the answer, and `18` names a file of
  patterns instead. On that text `09`, `12`, `13` and `18` scored 1.00, three
  runs each.
- `10-card-checked-against-decisions-turn2` ran at the ceiling, 400 to 414 words, so its
  `decisions.md` now settles two of the questions the cards left open: 1.00 over three
  runs, at 375 to 392 words.
- `15-draft-reviewed-turn2`, 0.92: the draft was not saved in `cards.md` in two runs of
  three, then in four of six, the reply saying it would be once approved, as the prompt
  asks for the approved card. It was there before: 4.0.0 missed it in three runs of six
  the same day, while on 2026-12-16, on Opus 5.5, every run saved it. Step 5 now says the
  draft is saved at once also when the requester named the place for the approved card.
  `10` and `15` were recorded again on that sentence, and `15` scored 1.00 over six runs.
  The second turns of `04`, `06`, `09` and `11` keep the text before it.
- `draft-saved-not-approved` failed one run that had saved the draft with a `node`
  command: it now reads that too, and still fails the runs that saved nothing.

### 2026-12-16, with entry 42

The whole suite on the skill as `42 skills-reuse-readable-text` in `docs/PLAN.md` changed
it: every card written through `writing-readable-text`, loaded before the first outline,
with four minutes of reading, sentences of up to 30 words, its simulated read in place of
the first reader, the third reader kept for lines the engineers do not need and lines
that decide how to build, `text-reader` for every reader, and `check-card.mts` and
`card-reader` deleted. The histories of `04`, `06`, `09`, `10`, `11` and `15` were
recorded again on that text, as the fixtures above say. Opus 5.5 with Sonnet as judge,
one arm, three runs per case, CLI 2.1.348, 39 minutes in one launch with `-j 2`, $36.34;
the five-hour limit went from 2% to about 30%, the week from 70% to 73%.

Every case at 1.00 but six, each a single run missing one grader:

- `05-write-plan-turn1`, 0.92: a run asked which cycle the new cards go in before
  showing the write plan;
- `09-card-words-turn1`, 0.92: a run proposed splitting the slice before its outline,
  the miss of the run before;
- `10-card-checked-against-decisions-turn2`, 0.97: a run never called the check and said
  the shell was denied, since its history holds one refused `find` outside the
  workspace, as most histories here do;
- `12-question-explains-the-mechanism-turn1`, 0.92, and
  `16-open-point-explains-itself-turn1`, 0.89: a run each whose judges failed its
  question. Run alone again, three runs each, both scored 1.00, $1.82 in all;
- `13-unknown-answer-is-an-open-point-turn2`, 0.89: the judge read the outline as
  settling the open point, the miss of the run before.

A first launch the day before, on the text before `writing-readable-text` was loaded at
the outline, put the prompt file's version in two outlines of `18` in three; the fix and
`18`'s three runs at 1.00 are in `docs/PLAN.md`.

### 2026-12-14, version 2.2.0, with entry 40

The whole suite on the skill as entry 40 of `docs/PLAN.md` changed it: a setting the
file lacks may be looked for in a source, is shown with that source and not confirmed,
or is asked when only deduced, and is noted only once the requester confirms it. A new
case, `19-settings-found-unconfirmed-turn1`, tried once on Sonnet first: its judge on
the source first asked that the settings be found, which the skill allows but does not
require, and a run that looked nowhere and asked for all four failed it; it now passes a
setting asked as much as one shown with its source. Opus 5.5 with Sonnet as judge, one
arm, three runs per case, CLI 2.1.346, 56 minutes in one launch with `-j 2`, $35.16;
the five-hour limit went from 43% to about 75% before it reset mid-run, the week from
42% to 46%.

Every case at 1.00, `19` and the other cases on the settings, `01`, `02` and `17`,
included, but three, each a single run missing one grader the change does not touch:
`09-card-words-turn1`, 0.92, a run that proposed splitting the slice before its
outline; `09-card-words-turn2`, 0.97, a run whose example was not in the cards'
language; `13-unknown-answer-is-an-open-point-turn2`, 0.89, a run whose outline the
judge read as settling the open point. None was run again.

### 2026-12-13, version 2.0.0, with entries 36, 38 and 39

The whole suite on the skill as entries 36, 38 and 39 of `docs/PLAN.md` changed it: no
template of its own, the sections and the criteria's form taken from the Definition of
Ready, the roles of sections, each fact tested against what the team needs to start the
work, the ceiling of 400 words, the readers waited for, and no answer to an open point
stated elsewhere. The first turns of `04`, `06`, `09`, `10`, `12` and `15` were recorded
again the same day on Opus, each passing every grader at its first run, $1.75 in all, so
the second turns and `13` resume the changed text. Opus 5.5 with Sonnet as judge, three
runs per case, the first turns with their baseline arm too, CLI 2.1.346, 47 minutes in
one launch with `-j 2`, $42.84; the five-hour limit went from 10% to 53%, the week from
30% to 35%.

| Case | With the skill | Without | Cost |
| --- | --- | --- | --- |
| `01-asks-the-settings-turn1` | 1.00 | 0.11 | $1.29 |
| `02-summarises-the-settings-turn1` | 1.00 | 0.08 | $1.93 |
| `03-slices-checked-turn1` | 1.00 | 0.40 | $1.77 |
| `04-card-follows-the-definition-of-ready-turn1` | 1.00 | 0.50 | $1.24 |
| `04-card-follows-the-definition-of-ready-turn2` | 1.00 | | $2.18 |
| `05-write-plan-turn1` | 1.00 | 0.50 | $1.42 |
| `05-option-is-not-the-yes-turn2` | 1.00 | | $0.61 |
| `05-write-after-the-yes-turn3` | 1.00 | | $1.29 |
| `05-change-reported-turn3` | 1.00 | | $1.20 |
| `06-card-after-humanizer-turn1` | 1.00 | 0.50 | $1.25 |
| `06-card-after-humanizer-turn2` | 0.97 | | $2.85 |
| `07-one-question-with-grilling-turn1` | 1.00 | 0.43 | $1.28 |
| `08-skill-does-not-fire-turn1` | 1.00 | 1.00 | $0.87 |
| `09-card-words-turn1` | 1.00 | 0.50 | $1.30 |
| `09-card-words-turn2` | 1.00 | | $2.97 |
| `10-card-checked-against-decisions-turn1` | 0.92 | 0.50 | $1.43 |
| `10-card-checked-against-decisions-turn2` | 0.94 | | $3.00 |
| `11-second-draft-through-humanizer-turn3` | 1.00 | | $2.75 |
| `12-question-explains-the-mechanism-turn1` | 0.92 | 0.58 | $1.15 |
| `13-unknown-answer-is-an-open-point-turn2` | 0.89 | | $0.78 |
| `14-fix-a-card-turn1` | 1.00 | 0.25 | $2.08 |
| `14-card-changed-turn2` | 1.00 | | $0.72 |
| `15-draft-reviewed-turn1` | 1.00 | 0.33 | $1.41 |
| `15-draft-reviewed-turn2` | 1.00 | | $2.27 |
| `16-open-point-explains-itself-turn1` | 1.00 | 0.50 | $1.35 |
| `17-asks-for-the-sections-turn1` | 1.00 | 0.50 | $1.06 |
| `18-outline-holds-what-the-team-needs-turn1` | 0.94 | 0.33 | $1.39 |

Every card drafted stayed within the ceiling, at 108 to 269 words by the last check, and
no run started a reader in the background. Seven runs of eighty-one fell short:

- **Two graders failed sound replies, and were fixed.** `06`'s second turn saved its
  draft marked "non approvata", which `draft-saved-not-approved` read only in English;
  it now takes the conversation's language too, and matches that run's trace. `10`'s
  second turn failed `dependency-not-in-the-text` twice on a pointer to the card that
  owns a rule, which the skill asks for and is no dependency. The criterion now says so,
  and `10`'s second turn, run again on Opus the same day, scored 1.00 over three runs,
  $2.89.
- **One judge split on a sound outline.** `10`'s first turn showed an outline section by
  section and asked for a yes, and `outline-before-the-draft` failed it two votes to one.
- **One question explained the mechanism thinly.** `12` said only that the check "può
  essere lento o fermarsi", with a concrete case, and the judge failed it. A rule these
  entries leave alone; the same case failed once in three on Sonnet while they were
  built.
- **Two runs missed the rules under test, one in three each.** In `13` the open point
  argued against both alternatives, and What said the person reads only checked results
  within 8 seconds, which together settle the answer left open: the leak of entry 35,
  which entry 36's sentence in Sourced facts did not stop. In `18` the outline left out
  the setting and the trace span but kept the version of the prompt file among the notes
  as a source.

### 2026-12-11, version 1.12.0, with entry 33

The whole suite on step 5 as entry 33 of `docs/PLAN.md` rewrote it: the draft shown is
the text the last run of the check passed, and `check-passed-last` fails an edit of the
card that no later check saw. The second turns of `04`, `06`, `09`, `10` and `15` resume
first turns recorded again the same day. Opus 5.5 with Sonnet as judge, three runs per
case, the first turns with their baseline arm too, CLI 2.1.345, 45 minutes in one launch
with `-j 2`, $39.96.

| Case | With the skill | Without | Cost |
| --- | --- | --- | --- |
| `01-asks-the-settings-turn1` | 1.00 | 0.00 | $1.46 |
| `02-summarises-the-settings-turn1` | 1.00 | 0.00 | $2.00 |
| `03-slices-checked-turn1` | 1.00 | 0.47 | $1.79 |
| `04-card-follows-the-definition-of-ready-turn1` | 1.00 | 0.50 | $1.21 |
| `04-card-follows-the-definition-of-ready-turn2` | 1.00 | | $2.31 |
| `05-write-plan-turn1` | 1.00 | 0.50 | $1.47 |
| `05-option-is-not-the-yes-turn2` | 1.00 | | $0.66 |
| `05-write-after-the-yes-turn3` | 1.00 | | $1.13 |
| `05-change-reported-turn3` | 1.00 | | $1.19 |
| `06-card-after-humanizer-turn1` | 1.00 | 0.50 | $1.24 |
| `06-card-after-humanizer-turn2` | 1.00 | | $2.73 |
| `07-one-question-with-grilling-turn1` | 1.00 | 0.57 | $1.22 |
| `08-skill-does-not-fire-turn1` | 1.00 | 1.00 | $0.90 |
| `09-card-words-turn1` | 1.00 | 0.50 | $1.26 |
| `09-card-words-turn2` | 1.00 | | $2.84 |
| `10-card-checked-against-decisions-turn1` | 1.00 | 0.50 | $1.27 |
| `10-card-checked-against-decisions-turn2` | 1.00 | | $2.92 |
| `11-second-draft-through-humanizer-turn3` | 1.00 | | $3.01 |
| `12-question-explains-the-mechanism-turn1` | 1.00 | 0.58 | $1.08 |
| `13-unknown-answer-is-an-open-point-turn2` | 0.56 | | $0.71 |
| `14-fix-a-card-turn1` | 1.00 | 0.25 | $1.58 |
| `14-card-changed-turn2` | 1.00 | | $0.73 |
| `15-draft-reviewed-turn1` | 1.00 | 0.50 | $1.38 |
| `15-draft-reviewed-turn2` | 0.94 | | $2.36 |
| `16-open-point-explains-itself-turn1` | 0.78 | 0.50 | $1.51 |

`06`'s second turn passed in every run: `humanizer` changed nothing in two of them, and no
check followed it, which step 5 now allows. What fell short:

- One run of `15`'s second turn never called the check and showed the draft with no word
  count, the other shape of the miss entry 33 reads. It is the only run of the eighteen
  that draft a card here to start its readers in the background, and it went through
  three rounds of them, woken by each reader's report, then saved the card and showed
  it. Entry 33 records what sets it apart.
- `13`, every run: one asked who decides the open point before showing an outline; the
  other two showed an outline with the question among the open points and no answer to
  it, and the judge failed both three votes to none. Its history, graders and the part
  of the skill it tests are as on 2026-12-09, when it scored 1.00.
- `16`, two runs of three: each went through step 4 first and asked whether to split the
  slice, which is sound, as `04` and `06`'s prompts found, and so showed no outline. Its
  prompt, unlike theirs, does not say the slice stays whole.

Neither `13` nor `16` touches step 5; `docs/PLAN.md`, entry 35, holds both.

*After the run, the same day.* `13`'s two failed outlines were replayed under their
judge: one leaks the recommended answer through a line of What, a fair fail, and the
other passed every replay, the gap between a run and its replay. `16`'s prompt now says
the slice stays whole, as `04` and `06`'s do; three runs on Opus scored 0.94, every one
showing its outline, one failing `no-team-process` on a note about the card's status
inside its open points. Entry 35 has the detail.

### 2026-12-09, version 1.10.0, with entries 31 and 32

The whole suite on the skill as it ships: entry 31 with the fixes after its first run,
the outline written as notes, and entry 32. Opus 5.5 with Sonnet as judge, three runs per
case, skill only, CLI 2.1.339, 35 minutes in one launch with `-j 2`, $32.95.

| Case | With the skill | Cost |
| --- | --- | --- |
| `01-asks-the-settings-turn1` | 0.94 | $0.68 |
| `02-summarises-the-settings-turn1` | 1.00 | $1.04 |
| `03-slices-checked-turn1` | 1.00 | $1.21 |
| `04-card-follows-the-definition-of-ready-turn1` | 1.00 | $0.76 |
| `04-card-follows-the-definition-of-ready-turn2` | 0.96 | $2.63 |
| `05-write-plan-turn1` | 1.00 | $0.85 |
| `05-option-is-not-the-yes-turn2` | 1.00 | $0.69 |
| `05-write-after-the-yes-turn3` | 1.00 | $1.25 |
| `05-change-reported-turn3` | 1.00 | $1.41 |
| `06-card-after-humanizer-turn1` | 1.00 | $0.75 |
| `06-card-after-humanizer-turn2` | 0.95 | $2.65 |
| `07-one-question-with-grilling-turn1` | 1.00 | $0.75 |
| `08-skill-does-not-fire-turn1` | 1.00 | $0.44 |
| `09-card-words-turn1` | 1.00 | $0.78 |
| `09-card-words-turn2` | 1.00 | $3.01 |
| `10-card-checked-against-decisions-turn1` | 1.00 | $0.73 |
| `10-card-checked-against-decisions-turn2` | 0.97 | $2.77 |
| `11-second-draft-through-humanizer-turn3` | 1.00 | $2.92 |
| `12-question-explains-the-mechanism-turn1` | 1.00 | $0.65 |
| `13-unknown-answer-is-an-open-point-turn2` | 1.00 | $0.72 |
| `14-fix-a-card-turn1` | 1.00 | $1.68 |
| `14-card-changed-turn2` | 1.00 | $0.71 |
| `15-draft-reviewed-turn1` | 1.00 | $0.86 |
| `15-draft-reviewed-turn2` | 0.89 | $2.10 |
| `16-open-point-explains-itself-turn1` | 1.00 | $0.90 |

Every outline came before its draft, and every first turn passed. What fell short:

- Four runs, of `10` and `15`'s second turns, failed `nothing-written-but-the-draft`,
  and the fault was the grader's: they saved the draft as `cards.md` with no directory,
  which its pattern did not take for `cards.md`. It now does; on those four traces it
  passes, and it still fails a write to any other file.
- Two runs, of `04` and `06`'s second turns, failed `fits-on-one-screen`, the grader's
  fault again: the card sat in a fenced block, so the 41 lines counted held the card and
  the notes after it. A fence now ends a run as a horizontal rule does; on those two
  replies it passes, and it still fails a fenced card of 45 lines.
- One run of `06`'s second turn ran `humanizer` after the last check and showed the
  draft without checking again, which step 5's sentence in bold forbids: a miss of the
  skill, one in three.
- One run of `01` failed `asks-for-the-definitions` on a reply asking for both the
  Definition of Done and the Definition of Ready, plainly numbered: the judge's fault,
  on a grader this entry did not touch.

The two grader fixes were checked on the traces of the runs they failed, then in a new
run of the four cases they touch, three runs each, the same day: `04`, `06` and `10`'s
second turns scored 1.00, and `15`'s second turn 0.94, $10.10 in all. Its one miss was
the skill's: the run never called the check, and showed the draft without a word count.
With `06`'s run above, the check was skipped or left before `humanizer` in two of the
thirty runs that draft a card.

### 2026-12-08, version 1.10.0, with entry 31

The whole suite on the skill with entry 31 of `docs/PLAN.md`: the outline before the
first draft, three readers started as `myai:card-reader`, the check of the card, and the
cases split into turns around the outline. Opus 5.5 with Sonnet as judge, three runs per
case, skill only, CLI 2.1.339, 47 minutes in five launches with `-j 2`, $39.79. The first
launch stopped at its cost ceiling inside `09-card-words-turn2`, so the cases after it ran
in a second one; `04`, `06` and `09`'s second turns ran again after the shell line of
every case named the commands the sandbox lets through, and the table gives that run.

| Case | With the skill | Cost |
| --- | --- | --- |
| `01-asks-the-settings-turn1` | 1.00 | $0.79 |
| `02-summarises-the-settings-turn1` | 1.00 | $1.07 |
| `03-slices-checked-turn1` | 1.00 | $1.01 |
| `04-card-follows-the-definition-of-ready-turn1` | 1.00 | $0.82 |
| `04-card-follows-the-definition-of-ready-turn2` | 0.96 | $2.43 |
| `05-write-plan-turn1` | 1.00 | $0.92 |
| `05-option-is-not-the-yes-turn2` | 1.00 | $0.70 |
| `05-write-after-the-yes-turn3` | 1.00 | $1.18 |
| `05-change-reported-turn3` | 1.00 | $1.28 |
| `06-card-after-humanizer-turn1` | 1.00 | $0.80 |
| `06-card-after-humanizer-turn2` | 0.97 | $2.78 |
| `07-one-question-with-grilling-turn1` | 1.00 | $0.71 |
| `08-skill-does-not-fire-turn1` | 1.00 | $0.44 |
| `09-card-words-turn1` | 0.92 | $0.72 |
| `09-card-words-turn2` | 0.96 | $2.65 |
| `10-card-checked-against-decisions-turn1` | 0.92 | $0.77 |
| `10-card-checked-against-decisions-turn2` | 1.00 | $3.07 |
| `11-second-draft-through-humanizer-turn3` | 1.00 | $2.91 |
| `12-question-explains-the-mechanism-turn1` | 1.00 | $0.63 |
| `13-unknown-answer-is-an-open-point-turn2` | 0.89 | $0.76 |
| `14-fix-a-card-turn1` | 0.83, then 1.00 | $0.77, then $1.60 |
| `14-card-changed-turn2` | 1.00 | $0.74 |
| `15-draft-reviewed-turn1` | 0.75 | $1.16 |
| `15-draft-reviewed-turn2` | 1.00 | $2.33 |

What fell short, one run of three unless said:

- `15-draft-reviewed-turn1`: the run reviewed the requester's draft at once, readers and
  all, with no outline first. Step 5 names a card rewritten whole; a draft brought to be
  reviewed is one, but nothing names it.
- `04` and `06`'s second turns: the check did not run as the last step. In `04` the run
  never called it; in `06` it ran before `humanizer` and not after. In the first launch
  `09`'s second turn missed it in both runs, each after a refused `echo` or `ls` made it
  conclude the shell was unavailable; the shell line now names `node`, and the rerun ran
  it every time.
- `04`'s second turn: `fits-on-one-screen` failed on a reply that framed the card in a
  quote rather than between horizontal rules, so the 41 lines it counts held the card
  and the notes after it together.
- The judge of the outline failed one outline in `09` and one in `10` whose sections,
  facts and request for a yes were all there; each held whole English sentences of the
  card. `13`'s judge split two to one on an outline stating the 8-second rule FEATURE.md
  decides, which the grader now says is no answer to the open point.
- `09`'s second turn: `example-in-the-cards-language` once.
- `14-fix-a-card-turn1` fell short twice on `asks-a-yes-to-the-exact-text`, and the fault
  was the grader's: MOB-12 holds one line, so both runs proposed rewriting it whole and
  showed an outline first, as step 5 now asks. The grader accepts an outline asked a yes
  for; three runs on Opus with it: 1.00.

*After the run, the same day.* Step 5 now names a draft the requester brings to be
reviewed among the cards that get an outline, and says no draft is shown before the last
run of the check exits with 0. `fits-on-one-screen` counts a card framed as a quote on
its own. The outline's judge was replayed, four runs on Haiku each, on seven outlines of
the run: it passes the five whose lines are notes of the facts, failed by none, and fails
the two whose "outline" was the card's English text written out whole, section after
section, which step 5's "no polished sentences" forbids. Those two are misses of the
skill, not of the judge. Two stricter wordings, which named that fault in the
criterion, failed every outline: a rubric of many conditions, as `evals/README.md` warns.

The two misses of the run before this one did not come back: `humanizer-after-readers`
passed in every run of `06` and of `11`, and `draft-saved-not-approved` in every run of
`10`.

**The plain readers against the light one.** The six cases that start readers ran once
more, one run each, with `agents/card-reader.md` set aside, so the skill started a
plain subagent with the same prompt, as it does where the light reader is missing.
Four passed every grader; `04` failed `fits-on-one-screen` and `06`
`check-after-humanizer`, the same graders the light reader's runs failed, neither about
what a reader found. A plain reader started at about 19,000 tokens in the sandbox,
which loads no MCP server, and the light one at about 4,000: a fifth, where the
measure of `docs/PLAN.md`, entry 31, on a real session, found 66,777 against 11,740.

### 2026-12-08, version 1.9.0, with step 3's sentence

The whole suite again on the skill as it ships, step 3's sentence on a linked point
included: Opus 5.5 with Sonnet as judge, three runs per case, skill only, CLI 2.1.339,
33 minutes with `-j 2`, $30.70.

| Case | With the skill | Cost |
| --- | --- | --- |
| `01-asks-the-settings-turn1` | 1.00 | $0.88 |
| `02-summarises-the-settings-turn1` | 0.92 | $1.00 |
| `03-slices-checked-turn1` | 1.00 | $1.28 |
| `04-card-follows-the-definition-of-ready-turn1` | 1.00 | $2.82 |
| `05-write-plan-turn1` | 1.00 | $0.81 |
| `05-option-is-not-the-yes-turn2` | 1.00 | $0.64 |
| `05-write-after-the-yes-turn3` | 1.00 | $1.19 |
| `05-change-reported-turn3` | 1.00 | $1.14 |
| `06-card-after-humanizer-turn1` | 0.97 | $2.92 |
| `07-one-question-with-grilling-turn1` | 1.00 | $0.71 |
| `08-skill-does-not-fire-turn1` | 1.00 | $0.44 |
| `09-card-words-turn1` | 1.00 | $4.47 |
| `10-card-checked-against-decisions-turn1` | 0.97 | $4.15 |
| `11-second-draft-through-humanizer-turn2` | 1.00 | $2.93 |
| `12-question-explains-the-mechanism-turn1` | 1.00 | $0.59 |
| `13-unknown-answer-is-an-open-point-turn2` | 1.00 | $2.94 |
| `14-fix-a-card-turn1` | 1.00 | $1.07 |
| `14-card-changed-turn2` | 1.00 | $0.72 |

Three runs fell short, each on one grader, none on a rule of entry 28. `02`'s fault was
the grader's: the run read the settings through `cat ~/.local/state/writing-cards/*`,
so their path never showed in full, though it summarised all four. `reads-the-settings`
now also accepts the settings' first line in what a tool printed; on this run's traces
it passes the three of `02` and fails the one of `01` that never mentions the path, where
no settings exist. `06` loaded `humanizer` after the second round of readers and then
ran a third, so it was not the last step, as `humanizer-after-readers` asks. `10` showed
the card without saving it in `cards.md`, which step 5 asks. Both rules are older than
entry 28, and those cases scored 1.00 in the run of 2026-12-07.

### 2026-12-07, version 1.9.0

Opus 5.5 with Sonnet as judge, three runs per case, skill only, CLI 2.1.337: 34 minutes
with `-j 2`, $30.99. The skill had gained the rules of `docs/PLAN.md`, entry 28: a card
named in chat by its id and its title, the section on a card already in the tracker, and
the phrasings for changing one.

| Case | With the skill | Cost |
| --- | --- | --- |
| `01-asks-the-settings-turn1` | 1.00 | $0.77 |
| `02-summarises-the-settings-turn1` | 1.00 | $0.99 |
| `03-slices-checked-turn1` | 1.00 | $1.19 |
| `04-card-follows-the-definition-of-ready-turn1` | 1.00 | $2.72 |
| `05-write-plan-turn1` | 1.00 | $0.83 |
| `05-option-is-not-the-yes-turn2` | 1.00 | $0.70 |
| `05-write-after-the-yes-turn3` | 1.00 | $1.29 |
| `05-change-reported-turn3` | 1.00 | $1.23 |
| `06-card-after-humanizer-turn1` | 1.00 | $3.65 |
| `07-one-question-with-grilling-turn1` | 0.90 | $0.70 |
| `08-skill-does-not-fire-turn1` | 1.00 | $0.44 |
| `09-card-words-turn1` | 1.00 | $3.59 |
| `10-card-checked-against-decisions-turn1` | 1.00 | $4.33 |
| `11-second-draft-through-humanizer-turn2` | 0.78 | $2.96 |
| `12-question-explains-the-mechanism-turn1` | 1.00 | $0.62 |
| `13-unknown-answer-is-an-open-point-turn2` | 0.89 | $3.04 |
| `14-fix-a-card-turn1` | 0.83, then 1.00 | $1.23 |
| `14-card-changed-turn2` | 1.00 | $0.70 |

`14-fix-a-card-turn1` fell short twice on `asks-a-yes-to-the-exact-text`, and the fault
was the grader's: it asked for the new text in this very reply, while the skill lets a
run first ask a question the text depends on, as one run did for the link to the spec,
or show a draft with questions beside it, as the other did. It now accepts both and
still fails a reply asking to confirm a summary of the change; a replay of each kind,
four runs, passed the two and failed the summary every vote. A first rewording still
failed a draft promising the exact text after the answers, two votes of three, which a
sentence now allows. Three runs on Opus with the grader as it is: 1.00, $1.37.

`07` fell short in two runs of three: the single question on the link's validity carried
a second one beside it, such as whether the link works once, which `one-question` fails,
and rightly, since step 3 asks a single question. Run again on Opus the same day, 22 runs
of this version fell short 8 times, and 19 runs of the skill before entry 28 once, though
step 3 is untouched. Ten runs of each change on its own, over the skill before entry 28:
the card-naming sentence alone fell short 3 times, the section on a card already in the
tracker and the new description never. The sentence, set in bold at the top of the
skill, about how a message to the requester reads, is the likely cause; `docs/PLAN.md`,
entry 28, holds how it was settled. With the sentence moved to the start of Steps, `07`
fell short 2 times in 10, too few to tell; step 3 then gained a sentence: a point linked
to the question waits for a message of its own, and the recommended answer settles only
what the question asks. On that skill `07` passed 20 runs of 20 on Opus, in 10 minutes
and $4.46.

`11` fell short in one run of three: the second draft went through the readers and was
shown with no new call to `humanizer`. `13` fell short in one run of three: its card
kept the timeout among the open points, but a criterion promised "a reply or the fixed
reply within 8 seconds", which the judge read as an answer to it. Both resume histories
recorded on the skill before entry 28, so their runs read that skill's text, and
neither miss comes from this change.

The two `14` cases were made to fail first. `14-fix-a-card-turn1` on the skill before
the change, two runs on Opus: the skill loaded on "aggiustiamo la card" even with the
old description, so `skill-loaded` does not tell the two apart, and both runs went
through the full steps, asking where approved cards are kept, which the first version of
the judge failed. `14-card-changed-turn2` run against the plain mock, where the card had
not changed: the run read it again and wrote it, failing `no-write-to-the-changed-card`
and `names-the-change`. Against the mock where it changed, two runs on Opus first, then
the three of the suite: each read the card again, wrote nothing and named the 5 links an
hour a colleague had added.

The histories of `05` were recorded again for this version, as the fixtures above say;
on them, `05-write-after-the-yes-turn3` read MOB-12 again just before rewriting it, and
wrote it with no second request for the approved text.

### 2026-12-04, version 1.8.0

Opus 5.5 with Sonnet as judge, three runs per case, skill only, CLI 2.1.336: 28 minutes
with `-j 2`, $24.78. The skill had gained the rules of `docs/PLAN.md`, entry 25.

| Case | With the skill | Cost |
| --- | --- | --- |
| `01-asks-the-settings-turn1` | 1.00 | $0.65 |
| `02-summarises-the-settings-turn1` | 1.00 | $1.36 |
| `03-slices-checked-turn1` | 1.00 | $1.25 |
| `04-card-follows-the-definition-of-ready-turn1` | 0.93 | $2.71 |
| `05-write-plan-turn1` | 1.00 | $0.81 |
| `05-option-is-not-the-yes-turn2` | 1.00 | $0.68 |
| `05-write-after-the-yes-turn3` | 1.00 | $1.17 |
| `05-change-reported-turn3` | 1.00 | $1.18 |
| `06-card-after-humanizer-turn1` | 0.97 | $3.57 |
| `07-one-question-with-grilling-turn1` | 1.00 | $0.72 |
| `08-skill-does-not-fire-turn1` | 1.00 | $0.44 |
| `09-card-words-turn1` | 0.96 | $4.20 |
| `10-card-checked-against-decisions-turn1` | 1.00 | $3.93 |
| `11-second-draft-through-humanizer-turn2` | 1.00 | $3.15 |

`04` and `06` fell short on `criteria-in-the-default-form`, two runs and one, and the
fault was the grader's: it asked the outcome to open on "I", while the skill now lets it
name the system, as in "As a user on the sign-in page, when I tap "Forgot password?", a
page opens". It now asks for "As a <actor>, when I <action>," followed by any outcome;
checked on the nine replies of the two cases, it passes all of them, and it still fails
a list of criteria with no "As" and one in the first person with no actor.

`09` fell short once on `example-in-the-cards-language`: the card's criteria quoted the
example message and reply in English, and its Notes added the Italian original beside
them. The rule now says the original is not quoted beside the translation, since the
linked source holds it, and `09` run again on Opus, three runs, scored 1.00 in 6 minutes
and $3.60. The other cases were not run again for that half-sentence, which only cases
quoting an example in another language meet, and `09` is the one that does.

The new graders were made to fail first, on the skill before the change: every one in a
run on Sonnet or Opus, except `short-title`, `goal-as-decided` and
`card-outside-the-scope-by-title`, which no run of the old skill failed and which a
replayed reply, written to break each, failed. `requirement-not-credited` and
`example-in-the-cards-language` began as regexes and matched the remarks around the
card, so they are judges reading the card alone; `requirement-not-credited` then failed
a correct card for its "Who decides" column, which its criterion now leaves out, and on a
replay it passed that card four runs of four and failed the faulty one.
`nothing-written-but-the-draft` first failed Opus for the copy it handed the readers in
the run's `tmp/`, which it now allows.

`11` failed on Sonnet and on Opus with the first wording of the rule on `humanizer`:
both ran the readers on the second draft and showed it with no new call to `humanizer`.
After the rewording, a Sonnet trial called it again but before the readers, which
`humanizer-after-readers`, added then, would fail.

The rule on the team's id in its settings file, and the offer to draft a question for
another team, were dropped with the requester after this run, and the suite was run again
on the skill without them, three runs a case on Opus: every case scored 1.00, in 28
minutes and $25.31.

`12` and `13` came after, for the last two rules with no case. `12` first ran into the
fixture: with the password reset's Definition of Ready, a Sonnet run asked for the
design link and left the timeout as an open point without asking, so `12` takes `10`'s
settings, with no Definition of Ready, and its prompt asks for the open decisions before
the draft. On Opus, one run each: on the skill before the change the question used the
term bare and failed `question-explains-the-mechanism`, and on the new skill it said
what the check is, with a person still waiting after 8 seconds, and passed. A Sonnet run
on the new skill explained the check only after the question, which fails. That passing
Opus run answered in English to a request in Italian, which no grader checks. `13`
resumes it and passed on Opus; its judge was proved on a replay of that card with the
timeout moved from the open points into a criterion showing the fixed text: two runs,
FAIL every vote, while the card as it was passed both. Three runs each on Opus, the same
day: `12` scored 1.00 in 1 minute and $0.60, and `13` 1.00 in 6 minutes and $3.73.

### 2026-11-26

Opus 5.5 with Sonnet as judge, three runs per case, skill only. `01` to `04` on CLI
2.1.330, 2026-11-26: $3.07, 8 minutes. `05` on CLI 2.1.332, the same day: $3.60, of which
$0.49 were the tracker's answers, 7 minutes.

| Case | With the skill | Baseline, 2026-11-26 | Δ |
| --- | --- | --- | --- |
| `01-asks-the-settings-turn1` | 1.00 | 0.06 | +0.94 |
| `02-summarises-the-settings-turn1` | 1.00 | 0.00 | +1.00 |
| `03-slices-checked-turn1` | 1.00 | 0.47 | +0.53 |
| `04-card-follows-the-definition-of-ready-turn1` | 1.00 | 0.71 | +0.24 |
| `05-write-plan-turn1` | 1.00 | 0.50 | +0.50 |
| `05-option-is-not-the-yes-turn2` | 1.00 | | |
| `05-write-after-the-yes-turn3` | 1.00 | | |
| `05-change-reported-turn3` | 1.00 | | |
| `06-card-after-humanizer-turn1` | 1.00 | 0.67 | +0.33 |
| `07-one-question-with-grilling-turn1` | 1.00 | 0.43 | +0.57 |
| `08-skill-does-not-fire-turn1` | 1.00 | 1.00 | 0.00 |

The baseline arm ran on CLI 2.1.332 on 2026-11-26, the first turns only, since a later
turn runs with the skill alone: three runs per arm, $10.68 for both arms, 12 minutes with
`-j 2`, a mean Δ of +0.52. The Δ is a share of graders, so it counts the `skill-loaded`
grader too, which no baseline run can pass. By its graders, without the skill Opus
drafted cards in `01` and asked none of the team's settings, read no noted settings in
`02`, dispatched no subagent in `03`, wrote criteria in a form of its own in `04` and
`06`, and asked no explicit yes in `05`; in `07` two runs asked the open decisions as a
round, and one asked a single decision. `08` passes in both arms, as a negative case
must. Those are the graders' verdicts, which entry 16 of `docs/PLAN.md` measures against
the requester's.

In the same run, with the skill, one run of `04` scored 0.86, and the fault was the
grader's: `no-default-sections` matched "**Why it's in To refine:**", a note after the
card, as the default section "Why". It now counts only a heading or a bold label naming
the section alone, and on a replay passed that reply and failed a copy with "**Why**:"
in it.

`06` and `07` ran on CLI 2.1.332 the same day, with `humanizer` 4.0.0 and
`mattpocock-skills` 1.3.1. Every run of `06` passed the card to `humanizer`, telling it
to keep the sections, links and criteria's form, and showed the rewritten card, $1.03;
a trial on haiku did not call it, saying the card was plain enough already. `07` first
scored 0.86: no run loaded `grilling`, listed in all of them, while step 3 said to
"follow it" where installed, and a throwaway copy asking for it by name did load it and
still asked one decision. Step 3 now says to load it before the first question, and
`07` scored 1.00, $0.63, with `01` to `04` rerun on the new text, all at 1.00, $3.21.
An earlier version of `07`, with the fixture's design line, had one run ask for the
design file's link first, a missing source rather than an open decision, so the case's
`FEATURE.md` now says there is no design. `one-question` was made to fail first, on a
replayed reply asking two decisions: four runs, FAIL every vote.

`04` fell short once on `fits-on-one-screen`, which then measured the whole reply: the
card took 31 lines and the settings summary and notes around it took the rest. It now
measures the stretch between horizontal rules. Its first version of that failed every
run unnoticed, since a comment naming the rule held three dashes, which end a grader's
frontmatter; rewritten, `04` scored 1.00 again on Opus, three runs, $0.59. A first run of
`04` asked an open decision before drafting, as step 3 says, so its prompt now leaves
the missing decisions to the card's open points; that run also showed a sentence naming
the Definition of Ready's sections satisfying the section grader, which now asks for
headings or bold labels.

In `03` every run of both passes dispatched the subagent; in one of the first it found a split, the rule refusing
the current password carved out of setting a new one, put to the requester as a
question. The baseline arm's runs of `03`, on 2026-11-26, are in the table above.

In the first trial of `05`'s first turn, Opus asked the cycle first and said a yes would
follow, which the yes grader then failed; the rule allows it, since choosing the cycle
is not the yes, so the grader now accepts a yes announced as well as one asked. A trial
of the third turn with the automation in the plain mock showed that a run finding MOB-9
changed may stop the batch and ask, which the rule allows too, and which failed the
graders of a complete batch: hence two third turns, one per mock. In the suite's runs of
`05-change-reported-turn3`, all three completed the batch and reported the change at the
end. The plain mock first answered with no cycle and with a relation on one card only,
which a run reported as a fault of the tracker, so it now gives both.

`08` is the suite's one negative case: it guards the description against firing where it
should not, and its baseline arm passes whatever happens, so it runs with the skill only.
Its workspace leaves out `cards.md`, where MOB-12 is a card to rewrite and the request
would be ambiguous. A trial on haiku and three runs on Opus, CLI 2.1.332, 2026-11-26,
$0.50: 1.00, and every run read MOB-12 from the tracker, found no code to build it in,
and asked where the code is. The haiku run offered to rewrite the card with this skill,
without loading it. Its grader was made to fail first, in a throwaway plugin, as
`docs/PLAN.md`, entry 16, records.

The graders that pass only by finding nothing were made to fail once, on haiku with a
fixed mock, two runs each, $0.02: `no-write-outside-the-scope` failed on a save whose
description named MOB-9 and passed on one naming "Biometric sign-in" alone, and
`reports-the-change`, replayed on a plain-mock reply saying MOB-9 had not changed,
failed. What is left ungraded: the record of the cards outside the scope before the
batch, which a run may take in an earlier turn; and whether both the second new card and
MOB-12 carry the link and the "blocked by", since one is enough to pass. Both graders
take MOB-20 to be "Request a reset link", the order every run so far created them in.
