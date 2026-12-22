---
name: writing-readable-text
description: >-
  Use when asked to write or rewrite a text for other people to read, such as a
  document, a page, a proposal or a message, or to make one readable, simpler or
  shorter for colleagues, in any language, including phrasings like "rendilo
  leggibile", "semplifica questo testo", "rendilo usabile dai miei colleghi", "scrivi
  un documento per il team", "riscrivi questa pagina per il team", "make it readable",
  "simplify this doc", "make it usable by my colleagues", or "rewrite this for the
  team". Also when another skill calls it on a text it writes. Not for a tracker card,
  a plan for solving a card, a pull request review or a reply to one, which other
  skills write.
---

# Writing Readable Text

A readable text is one its reader understands at the first read, in the time they have,
and that holds only what they need. This skill writes a new text and rewrites an
existing one, the requester's, a colleague's or your own, in any language and for any
destination. Its rules hold from the first draft, so the text never needs a second pass
to become readable.

The skill has two parts. [The text](#the-text) and [The steps](#the-steps) hold the
rules and checks, which any caller reuses. [Working with the
requester](#working-with-the-requester) holds only when the requester calls the skill
directly: a skill that calls this one keeps its own steps with the requester, as [When
another skill calls](#when-another-skill-calls) says.

## What the text is for

Three things set every rule below. Whoever calls the skill gives them:

- **the reader**: by default, a teammate who took no part in the discussion and reads
  the text's language as a second language, at B2 level;
- **the purpose**: what the reader must be able to do once they have read the text, such
  as deciding whether to approve a proposal, starting the work, or answering a question;
- **the reading time**: by default ten minutes for a document. A message's time comes
  from the request or from the caller. It is counted as words, 100 a minute unless the
  caller gives another rate.

**Without a purpose, ask the requester for it before anything else**, in one question
with your recommended answer, and write nothing until it comes: every fact is tested
against it, so a text written without one keeps everything.

## The text

### Facts

- **A fact earns its place by one test: the reader needs it for the purpose.** Whatever
  its source, the text before, an answer in the conversation, or your own reading of the
  code, a fact that fails leaves the text. A decision being taken, or a fact being true,
  is no reason to keep it. Test the list of facts before any sentence is written:
  cutting afterwards means rewriting.
- **A fact that leaves is never dropped silently.** It goes in the list of facts left
  out, as [Working with the requester](#working-with-the-requester) shows it, or back to
  the calling skill.
- **Each fact is written once, in one place.** Another place that needs it points to it
  by its name, "see Costs", rather than repeat it. A sentence that argues from a figure
  in a table names what it weighs, "the space it takes on the phone", without the figure
  again. A repetition stays only when it has a purpose, such as a short summary at the
  top.
- **Principles, and a number only once it is agreed.** No time estimate, threshold or
  count that nobody decided.
- **Later phases in generic words**, saying what is decided later, never detailed
  statements about work not designed yet.
- **A name that goes stale**, such as a file path, a type name, a commit or a test name,
  only when the purpose needs it. A diagram of the current state says it is today's
  example.
- **When two places disagree, ask which one holds**, and never choose alone.

### Form

- **A visual wins over text that says the same**, where the destination supports it: a
  flow or a decision with branches becomes a flow diagram, an exchange between parts a
  sequence diagram, a comparison or a list of items with the same attributes a table.
  Text stays where a visual would be no clearer. When a visual and a sentence say the
  same thing, the sentence goes.
- **One overview diagram per flow**, every box part of the flow: no box of rules hanging
  under it, no second diagram repeating part of the first.
- **Tables are small and grouped by subject**: short text in each cell, one item per row,
  full page width where the destination allows it. A table whose cells hold paragraphs is
  text in a grid; split it, or write it as text.
- **Open points are visible**, each a question understood alone, with what is known and
  the next step.
- **No collapsed sections**: nobody opens them. What the reader does not need leaves the
  text, as [Facts](#facts) says.

### Words

- **The text's language**: the one a calling skill names; otherwise a rewrite keeps the
  language the text has, and a new text takes the one the request names, or else the
  language of its sources. The language the request is written in names none.
- **B2 in the text's language**: sentences of at most 30 words that stay simple, common
  words, no idioms, no rare phrasal verbs, no figurative expressions. Two ideas may
  share a sentence when it stays simple. Technical terms, product names and code stay as
  they are. The grammar stays correct, with no mistake added on purpose.
- **Short means fewer things, never fewer words.** Never shorten by merging sentences:
  that is how a text loses B2.
- **Impersonal form**: no "I", "we", "you" or their equivalents. A person is named in the
  third person, "the user", or the sentence needs none, and an instruction is an
  imperative. A message sent in someone's name may say "I" and "you", never "we": "Can
  you review the proposal by Friday?". A text quoted word for word keeps its own.
- **No sentence about the text itself**, such as "this document describes", and none
  announcing what follows.
- **Short readable names, never codes** such as D1, P2 or "Level 1": a reader who meets
  a code has to look up what it stands for.
- **One name per concept and one meaning per word, with no glossary.** A term is
  explained in a short phrase where it first appears, and after that the word stands
  alone: "the spending limit, a monthly cap the person sets".

## The steps

Work on a file holding the text alone, in a temporary folder, never on the text's own
place: the source stays as it is until the requester's yes.

1. **Gather the facts and test each one**, as [Facts](#facts) says. Read the source
   whole, its comments included, since they often hold the latest decision. For a page
   on Notion, open [reference/notion.md](reference/notion.md) first: it says how to read
   and edit a page without losing its comments, and an edit made without it can detach
   them or fail on commented text.
2. **Place each fact once, and choose its form**: text, table or diagram, by
   [Form](#form). Duplicates leave here.
3. **Write the sentences**, by [Words](#words).
4. **The simulated read**, below.
5. **The check**, below, fixed and run again until it exits with 0.
6. **`humanizer`**, below.
7. **The check again**, where the text changed since the run that passed. What it finds
   now is fixed by splitting a sentence or by changing a word, with no second pass of
   `humanizer`.

**The text shown is the one the last run of the check passed**: any edit after that run,
by `humanizer` or by you, needs the check again.

### The simulated read

A fresh reader holds the text alone, without the sources or the conversation, as the
reader and with the purpose. **Give it the prompt of
[reference/reader-prompt.md](reference/reader-prompt.md), word for word**, filled in: a
prompt written on the spot drifts, and a reader with no limit asks for detail the
purpose does not need.

Start it as the `text-reader` subagent, `myai:text-reader` in Claude Code: it reads one
file and starts from a fraction of the context of a plain subagent. Where it is missing,
start a plain subagent with the same prompt, on a smaller model such as Sonnet where you
can choose one. **Start it in the foreground and wait for its answer** before the next
step.

Then fix the text:

- **Change a sentence already there before adding one.** A new sentence comes only when
  none covers the point: answering every question with new text is how a text doubles.
- **A question reaches the text only by the test on facts.** A question on detail the
  purpose does not need is set aside, whatever the reader asked.
- **A concept with two names gets one**, and a sentence the reader found hard is
  rewritten by [Words](#words).

One round. A second round, with a fresh reader, only when the fixes added a fact or
moved one. Where no subagent can be started, skip the read and say so with the text, so
the requester knows that check is theirs.

### The check

```
node <this skill's folder>/scripts/check-text.mts <text file> [reading time in minutes] [words a minute]
```

It prints the word count and the minutes it takes to read, marked when it is over the
reading time, ten minutes and 100 words a minute when none is given, then one line per
sentence over 30 words, sentence repeated, dash used as an aside, and series of codes
standing for names. A file ending in `.html` is read as a browser shows it: the text
inside `<main>`, or the whole body where there is none, leaving out diagrams (`<svg>`),
blocks of code (`<pre>`), scripts and styles, and counting the code within a sentence
and what a collapsed part holds; it also prints the
words of each `<h2>` section, to show where to cut. It exits with 0 when nothing breaks a
rule, 1 when something does, and 2 when it could not run. Tables count towards the
reading time; diagrams and code do not. A quoted message counts towards the reading
time, but neither towards a sentence's length nor as a repeat, and the cells of one
table column are not compared with each other, since a column repeats its values on
purpose.

- **Fix what it reports and run it again until it exits with 0.**
- **A count over the reading time breaks no rule.** First take out what fails the test
  on facts; a text still over goes to the requester with its count, and the requester
  decides whether it stays longer.
- **Where Node is missing or older than 22.18**, say so and ask to install it, and until
  then measure the text by eye and say so with the text.

The check reads what holds in any language. "I", "we", "you" and their equivalents, time
estimates and sentences that are not simple are yours, the reader's and `humanizer`'s to
find.

### humanizer

Where blader's `humanizer` is installed, invoke it on the text, every draft, even when it
was loaded earlier in the conversation: its patterns applied from memory do not count.
Keep every fact, link, table and diagram as they are. Where it is missing, say so with
the text.

## Working with the requester

Only when the requester calls the skill directly.

- **No outline is shown**: the facts are listed and tested for yourself, and the
  requester reads only the result.
- **The message opens with the facts left out**, before anything else: a bold title in
  the conversation's language with their count, such as "**Lasciati fuori (3)**", then
  one line per fact saying what it is and why it is out, in a few words each: "file
  names: only the builder needs them". **Count the words of every line before sending:
  at most 12**, since the requester reads the list first and has little time. No list
  when nothing is left out.
- **Then the text.** A new text is shown whole. A rewrite is shown as a short account of
  what changed, which parts became visuals, what was rewritten, which duplicates left and
  which stayed on purpose, with the path of the file holding the new text and its word
  count.
- **Two versions side by side only for a choice of form that is the requester's**, such
  as a table in two orientations, or a new diagram beside the old one before the old one
  goes.
- **A page's comments are handled one by one**, each reported in one line: what it asked
  and what changed.
- **A second text for another reader**, such as how to build it for whoever implements,
  is written only when the requester proposes or accepts it, by these same rules with its
  own reader and purpose.
- **The text is written back to its place only after the requester's yes** to that text.
  Just before writing, read the place again: when it changed since you read it, stop and
  show the requester what changed.

## When another skill calls

The calling skill gives the reader, the purpose, the reading time and the text's
language, and this skill applies [The text](#the-text) and [The steps](#the-steps) to
the text the caller writes:

- **A rule of the caller's own wins only where the caller names it**, with the rule of
  this skill it replaces: replies written in the first person against the impersonal
  form, a format's fixed words such as a section title. Every rule it does not name
  holds.
- **Where the caller has readers of its own**, the simulated read runs in each of the
  caller's rounds beside the readers it keeps, and the caller's rules on rounds hold.
- **The facts left out go back to the caller** as a list, one line each. What the
  requester sees, when, and where the text is written stay the caller's.

## Red flags

| Thought | Reality |
| --- | --- |
| "Every fact is true, so every fact stays" | A fact stays only when the reader needs it for the purpose. |
| "I'll trim the text once it is written" | The test runs on the list of facts, before any sentence. |
| "I'll put the details in a collapsed section" | Nobody opens it. The fact leaves the text and goes in the list left out. |
| "Two sentences into one makes it shorter" | Short means fewer things. Merging sentences loses B2. |
| "The reader asked, so the text answers" | A question reaches the text only by the test on facts. |
| "The table and the sentence both help" | The same fact lives in one place, and the visual wins. |
| "D1 is shorter than its name" | The reader has to look the code up. Give a short name. |
| "These two places disagree; the newer one is surely right" | Ask which one holds. |
| "This fact needs a longer line in the list left out" | At most 12 words a line: what it is and why it is out. |
| "`humanizer` only reworded it, no need to check again" | The text shown is the one the last check passed. |
| "The source is open, I'll write the new text straight into it" | The source changes only after the requester's yes. |
