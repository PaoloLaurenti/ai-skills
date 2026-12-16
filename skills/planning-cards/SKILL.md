---
name: planning-cards
description: >-
  Use when planning how a card in a tracker (Linear, Jira, GitHub Issues or any
  other) will be solved before it is built, writing the plan the team reads to
  agree on the solution, or planning a card again after the team turned the plan
  down or the card changed, including phrasings like "pianifica la card ENG-123",
  "scrivi il plan di implementazione della card ENG-123", "prepariamo il piano
  della card per il team", "scrivi il documento di design di questa card",
  "rifacciamo il piano della card", "plan this card", "write the design doc for
  this ticket", or "draft the plan for this issue so the team can review it". Not
  for the step-by-step list of files, signatures and tests for whoever writes the
  code, which superpowers' writing-plans writes, nor for writing the card itself.
---

# Planning Cards

A card says what to build and why. The **plan** says how it will be solved, so the team
can give feedback and agree before the code is written. It has one **reader**: a
colleague who does not have the card in mind and should not need to read it,
understands a diagram better than a paragraph, and wants the solution at a high level.

The plan succeeds when a teammate who does not remember the card's details reads it in
under ten minutes and understands more than 80% of it. That is the main measure: every
other rule here serves it, these two first.

- **Visual first.** Wherever a diagram, a table or a short list can carry an idea, it
  carries it, and prose only links them: a paragraph holds at most three short
  sentences. A plan that opens on a wall of text loses its reader before the first
  diagram, so at a glance it looks light.
- **As short as it can be**: the shortest plan the reader still understands in ten
  minutes, however short the plan wants to be.

**The plan is written with the `writing-readable-text` skill**, named
`myai:writing-readable-text` where this repo is loaded as a Claude Code plugin.
**REQUIRED SUB-SKILL:** load it before step 5 writes the draft. It holds the rules on
facts, form and words that make the plan readable, and the steps that check it, and this
skill does not restate them. Give it:

- **the reader**: the colleague above, who reads the plan's language at B2 level;
- **the purpose**: to give feedback on the solution and agree on it;
- **the reading time**: ten minutes;
- **the language**: the plan's language, from the settings;
- **the rules of this skill that win over its own**: the seven sections and their fixed
  words, "How we verify" and "We ask" included, the open points' "Today", "We ask" and
  "Default:", the "before" and "after" diagrams with their rules, and [Reader
  testing](#reader-testing), whose rounds hold its simulated read.

Where it is not installed, say so and ask to install it: a plan written without it keeps
none of its rules.

Every message that asks the requester to confirm or decide is in plain words too, in the
language of the conversation: a few short lines on one point, a small concrete example
where it helps, and the question at the end.

The skill ends once the plan is published on the card. Following the comments,
updating the plan after them and updating the card are the requester's.

## The repository's settings

Kept in `~/.local/state/planning-cards/<repository>.md`, never in the work repository.
`<repository>` comes from `git remote get-url origin`, or the first remote `git remote`
lists: drop the scheme and the user, such as `https://` or `git@`, drop a trailing
`.git`, and turn every `:` and `/` into `-`, so `git@github.com:org/repo.git` becomes
`github.com-org-repo`. Outside a repository, or in one with no remote, everything is
asked, and the run's settings are written beside its working file as
`<card>.settings.md`, to be deleted with it.

Before writing or updating the settings, read
[reference/settings.md](reference/settings.md) and follow its shape: the automatic check
reads the settings and fails on any other. They hold:

- **the tracker**, asked by name the first time, never guessed from the tools at hand;
- **the team or project** in it where the repository's cards live;
- **how you write to it**, through an MCP server or a command-line tool, and **how a
  plan is attached to a card**, such as a linked document, a comment or an attachment;
- **the features the plan needs**: diagrams drawn from Mermaid, and comments on a piece
  of text. Each with its syntax in two forms, as written and as the tracker gives it back
  on a read, since a block written one way may be stored another. On the first run, look each one up in the tracker's own docs;
- **the plan's language**, English by default, and every fixed word of the plan in it.
  English ships in the reference file; for another language, propose a translation and
  have the requester confirm or correct it;
- **whether the Mermaid command-line tool** is installed, or was declined.

When the tracker lacks one of the features, say so and ask how to go on: a diagram the
tracker shows as source text is a diagram nobody reads.

## The working file

One a card, in `~/.local/state/planning-cards/<repository>/<card>.md`, or in
`~/.local/state/planning-cards/outside-a-repository/` outside a repository. `<card>` is
the card's id, or a short slug of its title when the card has none. The file holds the
draft, then a last heading `# Decisions so far`, in English whatever the plan's
language, with every decision taken and the alternatives dropped. Write each decision
there as soon as it is taken, so a session that closes halfway loses nothing and the
next one asks nothing twice. What comes before that heading is the plan: the text the
check reads and the tracker receives.

## The plan

Seven sections, in this order, each a level-two heading (`## `) titled with the fixed
words of the settings, and their parts under level three and below. The length
follows the size of the card, so a small card gets a short plan, within ten minutes of
reading, about 1,000 words, the source of the diagrams aside. A plan still over once its
facts are tested goes to the requester with its word count, and the requester decides
whether it stays longer.

1. **In one line**: what the thing touched does, and what changes, in short sentences.
   Written last.
2. **The problem**: it opens on the problem, then the context a reader outside the
   domain needs, only as much as the reader needs; when the repository has a glossary of
   its domain, such as a `GLOSSARY.md`, it links it rather than repeating it. Then a
   "before" diagram.
3. **The solution**: an "after" diagram, with the layout and the names of the "before"
   one, so a reader scrolling up sees what changed. The word "Problem" goes inside the
   box of the part with the problem, never in a note beside it, so the two diagrams
   compare box by box; the word "New" goes inside each new part. Each has a colour too,
   and every colour sets both the fill and the text, so the diagram still reads where a
   tracker drops colours or a dark theme darkens them. Under it, a "Before / After" table, point
   by point. Then the decisions, each with the idea, at most two reasons, and one
   "Dropped:" line for each alternative with the reason it was dropped. The decisions
   that cost dearly to change later, such as a stored format, a public interface or a
   boundary between modules, come first, under "Hard-to-reverse decisions". A sequence
   diagram only when a flow changes.
4. **Scope**: "In scope", what this card delivers, and "Deferred", what stays out on
   purpose, each item with its reason and the card that takes it, or "No card takes it
   yet". Whatever is already decided to be put off goes here. The skill creates no card.
5. **How we verify**: a table with the columns "What must hold", "Why" and "How we check
   it". "Why" holds "Acceptance criterion of the card" or "Not in the card, found in
   planning". "How we check it" tells in words what the check does, opening with "Every
   commit:" or "By hand, once:", since a check by hand protects the criterion only on
   the day it runs.
6. **Changes to the card**: what the analysis proposes to change in the card, such as a
   new criterion or a known limit, in plain sentences. They are proposals: the card stays
   the source of truth until the team accepts them in the comments.
7. **Risks and open points**: first the risks, one line each, what can go wrong and what
   is done about it; when the answer is separate work, the line names the card that
   takes it, or says no card takes it yet. Then the open points, under "Before
   building", those whose answer changes how the code is written, and "Later", those
   that can close during the work or after it without redoing anything. Each has
   "Today", how it is now, and "We ask", what is needed and from whom, ending with
   "Default:" and the recommended answer, so the reader can reply in one word.

**Diagrams.** Pick each one by the question the reader has:

| The reader asks | Diagram |
|---|---|
| Which parts exist, and how does data move between them? | Mermaid `flowchart` |
| Who calls whom, in which order? | Mermaid `sequenceDiagram` |
| Which states can it be in? | Mermaid `stateDiagram-v2` |
| What does the stored data look like? | Mermaid `erDiagram` |

Keep each diagram to about fifteen nodes, splitting a larger one; label every arrow
with what travels on it; and place the diagram right after the sentence it supports.

Everything in the plan stays at the level of the solution. The alternatives dropped
belong there, under their decision; code sketches, type names and tables of errors stay
out, since they go stale once the code is written and serve whoever reviews the code. The plan stands on its own: it speaks of the card and
the code, never of the conversation, the earlier drafts or the corrections that shaped
it.

## Steps

**In a message to the requester, a card is named by its id and its title together**:
MOB-12 "Too many reset requests", never MOB-12 alone.

1. **Make sure which plan is asked for.** A request such as "the implementation plan of
   the card" may mean this plan, for the team, or the step-by-step list of files,
   signatures and tests for whoever writes the code. When the request leaves it open,
   ask which one, before any other question, naming both in plain words. For the
   second, stop here: it is superpowers' `writing-plans`' job. Done when the requester
   has said it is the plan for the team, or the request already said so.
2. **Open with the settings.** Find the repository's settings, the card's working file,
   and a plan already attached to the card. Then, one message each:
   - With settings, show everything they hold and ask whether to go on with them or
     update them. Without, ask which tracker, then fill the rest as above.
   - With a working file, show it and ask whether to resume from it or start over.
   - With a plan already attached, say so and propose to update it, read from the
     tracker as the starting point. Its comments are read only to avoid proposing again
     a road the team dropped; answering them stays the requester's.
   - Where you cannot write to the tracker, say so: at the yes you hand over the final
     file instead of publishing. Where you cannot read the card, say so and ask for its
     text, agent notes included, then go on the same way.
   - Where the Mermaid tool is missing and was never declined, say so and ask to install
     it with `npm install -g @mermaid-js/mermaid-cli`; save the answer in the settings.
     Where Node is missing or older than 22.18, say so and ask to install it.

   Done when the settings hold every item of their list and each question here has an
   answer.
3. **Explain the card in plain words.** Read the card whole, its comments and agent notes
   included, the code it touches, and the domain glossary when the repository has one.
   Check the agent notes against the code, and against which base: they are a proposal,
   not a fact. When the card was written on a pull request not yet merged, the plan says
   so among the open points, with the order in which the two changes land. When Matt
   Pocock's `domain-modeling` is in your skill list, load it and follow its checks on the
   domain's words, here and in step 4: a term that conflicts with the glossary, a vague
   term, concrete scenarios at the edges of a concept, what the code says. It writes
   nothing into the repository: a term it settles goes into the plan's problem section.
   Then explain the card briefly, its domain terms included, and ask the
   requester to confirm the explanation. Done when the requester confirms it, before any question about the card
   or its solution. The confirmed explanation is the first draft of "The problem".
4. **Settle the decisions.** Look up the facts in the card, the code and the glossary;
   ask the requester only for decisions, one question per message, short, in plain words,
   with a recommended answer and its reason. Before the first one, when Matt Pocock's
   `grilling`, from `mattpocock-skills`, is in your skill list, load it and follow it to
   find the decisions and their order, with one change: a single question per message,
   never a round of several. Start from the section with the most unknowns, usually the
   solution. Look for what the card does not say, such as a check that reads the wrong
   data: each finding goes in the "Why" column and in "Changes to the card". When Matt
   Pocock's `codebase-design` is in your skill list, load it and ask whether the
   solution can improve the architecture of what the card touches, such as gathering a
   scattered rule into one module: an improvement that fits the card becomes a decision
   of the solution, with its "Dropped:" lines, and a larger one a "Deferred" item that
   no card takes yet. The plan speaks of modules and where a responsibility lives, never
   of type names. Every answer lands in the plan: the choice in the solution, the options turned
   down in its "Dropped:" lines, what stays undecided among the open points. Done when
   every decision has an answer or is an open point, and each is in the working file.
5. **Write the whole draft** in the working file, "In one line" last, through
   `writing-readable-text`'s steps up to the sentences written: its facts tested and
   placed, its forms chosen. Draw each section first, with its diagrams, tables and
   lists, then add the prose that links them.
6. **Run the automatic steps**, in this order, before the requester sees any of the
   draft:
   1. `writing-readable-text`'s remaining steps on a copy of the plan alone, the part of
      the working file before `# Decisions so far`, in a temporary folder: [Reader
      testing](#reader-testing) where its simulated read comes, its check with the
      plan's ten minutes, `humanizer`, and its check again where the plan changed.
      `humanizer` keeps the section titles, the fixed words, the tables' shape and the
      Mermaid blocks as they are. Then put the plan back into the working file, above
      its decisions;
   2. the check of the plan's form, `node <this skill's folder>/scripts/check-plan.mts
      <settings file> <working file>`, corrected and run again until it exits with 0 and
      prints nothing. Status 1 lists the plan's breaches, one a line; status 2 means the
      check could not run, and its message says whether the call or the settings need
      repairing;
   3. the diagrams drawn, unless the Mermaid tool was declined: create the folder
      `<card>-diagrams/` beside the working file, since the tool fails on a folder that
      does not exist, then `mmdc -i <working file> -o <card>-diagrams/<card>.md`,
      corrected and drawn again until it exits with 0. A diagram it cannot draw makes
      it fail with a "Parse error" naming the line inside that diagram. Any other
      failure, such as the tool unable to start its browser, is no diagram to correct:
      stop drawing, and say so at the review with the error and the command to run.

   A sentence changed by the second or third step goes back through
   `writing-readable-text`'s check. Done when both checks report nothing, every diagram
   draws, and reader testing has ended.
7. **Have the requester review the plan.** Show it whole, every section as the tracker
   will receive it, never a summary of it, with the drawn diagrams beside it, and
   whatever the automatic steps left to the requester: a plan that misses the main
   measure, the gaps reader testing left open, reader testing skipped, the diagrams or
   the check not run. When the repository has a glossary, list after the plan the terms
   to add to it or correct in it, for the requester to write or not. When step 4 found a
   larger architectural opportunity, suggest the requester run Matt Pocock's
   `improve-codebase-architecture` on that part of the code, a skill only a person can
   start. The requester's corrections go back through step 6 before the plan comes back.
   Done at an explicit yes to publish; choosing an option or approving a section is not
   that yes.
8. **Publish.** When the card already has the plan, read it from the tracker first; if
   it changed since you last read it, merge into it rather than overwrite it. Attach the
   plan as the settings say, then ask whoever has the page open to reload it, since an
   edit made through the API does not reach an open page, and saving from that page
   overwrites the edit. Where you cannot write to the tracker, hand over the plan as a
   Markdown file with the steps to publish it by hand. Then delete the working file, its
   `<card>-diagrams/` folder and, outside a repository, the run's settings. Done when the
   plan is on the card or handed over, and the working file is gone.

## Reader testing

It validates the plan before the requester sees it, and you act on what it finds alone.
Each round has two fresh readers, each holding the plan alone, without the card or the
conversation:

- **The first reader is `writing-readable-text`'s simulated read**, with that skill's
  prompt: where it stopped, what it did not understand, a concept with two names, a
  sentence that is not simple.
- **The second reader answers.** Write five questions a real reader would ask, up to ten
  for a large card, such as "why does it break today?" or "what stays the same?"; it
  answers them from the plan alone, and you check each answer against what you know.

Start each reader as the `text-reader` subagent, as `writing-readable-text` says. **Wait
for both readers of a round**: start them in the foreground, never in the background,
and clarify the plan once both have answered.

Fix the plan as `writing-readable-text` fixes a text after its read, and on every wrong
answer of the second reader; a question on detail the plan leaves out, such as the code,
is set aside. Then run a new round with fresh readers. The test ends when the first
reader finds nothing the plan should answer and the second answers everything right, or
after three rounds. Then the questions still open go to the requester at the review; and
when no more than 80% of the last round's answers were right, the plan misses the main
measure: say so at the review, before the plan, with the questions answered wrong, and
present the plan as not ready.

Where you cannot start a subagent, skip reader testing and say so at the review, so the
requester knows that check is theirs or a colleague's. The questions are only ever
answered by a reader who has the plan alone: you know the card and the conversation, and
would answer right on an unclear plan.

## Red flags

| Thought | Reality |
|---|---|
| "Showing this section now gets feedback sooner." | The requester reviews once, after the automatic steps. |
| "A paragraph explains it well enough." | Draw it: a diagram, a table or a list, with prose only to link them. |
| "The colour marks the problem; the word can go on an arrow or in a note." | "Problem" goes inside the box with the problem, and "New" inside each new box. |
| "The plan is within its ten minutes, so its length is fine." | The time is a ceiling: cut what the reader can do without. |
| "I'll ask what this term means." | Facts are looked up. Only decisions are asked. |
| "Two short questions fit in one message." | One question per message. |
| "The title is in the heading, so the id alone will do here." | Every mention of a card to the requester carries its id and its title. |
| "The agent notes say how the code works." | Notes are a proposal: check them against the code and its base. |
| "The requester picked an option, so I can publish." | Only an explicit yes publishes. |
| "No subagent here, so I'll answer the reader's questions myself." | Skip reader testing and say so. |
| "My file is the latest version, I'll write it over the tracker's." | Read the tracker's first, and merge. |
