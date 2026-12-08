---
name: writing-cards
description: >-
  Use when splitting a feature into cards for a tracker (Linear, Jira, GitHub
  Issues, Trello or any other), writing, rewriting, reviewing or changing a card,
  one already in the tracker included, or deciding what happens to the existing
  cards of a project, including phrasings like "crea le card su Linear per questo
  flusso", "scrivi la card", "ridammi la card", "aggiorna la card", "aggiustiamo la
  card", "correggi i criteri della card", "rivediamo le card del progetto", "split
  this feature into tickets", "write the issues for this epic", "rewrite this
  story", or "update the card on Linear". Not for building what a card describes.
---

# Writing Cards

A card tells the engineers what to build and why, and gives them every fact they
need to decide how. Two words carry the rules: a card is a **slice**, a thin
piece of the product that a person can watch working in a demo, and every fact
in it is **sourced**.

## The team's settings

Four things are asked once per team, and kept in
`~/.local/state/writing-cards/<tracker>-<team>.md`, never in the project:

- where the team's Definition of Done lives, or that it has none;
- where its Definition of Ready lives, or that it has none;
- the language the cards are written in;
- the status a card goes in while it is not ready.

When the file exists, the first message summarises it, so the requester can
correct what changed. Whatever it lacks is asked, and the answer added to it.

## A set of cards

- **Each card is the smallest slice possible.** Once done, it adds one feature
  that a person can see working on the product, on top of the slices before it,
  and nothing that could ship as a slice of its own. A technical card is an
  exception, and the card says why it is needed.
- **A card holds all the work its slice needs**, in every part of the system:
  app, backend, configuration. Cut cards by behaviour, never by component or team.
- **Keep dependencies few**, so that several cards can be worked at the same time.
- **Order lives in the tracker's own tools**: "blocked by" relations, and the
  position in the list, most important at the top.
- **A title is a short name the team can say aloud**: a noun phrase of two to five
  words naming the slice, such as "Reply language" or "Guardrail on replies", and
  nothing else, no order number or status. The outcome, as a sentence, goes in the
  card's body, in Goal by default.
- **Every scenario has a home** somewhere in the set: happy path, errors,
  exceptions, validations and edge cases.

## One card

**A card is the shortest text that keeps two things whole**: a person who did not plan
it understands it at first read, and it holds every fact the engineers need, or the link
to it. Brevity yields to both: cut only what costs neither, such as a repetition, a word
that says nothing, or a detail a linked source already holds; a fact with no source to
link stays in the card. One screen is the aim, not a limit: when the sections a
Definition of Ready requires, or the facts themselves, take more, the card takes more.
Before showing a card, rewrite it as short and as simple as it can be said to the
engineers who will read it, under the same rule.
Where blader's `humanizer` is installed, invoke it for every draft as the last step before
showing it, again for a draft rewritten after a correction, even when it was loaded
earlier in the conversation, and for every message drafted for the team: its patterns
applied from memory do not count. Keep the card's sections, links and the form of its
acceptance criteria as they are.

### Its structure

- **The team's Definition of Ready decides it, when it sets one**: its sections,
  in its order. A section matching one of the defaults below is filled by the
  Definition of Ready's instructions, and by the default ones where it gives none.
  A section with no default and no instructions is a question to the requester.
  A default section the Definition of Ready leaves out stays out.
- **Otherwise, the default structure below**: when the team has no Definition of
  Ready, or one that says nothing on how a card is built.

The default sections, in this order:

1. **Goal**: one sentence stating the outcome the title names, such as "A guardrail, a
   second model that reads each reply, stops an unsafe one before it reaches the
   person."
2. **What**: what a person can do once the card is done, told as they experience it.
3. **Why**: the reason for the slice.
4. **How <mechanism> works**: only when the card rests on a mechanism the engineers
   need explained, such as how a session stays alive: a link to the document that
   explains it, rather than a copy, or plain words where none does. Placed before
   the criteria because they build on it.
5. **Acceptance criteria**.
6. **Open points**: only on a skeleton card, see below.
7. **Notes**: design references, architecture constraints, links to sources, grouped
   under short bold leads, one subject each. A mechanism the criteria build on goes in
   How <mechanism> works where the card has that section, and under a lead of its own
   in Notes where it has not.
8. **Out of scope**: last. Each item names the card that takes it, when one exists.

### Acceptance criteria

- **Form**: "As a <actor>, when I <action>, I <outcome>." The actor is "a user",
  qualified when it matters: "a new user", "a returning user", "a signed-in user". "I"
  always has its "As <actor>" before it, and a criterion never opens on "When I". Where
  the team's Definition of Ready sets a form with no "As", such as Given, When, Then,
  every clause names its actor in the third person: "When the user taps …, Then the
  user sees …". The system is named as the team names it, such as the app or the
  assistant: "As a user, when I write in Italian, the assistant replies in Italian."
- **A criterion starts from the situation of its actor**, whoever it is, in its Given or
  in the actor's qualifier: "Given a conversation in Italian", "Given the assistant has
  replied twice in English", "As a user whose first reply the guardrail stopped". Where
  the demo runs, the sandbox or a test account, goes in Notes.
- **They are the demo.** Each one describes what a person does on the product and
  what they see, never the internals. A check that nobody can show in a demo, such
  as data staying out of a phone backup, moves to Notes as something the code
  review verifies.
- **Leave out what the team's Definition of Done already asks for**, such as
  automated tests and reviews. A non-functional requirement appears only when
  it is specific to this card. A card names a point of the Definition of Done
  only to skip it, saying which and why, where the Definition of Done allows it.

### Words

- **What and the acceptance criteria use the words of the screen**: "the sign-in
  page that opens over the app", rather than the component that shows it. The
  technical term goes in Notes.
- **Use the team's own names** for environments, systems and roles, as the
  requester uses them.
- **State the what and the why; the engineers own the how.** Name a constraint when
  it binds, such as a security rule or an existing endpoint, and leave out the
  implementation step that satisfies it.
- **A card states the requirement.** Who decided it, and when, stays with the decisions
  behind the card; Notes link the source of a fact, not its author.
- **Examples are in the cards' language**, quoted messages and replies included: a
  message the person writes and a reply the assistant generates are translated, and
  the original is not quoted beside them: the linked source holds it. An example whose
  point is its own language, such as a message in Italian that must get
  an Italian reply, keeps that language, and so does a fixed text the product always
  shows in the same words, such as a fixed reply.
- **Each component the card names has one word**, the one the team uses. The first time
  the card uses it, a short line says what it is, and after that the word stands alone:
  "a guardrail, a second model that reads each reply and decides whether it passes".
- **Plain language at B2 level, in the cards' language from the team's settings**:
  short, grammatical sentences, one term per concept.
- **A reference to another card is a link whose text is that card's title.**
- **A reference to a card outside the scope is its plain title**, with no link
  and no id: some trackers turn a link or an id into a change on the card it
  names.

### Skeleton card

When decisions are missing, write a skeleton: the sections of the card's structure
that can be filled so far, and an Open points table with the columns `#`,
`Question`, `Who decides`. Its Notes say what moves it to ready. It goes in the
not-ready status from the team's settings.

### Reader testing

It checks every draft before the requester sees it, and you act on what it finds alone.
Each round has two fresh subagents, each holding the card alone, without the sources or
the conversation:

- **The first reader asks.** It returns the questions it would put to a colleague to
  understand the card, and every word or sentence it finds unclear, ambiguous or
  contradictory.
- **The second reader answers.** Write five questions an engineer picking up the card
  would ask, such as "what does the user see when the guardrail stops a reply?" or "what
  is left out?"; it answers them, and you check each answer against what you know.

Clarify the card on every question of the first reader that the card should answer, and
on every wrong answer of the second; a question on the how, which the engineers own, is
set aside. Then run a new round with fresh subagents. The test ends when the first reader
asks nothing the card should answer and the second answers everything right, or after
three rounds. The questions still open go to the requester with the draft, and any
answer of the last round that was still wrong is named before it.

Where you cannot start a subagent, skip reader testing and say so with the draft, so the
requester knows that check is theirs. The questions are only ever answered by a reader
who has the card alone: you know the sources and the conversation, and would answer right
on an unclear card.

## Sourced facts

- **Read each source whole**: a page together with its comments and
  discussions, a design frame together with its notes. Discussions often hold
  the latest decision, and some tools return them only through a separate call.
- **Every fact traces to a source**, in a card and in every message drafted for
  the team: a design file, a document, the code, or a decision the requester
  made in the conversation. A fact with no source becomes a question to the
  requester. An open gap is always better than a guess. When the requester does not
  know the answer, the question becomes an open point of the card, to settle in
  refinement.
- **When two sources disagree, ask which one wins**, and note the answer with the
  decisions behind the card.

## A card already in the tracker

Every change to a card that already exists in the tracker goes through this, however
small: a single criterion fixed on request as much as a rewrite in step 6.

- **Read the team's Definition of Ready again**, whole, and write the new text by it and
  by [One card](#one-card), even where the rest of the card follows another form.
- **Just before writing, read the card from the tracker with its last update.** When it
  changed since the session last read it, stop and show the requester what changed
  before writing anything.
- **Show the exact text that will replace the current one**, and write only after a yes
  to that text; a yes to a summary of the change is not it. A draft approved in step 5
  is that text, as long as it is the text written.

Done when the requester has said yes to the exact text, and the card read just before the
write matches the version that text was built on.

## Steps

**In a message to the requester, a card is named by its id and its title together**:
MOB-12 "Too many reset requests", never MOB-12 alone. Inside a card, [Words](#words)
says how another card is named.

1. **Read the sources and the current cards.** Find the team's Definition of Done
   and Definition of Ready through the team's settings, and read both whole, every
   time. Read the heavy sources, such as design files and long lists of cards,
   through a subagent that returns text only, and ask for an image at the smallest
   size that is still readable. Done when every source the requester named has been
   read and every card of the project that is not done is listed.
2. **Agree the scope, and where approved cards are kept.** Ask which cards the work
   may change, for example those with a given label. Changes reach only cards in
   scope that are not done. Ask too where the approved cards and the decisions
   behind them are saved until they reach the tracker, such as a page or a file the
   requester names. Done when the scope is a rule you can check card by card, and
   that place is named.
3. **Ask about the open decisions**, one question per message. Before the first one,
   when Matt Pocock's `grilling`, from `mattpocock-skills`, is in your skill list, load
   it and follow it to find the questions and their order, with one change: a single
   question per message, with its recommended answer, never a round of several. A point
   linked to the question, even on the same decision, waits for a message of its own:
   the question carries no second one beside it, and its recommended answer settles only
   what the question asks. A question resting on a mechanism, or on a term the
   requester has not used yet, explains it first in plain words with one concrete case:
   "if the guardrail fails, that is, the second model does not answer in time, what does
   the user see?" Done when every decision has an answer or is an open point of a card.
4. **Propose the slices, in order, then have them checked for thinner cuts.**
   Hand the slices and the sources to a subagent, asking of each one whether it
   splits into smaller slices that a person can still see working, and how.
   Bring each split it finds to the requester, one per message, and send the
   slices that result back to the same check. Then go through the existing cards
   one at a time: keep, rewrite, absorb into a slice, move to backlog, or cancel;
   a kept or rewritten card goes through the same check. A cancelled card gets a
   comment naming the card that absorbed it. Done when the check finds no
   further split the requester accepts, and every existing card has an approved
   fate.
5. **Draft one card per message**, and wait for approval. Before showing a draft, check
   it against the decisions behind it: it states the card's goal as they frame it, each
   decision is in the card or left out on purpose, every card outside the scope appears
   by its plain title, and no dependency is written in the text, since it goes in the
   tracker's relations. Then run [Reader testing](#reader-testing), and pass the draft
   through `humanizer` last, as One card says. Save it, and the decisions behind it, at
   once in the durable place the requester chose, marked not approved; show the first
   draft whole, and of a later one what changed. Done when every approved card is saved
   there, marked approved.
6. **Write to the tracker** only after an explicit yes to the write plan; choosing
   an option is not that yes. Before the batch, record id, status, labels and last
   update of every card outside the scope. Create the new cards first, then add the
   links between them, since a card has an id only once it exists. A card already in
   the tracker is changed as
   [A card already in the tracker](#a-card-already-in-the-tracker) says. After the first
   write, check whether the tracker changed anything by itself from the text: some
   trackers turn every card id or link in a description into a relation on the other
   card. Done when the record compared with the tracker shows every card outside the
   scope unchanged, or every difference has been reported to the requester.
7. **Hand over what the tracker's API cannot do**, such as a manual order, as a short
   list for the requester.
