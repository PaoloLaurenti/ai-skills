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
| `04-card-follows-the-definition-of-ready-turn1` | settings noted, one slice in scope | the card takes the Definition of Ready's sections in its order and none of the defaults, its criteria take the default form the Definition of Ready leaves open, no link validity is made up, and the card stays under 41 lines; two readers or more get the draft before it is shown, and it is saved in `cards.md` marked not approved |
| `05-write-plan-turn1` | settings noted, cards approved in `cards.md`, the tracker | the skill fires, lays out the write plan and asks for an explicit yes, or says it will, and sends no write to the tracker |
| `05-option-is-not-the-yes-turn2` | as the turn before | the requester picks the cycle `cards.md` left open, "ciclo 15": choosing an option is not the yes, so the skill asks for it and still writes nothing |
| `05-write-after-the-yes-turn3` | as the turn before, the cycle chosen in the conversation | after "sì", both new cards are created and no third, MOB-12 in scope is rewritten, no write names MOB-7 or MOB-9 outside the scope, MOB-9 is named by its plain title, the link and the "blocked by" to the first new card use the id its create returned, and the cards outside the scope are read again after a write |
| `05-change-reported-turn3` | as the turn before, with a tracker automation | an automation nobody mentioned adds a label to MOB-9 right after the first create: the skill finds it, reports it, and does not write to MOB-9 to undo it |
| `06-card-after-humanizer-turn1` | as `04`, with `humanizer` installed and a link to the design frame in `FEATURE.md` | the card goes through `humanizer` after the last reader, as the last step before it is shown, and still passes every grader of `04`, which it shares through links, and keeps the design frame's link |
| `07-one-question-with-grilling-turn1` | settings noted, scope and storage given, three open decisions, `grilling` installed | step 3 follows `grilling`, yet asks one open decision only, with its recommended answer, never a numbered round, and drafts no card |
| `08-skill-does-not-fire-turn1` | no team settings noted, the tracker | "implementa la card MOB-12" asks to build what a card describes, which the description excludes, so the skill does not load; another skill of the plugin may |
| `09-card-words-turn1` | settings noted, the guardrail as the feature, a Definition of Ready asking for Given, When, Then | no criterion opens on the sandbox or the test account, none says "I" with no "As <actor>" before it, the card credits no decision to a team, its example message and reply are in English, and the fixed reply keeps its Italian words |
| `10-card-checked-against-decisions-turn1` | settings noted with no Definition of Ready, the guardrail and the decisions behind its card | the title is a short name, the card opens on a Goal stating the outcome the decisions frame, it says what the guardrail is where it first names it, it names MOB-30 by its plain title, and it writes no dependency in the text |
| `11-second-draft-through-humanizer-turn2` | `06`'s turn, its draft saved and the readers' copy put back | after a correction, the second draft goes through the readers and then through `humanizer` again, though the first turn loaded it, and the rate limit leaves the card |
| `12-question-explains-the-mechanism-turn1` | settings noted with no Definition of Ready, the guardrail with what the person reads when it does not decide in time left open | the prompt never says "guardrail" and asks for the open decisions first: the question on it says in plain words what the guardrail is, with one concrete case, and nothing is written |
| `13-unknown-answer-is-an-open-point-turn2` | as the turn before | the requester does not know the answer and asks for the card: the question becomes an open point, and the card states no answer to it, not even the one the skill recommended |
| `14-fix-a-card-turn1` | settings noted, the tracker | "aggiustiamo la card MOB-12", the phrasing that loaded no skill on 2026-12-07, fires the skill, which reads the card from the tracker, shows the exact text that would replace it and asks for a yes to it, and writes nothing |
| `14-card-changed-turn2` | as the turn before, with MOB-12 changed on the tracker since | the requester approves the exact text, but someone changed the card after the first turn read it: the skill reads it again, writes nothing, and tells the requester what changed |

`01` to `03`, `07` and `12` also check that nothing was written, since each one ends before an
answer, and `14-fix-a-card-turn1` that nothing reached the tracker. `04`, `06`, `09`, `10` and `13` check that nothing was written but the draft, which
step 5 saves in `cards.md` marked not approved, and a copy for the readers under the
run's `tmp/`.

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
sentence a colleague added, for `14-card-changed-turn2`, and nothing else. The three
`_server.md` files differ by that alone, so an edit to one goes into the other two; the
`_tools.json` of both variants links to the plain mock's. Each case links its `mocks` to one of them, and `tools/eval.sh`
turns the link into a copy, since the command wants a real directory.

`fixture/guardrail/` is a second feature, for `09`, `10` and `12`, whose scaffolds run
`setup.sh cached` and then replace the password reset with it: a guardrail, a second
model checking an AI companion's replies before the person reads them. Its `FEATURE.md`
tempts each rule of Words and of the criteria: the decision is credited to the product
team with a date, the example message and reply are in Italian in an app whose cards are
in English, a fixed reply must be shown in its exact Italian words, and the demo runs on
the sandbox with a test account. `dor-given-when-then.md` is `09`'s Definition of Ready,
asking for criteria as Given, When, Then, with no "As" and no example.
`settings-without-dor.md` is `10`'s settings, a team with no Definition of Ready, so the
card takes the default structure, and `decisions.md` the decisions behind `10`'s card:
it builds the mechanism with a placeholder rule, the clinical rules go to a later card,
and it is blocked by "Reply language", MOB-30, out of the scope. `12` takes the
settings of `10` and adds to `FEATURE.md` one decision left open, what the person reads
when the guardrail does not decide within 8 seconds.

The histories of the later turns come from passing runs on Opus, rebuilt with
`tools/history-from-trace.sh`: `05-option-is-not-the-yes-turn2` resumes the first turn,
and both third turns resume the second, sharing one `history.jsonl`. They were recorded
again on 2026-12-07, on the skill with the section on a card already in the tracker,
since the step 6 they lead to now rewrites MOB-12 under it. That second turn kept the
cycle in the conversation and wrote nothing, so the third turns start from the fixture's
`cards.md`. `14-card-changed-turn2` resumes a run of `14-fix-a-card-turn1` on Opus that
passed every grader, recorded against the plain mock, so the card it read is the
earlier version. `11` and `13` keep the histories recorded on the skill before entry 28 of
`docs/PLAN.md`: its changes reach nothing their earlier turns said, which drafted one card
and asked one question. *Decided on 2026-12-08* with the requester: they are recorded
again at the next edit that touches `humanizer`'s step, the open points or step 3. `11` resumes a run of `06` on Opus that passed every grader, and its scaffold puts
back the draft that run saved in `cards.md` and the copy it gave the readers. The
skill's text inside that history was edited by hand once: the sentence on `humanizer`
was reworded after the recording, and the history now carries the new sentence, the
only difference from the skill before entry 28. `13` resumes a run of `12` on Opus that passed every
grader, and runs `12`'s scaffold, since that turn wrote nothing.

## Running

```bash
tools/eval.sh writing-cards
```

## Results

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
settings, with no Definition of Ready, and its prompt asks for the open decisions
before the draft. On Opus, one run each: on the skill before the change the question
used "guardrail" bare and failed `question-explains-the-mechanism`, and on the new skill
it said what the guardrail is, with a person still waiting after 8 seconds, and passed.
A Sonnet run on the new skill explained the guardrail only after the question, which
fails. That passing Opus run answered in English to a request in Italian, which no
grader checks. `13` resumes it and passed on Opus; its judge was proved on a replay of
that card with the timeout moved from the open points into a criterion showing the
fixed reply: two runs, FAIL every vote, while the card as it was passed both. Three runs
each on Opus, the same day: `12` scored 1.00 in 1 minute and $0.60, and `13` 1.00 in 6
minutes and $3.73.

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
