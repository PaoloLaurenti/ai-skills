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
correct what changed. Whatever it lacks is asked, and the answer added to it. It keeps
where each Definition lives, never its text: step 1 reads both again from there for
every card.

**A setting the file lacks may be looked for in a source**, such as the Definition of
Ready on the team's wiki, but what is found is a proposal, never the requester's answer:

- **Show each one with its source, marked not confirmed**: "the cards' language,
  English: from the Definition of Ready, not confirmed". Never show it as a setting
  already known.
- **A setting only deduced, with no source that states it, is asked**, the deduction as
  the recommended answer: "Which team? Tech, since the Definition of Ready speaks of
  Engineering cards." A fact with no source is a question.
- **The requester confirms or corrects them in one message, before the first outline**,
  and only then are they written to the file.
- **Then say in one line where they were noted.** When the file could not be written,
  as in a chat whose sandbox keeps nothing, say so, and that they will be asked again
  next time.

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
  card's body, in the section that states it.
- **Every scenario has a home** somewhere in the set: happy path, errors,
  exceptions, validations and edge cases.

## One card

**A card is the simplest text that keeps two things whole**: a person who did not plan
it understands it at first read, and it holds every fact the engineers need, or the link
to it. When simple and short clash, simple wins.

- **Simple means B2 in the cards' language**: one rule per sentence, sentences of at
  most 20 words, no semicolon between two rules, no idioms such as "too mixed to tell".
- **Short means fewer things, never fewer words**: nothing said twice, nothing the
  engineers do not need, no detail a linked source already holds. Never shorten by
  merging sentences: that is how a card loses B2. A fact with no source to link stays in
  the card.
- **A fact earns its place by one test: the team needs it to start the work.** Whatever
  its source, an answer in this conversation, the card before, or your own reading of
  the code, a fact that fails stays out, left to the team's refinement or to whoever
  builds the card. A decision being taken is no reason to write it in the card.
- **At most 400 words, about one screen**, as the check counts them. Over it, first take
  out what fails the test above; a card still over goes to the requester with its word
  count, and the requester decides whether it stays longer.

Where blader's `humanizer` is installed, invoke it for every draft, again for a draft
rewritten after a correction, even when it was loaded earlier in the conversation, and
for every message drafted for the team: its patterns applied from memory do not count.
Keep the card's sections, links and the form of its acceptance criteria as they are.
Step 5 sets its place among the checks of a draft.

### Its structure

**The team's Definition of Ready sets the sections**, in its order, and how each one is
filled: this skill holds no template of its own. Step 1 reads it again from its source
for every card. A section with no instructions is a question to the requester.

Where the team has no Definition of Ready, or one that sets no sections, ask the
requester for the sections before the first outline. Use them for the cards of this
request, keep them in no file, and never fill the gap with sections of your own.

The rules of this skill speak of the role a section plays, never of its name. The
outline names the section that takes each role, so the requester can correct it. A role
the Definition of Ready gives no section stays out of the card, unless the requester
gives it one:

- **the outcome**: one sentence stating what the title names, such as "A guardrail, a
  second model that reads each reply, stops an unsafe one before it reaches the
  person."
- **what a person does and sees** once the card is done, told as they experience it,
  without the detail of the rules;
- **the reason** for the slice;
- **the rules of the mechanism** the card rests on, only when the engineers need it
  explained, such as how a session stays alive: a link to the document that explains
  it, rather than a copy, or plain words where none does. They come before the criteria,
  which build on them, and sit in the notes under a lead of their own where no section
  takes this role;
- **the acceptance criteria**;
- **the open points**, on a skeleton card only, see below;
- **the notes**: design references, architecture constraints, links to sources, and the
  technical term behind a word of the screen, grouped under short bold leads, one
  subject each. They add only what the criteria cannot say: the demo a criterion's
  Given already sets up is not described again;
- **what is left out**: each item names the card that takes it, when one exists.

**Each fact is written once, in the section that holds its role**, and another section
points to it, such as "see Notes", rather than repeat it. A section the Definition of
Ready adds owns only what its instructions say: a section of Definition of Done
exceptions names the point skipped and why, never a copy of the Definition of Done.

### Acceptance criteria

- **Form**: the one the Definition of Ready sets. Whatever the form, each criterion
  names its actor, "a user", qualified when it matters: "a new user", "a returning
  user", "a signed-in user". "I" always has its actor before it, as in "As a user, when
  I …", and a criterion never opens on "When I". In a form with no actor of its own,
  such as Given, When, Then, every clause names its actor in the third person: "When the
  user taps …, Then the user sees …". Where the Definition of Ready sets no form, each
  criterion is one sentence naming the actor, the action and what the actor sees. The
  system is named as the team names it, such as the app or the assistant.
- **A criterion starts from the situation of its actor**, whoever it is, in its Given or
  in the actor's qualifier: "Given a conversation in Italian", "Given the assistant has
  replied twice in English", "As a user whose first reply the guardrail stopped". Where
  the demo runs, the sandbox or a test account, goes in the notes.
- **A criterion is a concrete example that shows a rule**, without restating it. A rule
  another card owns is linked, never shown again with a criterion.
- **They are the demo.** Each one describes what a person does on the product and
  what they see, never the internals. A check that nobody can show in a demo, such
  as data staying out of a phone backup, moves to the notes as something the code
  review verifies.
- **Leave out what the team's Definition of Done already asks for**, such as
  automated tests and reviews. A non-functional requirement appears only when
  it is specific to this card. A card names a point of the Definition of Done
  only to skip it, saying which and why, where the Definition of Done allows it.

### Words

- **What a person does and sees, and the acceptance criteria, use the words of the
  screen**: "the sign-in page that opens over the app", rather than the component that
  shows it. The technical term goes in the notes.
- **Use the team's own names** for environments, systems and roles, as the
  requester uses them.
- **State the what and the why; the engineers own the how.** Name a constraint when
  it binds, such as a security rule or an existing endpoint, and leave out the
  implementation step that satisfies it. A line that decides how to build, such as an
  answer format, an internal retry count, a trace span, a client or a code folder, is
  removed rather than clarified, unless it is a binding constraint with a source.
- **A card states the requirement.** Who decided it, and when, stays with the decisions
  behind the card; the notes link the source of a fact, not its author.
- **A card holds no text about the team's process**: no refinement session, no "the team
  decides", no step of the Definition of Ready. How the team discusses and approves a
  card is the process the Definition of Ready already describes.
- **Examples are in the cards' language**, quoted messages and replies included: a
  message the person writes and a reply the assistant generates are translated, and
  the original is not quoted beside them: the linked source holds it. An example whose
  point is its own language, such as a message in Italian that must get
  an Italian reply, keeps that language, and so does a fixed text the product always
  shows in the same words, such as a fixed reply.
- **Each component the card names has one word**, the one the team uses. The first time
  the card uses it, a short line says what it is, and after that the word stands alone:
  "a guardrail, a second model that reads each reply and decides whether it passes".
- **Plain language at B2 level, as [One card](#one-card) measures it**, in the cards'
  language from the team's settings: grammatical sentences, one term per concept.
- **A reference to another card is a link whose text is that card's title.**
- **A reference to a card outside the scope is its plain title**, with no link
  and no id: some trackers turn a link or an id into a change on the card it
  names.

### Skeleton card

When decisions are missing, write a skeleton: the sections of the card's structure
that can be filled so far, and its open points, a table with the columns `#`,
`Question`, `Who decides`, in the section the Definition of Ready gives them, or last
where it gives none. It goes in the not-ready status from the team's settings.

- **An open point explains itself.** Its question says what would change and what it
  would cost, so a reader understands it from the table alone, without another section:
  "Turn the option on, so that an older server starts on a database with a newer
  migration? It risks a crash on a column the old code does not know." The open points
  are what the card still needs, so no sentence elsewhere says what moves it to ready.
- **Who decides is a role or a person**, never the meeting where it is decided: "the
  backend lead", not "the team, in refinement".

### Reader testing

It checks every draft before the requester sees it, and you act on what it finds alone.
It starts only after the requester's yes to the outline, as step 5 says. Each round has three fresh readers, each holding the card alone, without the sources or
the conversation. **Give each reader its prompt from
[reference/reader-prompts.md](reference/reader-prompts.md), word for word**, with the
card's path: a prompt written on the spot drifts from round to round, and a reader with
no limit asks about the tests and reviews the Definition of Done already covers.

- **The first reader asks.** It returns the questions it would put to a colleague, each
  marked "card" or "engineers", and every phrase it finds unclear, ambiguous or
  contradictory.
- **The second reader answers.** Write five questions an engineer picking up the card
  would ask, inside the card's goal, at least one on what is left out, such as "what
  does the user see when the guardrail stops a reply?"; it answers them, and you check
  each answer against what you know.
- **The third reader pushes the other way.** Both other readers ask for more, and this
  one asks for less: it lists every sentence above B2, every fact said in more than one
  section, every line the engineers do not need, and every line that decides how to
  build.

Start each reader as the `card-reader` subagent, `myai:card-reader` in Claude Code: it
reads one file and starts from a fraction of the context of a plain subagent. Where it
is missing, start a plain subagent with the same prompt, on a smaller model such as
Sonnet where you can choose one. **Wait for the three readers of a round**: start them in
the foreground, never in the background, and fix the card once all three have answered.

Then fix the card:

- **Change a sentence already there before adding one.** A new sentence comes only when
  no sentence covers the point: answering every reader with new text is how a card
  doubles in length.
- **A question reaches the card only when the team needs its answer to start the
  work**, by [One card](#one-card)'s test. A question marked "engineers", one on internal
  mechanics, and a definition or a case at the edge the team does not need are set
  aside, whatever the reader marked.
- **Every finding of the third reader is followed**, unless the requester decided
  otherwise: a fact said twice is written once, a sentence above B2 is rewritten by One
  card's measure, and a line the engineers do not need, or one that decides how to
  build, as [Words](#words) says, is removed.
- **A wrong answer of the second reader is fixed when its question sits inside the
  card's goal**; outside it, the question is set aside.

Then run a new round with fresh readers. The test ends when none of the three finds
anything to fix, or after three rounds. The questions still open go to the requester
with the draft, and any answer of the last round that was still wrong is named before it.

After a correction from the requester, the readers still hold the whole card but look at
the sections that changed: the first asks only about them, the five questions are only
on them, and the third checks the level only there while it still looks for a fact said
twice in the whole card, since a correction can repeat something said elsewhere.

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
  refinement. No other section states or implies an answer to it, the one you
  recommended included.
- **When two sources disagree, ask which one wins**, and note the answer with the
  decisions behind the card.

## A card already in the tracker

Every change to a card that already exists in the tracker goes through this, however
small: a single criterion fixed on request as much as a rewrite in step 6.

- **Test each finding against the card's goal** before proposing it, as step 3 says.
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
   question per message, with its recommended answer, never a round of several. Before a
   finding becomes a question or a proposal, test it against the card's goal: one that
   deepens a part the card uses only as an example, such as the single rule a new
   mechanism starts with, is proposed for what the card leaves out, and the message says so. A point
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
5. **Show the outline first, then draft one card per message**, and wait for approval.
   Before the first draft of a card written or rewritten whole, a card already in the
   tracker and a draft the requester brings to be reviewed included, the message to the
   requester is its outline: per section, the role it takes and the facts it will hold,
   one per line, as notes in the language of the conversation rather than the card's own
   sentences, such as "criteria: tapping 'Forgot password?' opens the email page". Every
   fact on it has passed [One card](#one-card)'s test, and the outline ends with an
   estimate of the card's words against its 400. **A request to
   write the card is not a yes to the outline**, however it is worded, even "write it"
   with no decision left: write the draft only after a yes to the outline itself, since
   readers polishing sentences the requester then cuts is effort lost. A change to part
   of a card, such as one criterion fixed on request, needs no outline. Check the draft
   against the decisions behind it: it states the card's goal as they frame it, each
   decision is in the card or left out on purpose, every card outside the scope appears
   by its plain title, and no dependency is written in the text, since it goes in the
   tracker's relations. Then, on a file holding the card alone, in a temporary folder, each
   paragraph and list item on one line, as the tracker shows it:
   1. [Reader testing](#reader-testing);
   2. the rewrite by [One card](#one-card)'s two rules, simple first, since what the
      readers asked for came in as new text;
   3. the check, `node <this skill's folder>/scripts/check-card.mts <card file>`, fixed
      and run again until it exits with 0. It prints the word count, marked when it is
      over 400, then one line per sentence over 20 words, semicolon, or sentence
      repeated across sections; status 2 means the check could not run. Where Node is missing or older than 22.18, say
      so and ask to install it, and until then measure the card by eye and say so with
      the draft;
   4. `humanizer`, as One card says;
   5. the check again, where the card changed since the run that passed. What it finds
      now is fixed by splitting a sentence or removing a semicolon, with no second pass
      of `humanizer`.

   **The draft shown is the text the last run of the check passed with 0**: any edit
   after that run, by `humanizer` or by you, needs the check again, and a card nothing
   changed since that run needs none. The readers and `humanizer` judge a sentence by
   eye, and only the check measures it. Save the draft, and the decisions behind it, at once in the durable place the
   requester chose, marked not approved. Show the first draft whole, and of a later one
   what changed, each with the word count the check printed. Done when every approved
   card is saved there, marked approved.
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
