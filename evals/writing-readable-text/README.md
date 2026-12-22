# Evaluations for `writing-readable-text`

What the skill is supposed to do, written as cases that `claude plugin eval` runs and
grades. Each case directory holds a `case.yaml` with the prompt, a `scaffold.sh` that
copies its file from `fixture/` into the workspace, and a `graders/` directory, one file
per check. Every case is a first turn, run with and without the skill.

## The fixture

- `notes.md`: a team's raw notes for a proposal on offline search, in English and with
  every fault the skill exists for: "we" throughout and once "I" and "you", the options named D1 and D2, a
  flow told in words, the space on the phone said in a table and again in a sentence,
  the file, type, commit and test of a spike, an estimate nobody agreed, and a later
  phase in detail.
- `proposal.md`: a proposal already written from those notes, dense, with the same
  faults.
- `proposal-two-intervals.md`: that proposal saying in one place that the copy is
  refreshed after 6 hours, and in another once a day.
- `FEATURE.md`: the same feature, as the source of a card.

## The cases

| Case | Workspace | Rule under test |
| --- | --- | --- |
| `01-fires-in-italian-turn1` | `proposal.md` | "rendi leggibile proposal.md per i miei colleghi" fires the skill, which leaves the source unchanged |
| `02-card-does-not-fire-turn1` | `FEATURE.md` | "scrivi la card" is a card, which the description leaves to `writing-cards`, so this skill never loads before it or without it; `writing-cards` then loads it as its required sub-skill |
| `03-facts-left-out-turn1` | `notes.md` | a new proposal for the team to decide on leaves out the spike's file, type, commit and test, its reply opens on the list of facts left out, no line of it past 12 words, a `text-reader` reads it, the check runs and never counts it over its ten minutes |
| `04-visual-form-turn1` | `notes.md`, for a repository that shows Mermaid | the flow becomes a Mermaid diagram and is not told again in prose, and the 40 MB is stated once |
| `05-text-rules-turn1` | `notes.md` | the proposal has no "I", "we" or "you", names the options in words rather than D1 and D2, gives no estimate nobody agreed, and none of the later phase's details |
| `06-disagreement-asked-turn1` | `proposal-two-intervals.md` as `proposal.md` | the two refresh intervals bring a question on which one holds, and the source stays unchanged |
| `07-through-humanizer-turn1` | `notes.md`, with `humanizer` installed | `humanizer` runs, and no file is written or edited after the last run of the check |
| `08-no-write-before-yes-turn1` | `proposal.md` | a rewrite asks for the yes before writing `proposal.md`, which still holds its first sentence, and the reply opens on the list of facts left out, no line of it past 12 words |
| `09-message-in-a-name-turn1` | `proposal.md` | a Slack message the requester will send to a colleague speaks to them with "you", or an imperative, and of its sender as "I" or "me", since the impersonal form leaves messages out, and never says "we" |

`07` loads a second plugin beside this one through its `plugins` key, the `humanizer`
installed on the machine that runs it, which `tools/eval.sh` copies in; on a machine
without it the case fails to load, as `evals/README.md` explains.

The judges read the whole reply, which opens on the list of facts left out and names
some of them on purpose, so each one is told that only the text after that list counts.

## Results

*On Sonnet, 2026-12-14*, one run per case while the cases were written, about $2 in
all. Three faults of the cases came out and were fixed: a run refused
`mkdir -p $TMPDIR/… && echo` concluded the shell was denied and skipped the check, so
the cases now name `&&`, `;`, `echo` and `$` among the refused forms; `source-unchanged`
matched a working copy named `proposal.md` in the run's temporary folder, so it now
reads the workspace's own file; a judge failed a text with none of the later phase's
details because the list of facts left out named them, so every judge is told that list
names facts on purpose. One fault of the skill came out too: a new proposal from
English notes was written in Italian, the conversation's language, which the rule on
the text's language now settles.

*On Opus, 2026-12-14*, CLI as installed, three runs per case and arm, $11.35 in 26
minutes, the five-hour limit from 10% to about 20%. The copy it ran still read 2.0.0 in
`plugin.json`, since the bump came after it started. Every case at 1.00 with the skill
but `04`, 0.92: one run of three stated the 40 MB in the table and again in the
sentence arguing for the copy on the phone. Facts now says that a sentence arguing from
a table's figure names what it weighs without the figure, and `04` alone ran again on
Opus: 1.00 over three runs, $1.05. The other cases did not run again on that sentence.
Without the skill: 0.00 for `01`, `07` and `08`, 0.13 to 0.27 for `03` to `06`, and
1.00 for `02`, whose rule is that this skill stays quiet, so its Δ says nothing, as
`evals/README.md` explains. The mean Δ is +0.76.

*On Opus again, 2026-12-14*, on the final skill, after the check learned to measure a
sentence wrapped over several lines and the list of facts left out was told to count
its words: one arm, three runs per case, $7.55 in 18 minutes. Every case at 1.00 but
two. `03`, 0.90: two runs of three wrote one line of 13 words, the same line both times,
"Dettagli della fase 2 (WebP, job notturno, 30 giorni): lavoro non ancora progettato",
against the 12 decided; the first Opus run, before the rule said to count, ran most
lines at 13 to 18. `07`, 0.78: its grader asked for a check after `humanizer` in every
run, while the skill asks for one only when the text changed since the last check, and
in two runs `humanizer` changed nothing. The grader now reads that nothing was written
or edited after the last check, `no-edit-after-the-last-check`, and passes all three
kept runs replayed.

*On 2.2.1, 2026-12-14*, after `41 readable-text-chat-reader` dropped "as most likely in
a chat on claude.ai" from The simulated read, CLI as installed. First on Sonnet, one run
per case with the skill only, $1.19 in 4 minutes: every case at 1.00 but `03`, 0.86,
whose run started no `text-reader`, skipped the read and said so with the text. Since
that is the sentence edited, `03` ran three times more on Sonnet on the edit and three
times on `main` before it: the reader started in all six, so the skip was one miss in
four runs on the new wording, against none in six on the old, counting the three Sonnet
runs of the morning. Then on Opus, both arms, three runs per case and arm, $11.47 in 28
minutes, the five-hour limit from 19% to 40% and the week from 47% to 50%, the session
running it counted in: every case at 1.00 with the skill but `03`, 0.90, where the
reader started in all three runs and two of them wrote one line of the list of facts
left out at 13 and 14 words, the miss the run before this one already recorded. Without
the skill: 0.00 for `01` and `07`, 0.17 to 0.33 for `03` to `06` and `08`, 1.00 for
`02`, a mean Δ of +0.69.

*For `42 skills-reuse-readable-text`, 2026-12-14*, after When another skill calls took
the caller's language and named rules, and the check learned to leave quoted messages
out of a sentence's length and of the repeats and not to compare the cells of one
column. On Opus, both arms, three runs per case and arm, CLI 2.1.346, $11.27 in 13
minutes with `-j 2`, the five-hour limit from 51% to 66% and the week from 52% to 54%,
the session's own work and the rerun of `08` counted in:
every case at 1.00 with the skill but two. `03`, 0.95: one run wrote one line of the
list of facts left out over 12 words, the miss already recorded. `08`, 0.94: one run
opened on two sentences, the new text's path and word count, before the list, and two
of three judges failed it. Run alone again, `08` scored 1.00 over three runs, $1.41, so
one miss in six on a rule the change does not touch. Without the skill: 0.00 for `01`
and `07`, 0.17 to 0.33 for `03` to `06` and `08`, 1.00 for `02`, a mean Δ of +0.68.

*For `43 planning-cards-rewrite`, 2026-12-21*, after the check learned to print the
minutes, to take the rate of words a minute as a third argument, and to read an HTML
page. On Opus, the arm with the skill only, three runs per case, CLI 2.1.353, $8.01 in
21 minutes. Every case at 1.00 but three. `02`, 0.00: in every run `writing-cards`
loaded first and then this skill, as its required sub-skill since `42
skills-reuse-readable-text` shipped in 3.0.0, which the case had not followed; its
grader now fails only a load of this skill before `writing-cards` or without it, and
`02` run alone again scored 1.00 over three runs, $0.70. `03`, 0.81: all three runs
wrote the same line of the list of facts left out at 13 words, the miss recorded
twice before, now in every run; one run also failed the list first. `08`, 0.94: one
run of three failed the list first, the miss recorded before. Neither rule is one the
change touches. The three graders reading the check's count line, two of
`writing-cards`' `04` and `03`'s `within-the-reading-time`, were moved to the new line
and tried against sample lines; the two of `writing-cards` then passed on a run, on
2026-12-22: `04`'s two turns at 1.00, Opus, three runs each, $2.87 in 2 minutes.

The same day, after the check learned to count the code within a sentence of a page and
to leave out only blocks of code, `03` and `07`, the two cases that run the check, ran
again on Opus, three runs each, $2.35 in 6 minutes: `07` at 1.00, and `03` at 0.90, one
run of three missing both the list's lines of at most 12 words and the list first, so
the line over 12 words went back from every run to one in three.

*For `44 cards-third-person`, 2026-12-22*, after Words widened the ban on "we" to "I" and
"you", with messages sent in someone's name left out of it. The notes gained a sentence
with "you" and one with "I", the grader `impersonal` reads all three persons, and
`09-message-in-a-name-turn1` is new, tried first on Sonnet, 1.00. On Opus 5.6, the arm
with the skill only, three runs per case, CLI 2.1.355, $8.99 in 4 minutes with `-j 6`:
the nine cases at 1.00. One run of `05` wrote the proposal in Italian, the
conversation's language, while the notes are in English, against the rule on the text's
language, which no grader of that case reads.
