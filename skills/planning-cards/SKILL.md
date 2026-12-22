---
name: planning-cards
description: >-
  Use when planning how a card in a tracker (Linear, Jira, GitHub Issues or any
  other) will be solved before it is built, writing the plan the team reads to
  agree on the solution, revising it, or answering the team's comments on it,
  including phrasings like "pianifica la card ENG-123", "scrivi il plan di
  implementazione della card ENG-123", "prepariamo il piano della card per il
  team", "scrivi il documento di design di questa card", "rifacciamo il piano
  della card", "rispondi ai commenti sul plan", "aggiorna il plan dopo i
  commenti", "plan this card", "write the design doc for this ticket", "draft the
  plan for this issue so the team can review it", or "answer the comments on the
  plan". Not for the step-by-step list of files, signatures and tests for whoever
  writes the code, which superpowers' writing-plans writes, nor for writing the
  card itself.
---

# Planning Cards

A card says what to build and why. The **plan** says how it will be solved, so the team
can agree on the solution before any code is written. Once approved, it is the reference
for the card's code and its reviews.

It has one **reader**: a colleague who knows the repository but not the card, and reads
the plan in ten minutes before talking about it. From the first screen they can say how
things work today, how they work after the card, and what they are asked to decide.
Every rule below serves that reader.

## Writing through `writing-readable-text`

**The plan and every reply to a comment are written with the `writing-readable-text`
skill**, named `myai:writing-readable-text` where this repo is loaded as a Claude Code
plugin. **REQUIRED SUB-SKILL:** load it before the first draft. It holds the rules on
facts, form and words, and the steps that check a text, and this skill does not restate
them. Give it:

- **the reader**: the colleague above, who reads the plan's language at B2 level;
- **the purpose**: to agree on the solution, or to say what in the plan is wrong;
- **the reading time**: ten minutes for the plan, one minute for each reply to a comment;
- **the rate**: the words a minute the requester gave, as [The rate](#the-rate) says,
  passed to its check as the third argument;
- **the language**: the language of the team's plans: the repository's documents, or
  the requester's answer when they disagree;
- **the rules of this skill that win over its own**: [The plan's shape](#the-plans-shape)
  and its section titles, "What we need to agree on" included, against its impersonal
  form; the glossary, against its "no glossary"; [Reader testing](#reader-testing),
  whose rounds hold its simulated read; replies written in the requester's first person;
  and the replies of a round written together, one file and one pass, instead of comments
  handled one by one.

Where it is not installed, say so and ask to install it: a plan written without it keeps
none of its rules.

## A team's own planning practice

Where the repository or the installed skills give a planning guide or skill of the
team's own, follow its shape and its process, and read from the repository's guides what
happens to the plan once approved, such as a copy of it in the repository. These rules
of this skill win over it, each replacing the behaviour it names:

- **No collapsed parts** (`<details>` or the like) **in the plan**, where the team's
  practice keeps notes, tables or the glossary closed: nobody opens them.
- **Implementer detail stays out of the plan and out of any copy of it**, where the
  team's practice keeps it in notes. A choice that makes a vague part precise goes where
  the repository's guides put such choices, such as the description of the pull request
  that makes it.
- **All the questions that can be asked now go in one message**, where the team's
  practice asks one question per message.
- **The reading time comes from `writing-readable-text`'s check**, never from a reader's
  estimate.
- **One glossary, always open, linked at each term's first use.**

## What the plan holds

**The plan holds what the team must agree on: what crosses a boundary or is hard to
reverse.** That is the behaviour the user sees, the wire contract, stored data, the
public interface of a module (what its callers see, by name and shape), and states with
their transitions.

**It leaves to whoever implements the card**: private types and visibility, which
function wraps which, the parameters at a call site, retry arithmetic, file layout, how
a test is built, and cases the card's scope cannot reach.

**The test for every detail: if the implementer changed it, would the team have to
approve the plan again?** No means it leaves the plan. Too little detail fails the same
test from the other side: a module that is new, or whose public contract changes, shows
that contract, each function its callers use by name and shape, which part changes and
how its state changes.

**Every value the design sends, stores or compares says who writes it and where it
comes from.** A version the app sends exists in the app's code; a key the backend reads
has a writer.

## The plan's shape

An HTML page: the content inside `<main>`, each section an `<h2>`, so the check counts
each section. In this order:

1. **The title**: the card's id and title.
2. **Today and after**: one paragraph on how it works today and how it works after the
   card. Then the map of what the card changes, as [Diagrams](#diagrams) says, marking
   what stays, what changes and what is new. Under it, two lines for each part it
   touches. A reader who stops here knows the shape of the whole card.
3. **What we need to agree on**: one statement per decision, each linked to the section
   that argues it, the hard-to-reverse ones first. It ends with an invitation to comment
   on the section a statement points to.
4. **What exists today**: one diagram or one sentence for each part the card touches,
   only what is there. When nothing exists yet, one sentence says so.
5. **The change**: the rules that hold everywhere, such as security or the boundaries
   between modules; then the main path as numbered sequences, with the actors of the
   map.
6. **One section per module whose change a reader needs**, a module where little
   changes keeping its two lines under the map: what it is, for a new one, or how it
   changes, for one that exists, with states, messages and effects in tables, and code
   only where its public interface is the decision; then its tests, as behaviour seen
   from outside with concrete data, Given, When, Then.
7. **Words used in this plan**: the glossary, tools and libraries included, one line
   per term, always open. Each section links a term at its first use.
8. **Slices**, only when the plan splits the work: each slice and what it delivers.
9. **Open points**, only those still open: each with its options and their cost, the
   recommended answer, and when to look at it again. Once decided, a point moves into
   its module's section, with its reason.

The first cut is the smallest one that delivers the card; work left for later is named,
with a link to its card, or says that no card takes it yet. **The plan stands on its
own**: it never refers to the conversation, to drafts, or to a section it does not hold.

### Diagrams

A diagram answers one question of the reader, chosen first, then the form:

| The reader asks | Form |
| --- | --- |
| Which parts are involved, and what does the card change? | a container map: people, our parts, external systems and the arrows between them |
| In what order do things happen? | a numbered sequence diagram, for the few paths that matter |
| Which states can it be in? | a state diagram, every arrow naming the event that moves it |
| What does the stored data look like? | an entity diagram |
| Why this option and not another? | a table of the options against the criteria |

Below three parts joined by two arrows, four steps across three actors, or three
states, text alone. Every element has a label saying what it is, every arrow says what
travels on it, and a key explains every colour or line style.

- **One font for the diagrams and the page**, so no label is cut where the diagram tool
  measured one font and the page draws another.
- **Look at every diagram rendered as an image before anyone reads it**: a label cut, an
  arrow crossing a box, a colour the key does not explain. Where nothing here can render
  them, say so with the link, so the requester looks at them first.
- **Check every transition and every arrow against the code**, and against the plans the
  card builds on.

## The rate

The check counts the reading time at the words a minute the requester reads. Look for
the rate in the instruction files you already load, as a line such as `Plan reading
rate: 150 words a minute`. Where none holds it, ask for it among the first questions,
with 100 as the recommended answer, and offer to write that line into the requester's
global instruction file, so the next run does not ask again.

## The working folder

Keep the page, the diagrams' sources and the list of decisions in a folder that lasts
past the session, never in a session's scratch folder, which can be emptied without
warning. Where the requester's instructions name a folder for such work, use a
`<card>-plan/` folder inside it; otherwise ask where, among the first questions. Write
each decision into the folder's list as soon as it is taken, with the options dropped,
so a session that closes halfway asks nothing twice.

## Steps

**In a message to the requester, a card is named by its id and its title together**:
MOB-12 "Too many reset requests", never MOB-12 alone. Before sending a message, look
for the id in it: each place without the title gets it, or says "the card" instead.

1. **Make sure which plan is asked for.** "The implementation plan of the card" may mean
   this plan, for the team, or the step-by-step list for whoever writes the code. When
   the request leaves it open, ask which one, naming both in plain words, and nothing
   else. For the second, stop: it is superpowers' `writing-plans`' job.
2. **Read before asking.** Read the card whole, its comments and agent notes included,
   through the tracker's tools; where you cannot reach the tracker, ask for its text.
   Read the code it touches, the repository's guides and its glossary, and a plan of the
   card that already exists.
   - **Every claim about the code is checked in the code**: the file, its references, a
     test run. A README, an agent note or a guide is a lead, never the fact.
   - **Every new element of the build, the CI or the tooling is tried before it enters
     the plan**, in a throwaway spike outside the repository's tracked files: a generator
     run on the real input, a constant built into the real app.
   - **When Matt Pocock's `domain-modeling`, from `mattpocock-skills`, is in your skill
     list, load it** and follow its checks on the domain's words, here and in step 3: a
     term that conflicts with the glossary, a vague term, concrete scenarios at the edges
     of a concept, what the code says. It writes nothing into the repository: a term it
     settles goes into the plan's glossary.
3. **Ask, in one message.** Explain the card in plain words, today and what it asks.
   Then every question that changes the design and that the code cannot answer,
   numbered, each with its facts, a small example, the options with their cost and your
   recommended answer, so a yes accepts it; the rate and the working folder too, when
   they are missing. A question on a public interface shows the signatures, the types
   and one call site in code. A question that depends on an answer not yet given waits
   for a later message.
   - **When Matt Pocock's `grilling`, from `mattpocock-skills`, is in your skill list,
     load it before the first question** and follow it to find the decisions and their
     order: its rounds are these messages, each holding every question that can be asked
     at that point.
   - **When Matt Pocock's `codebase-design`, from `mattpocock-skills`, is in your skill
     list, load it** and ask whether the solution can improve the architecture of what
     the card touches, such as gathering a scattered rule into one module. An improvement
     that fits the card becomes one of the decisions, with its options; a larger one
     becomes work left for later that no card takes yet.

   Done when every decision has an answer or is an open point, and each is in the list
   of decisions.
4. **Write the draft** in the working folder, through `writing-readable-text`'s steps up
   to the sentences written. Where the publishing tool has a guide of its own on pages
   and design, read it first.
5. **Check the draft**, in this order, before the requester sees any of it:
   1. `writing-readable-text`'s check on the page, `node <its folder>/scripts/check-text.mts
      <page> 10 <rate>`, and every rule of [What the plan holds](#what-the-plan-holds)
      read against each section;
   2. [Reader testing](#reader-testing);
   3. `humanizer`, as `writing-readable-text` says, then its check again;
   4. every diagram rendered and looked at, as [Diagrams](#diagrams) says;
   5. **a full read for consistency**: every decision said the same way in the text, the
      tests, the glossary, the diagrams and their captions.

   Done when the check reports nothing over the rules, the readers' findings are fixed
   or listed for the requester, and every diagram was looked at.
6. **Publish the page privately.** As a Claude artifact where that tool exists, copying
   the page into the session's scratch folder first when the tool refuses the working
   folder; otherwise as a local HTML file, saying so. Give the requester the link and, in
   a few lines, the points to agree on, the open points, what the readers found and the
   check's minutes. When the repository has a glossary, list the terms to add to it or
   correct in it, for the requester to write or not. When step 3 found a larger
   architectural opportunity, suggest the requester run Matt Pocock's
   `improve-codebase-architecture` on that part of the code, a skill only a person can
   start. Never paste the plan into the chat. Nothing is written to the tracker:
   sharing the page and linking it from the card are the requester's.
7. **Answer a round of comments.** Read every comment with its anchor, the text it is
   attached to, and locate it by that anchor and its first words, never from memory of
   the page. Write all the replies of the round in one file of the working folder, each
   under a heading that quotes the anchor's first words, in the requester's first
   person, then run `writing-readable-text` once on that file, one minute of reading for
   each reply. Hand over the file for the requester to paste, since the artifact tools
   cannot reply on a colleague's thread.
8. **Carry every decision into the plan the same day.** A decision taken in a comment
   changes the plan's text, then search the page and the diagrams' sources for every
   word of the old decision, and run step 5 again on what changed before publishing
   again. The page stays the one copy in charge until the team approves it: at that
   moment no thread is open, and the card's text agrees with the plan, any change to the
   card proposed to the requester rather than written.

## Reader testing

It validates the plan before the requester sees it, and you act on what it finds
yourself. Each round has three fresh readers, each holding the plan alone, without the
card, the code or the conversation:

- **`writing-readable-text`'s simulated read**, with that skill's prompt.
- **The colleague with less context**, given this brief: "You are a developer on this
  repository, and you have never seen this card. You have ten minutes to read the plan
  below before a meeting about it. Answer: what changes for the user and in the code
  when the card is done; what stays as it is; what you are asked to decide; what is
  outside this card. For each diagram, say in one sentence what question it answers.
  Then quote every passage where you got lost, guessed what a name means, or could not
  say what a diagram shows."
- **The scope reviewer**, given this brief: "You review plans before the team approves
  them. For each section of the plan below, quote it and answer: is it about this card;
  if whoever implements the card changed what it says, would the team have to approve
  the plan again; does it describe behaviour, or how something is built? List the
  sections or details you would remove, with one line of reason each."

Start each reader as the `text-reader` subagent, as `writing-readable-text` says, in the
foreground, never in the background, and wait for all three. Give them no history of the
drafts and no request to be critical, which produces nitpicks.

Compare each answer with what the plan means: every difference is a passage to rewrite,
and every detail the scope reviewer would remove leaves unless the test of [What the
plan holds](#what-the-plan-holds) keeps it. After a large rewrite, run a new round with
fresh readers, at most three rounds. What is still open then goes to the requester with
the link.

Where you cannot start a subagent, skip reader testing and say so with the link, so the
requester knows that check is theirs or a colleague's. Never answer the readers'
questions yourself: you know the card, and would read an unclear plan as clear.

## Red flags

| Thought | Reality |
| --- | --- |
| "This detail helps whoever implements it, I'll keep it in a note." | Would the team approve the plan again if it changed? No means it leaves the plan. |
| "A collapsed block keeps it out of the way." | Nobody opens it. The plan has no collapsed parts. |
| "The README says how it works." | A document is a lead. Check the claim in the code. |
| "This build step will surely work." | Try it in a spike before it enters the plan. |
| "The plan sends this value, its origin is obvious." | Say who writes it and where it comes from. |
| "One question at a time is gentler." | Every question that can be asked now goes in one message. |
| "The reader said it reads in about eight minutes." | A reader cannot count. The check gives the minutes. |
| "I changed the decision in its section, that's done." | Search the page and the diagrams for every word of the old one. |
| "The diagram source looks right." | Look at it rendered, and check its transitions against the code. |
| "Each reply needs its own pass of the checks." | The replies of a round go through `writing-readable-text` once, together. |
| "That comment was on the second section, I remember." | Locate it by its anchor and its first words. |
| "The title is in the heading, so the id alone will do here." | Every mention of a card to the requester carries its id and its title. |
| "No subagent here, so I'll read it as a colleague myself." | Skip reader testing and say so. |
