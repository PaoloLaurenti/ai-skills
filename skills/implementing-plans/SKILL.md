---
name: implementing-plans
description: >-
  Use when asked to implement a tracker card, or the plan approved for it, up to its
  pull request, or to carry such work on, including phrasings like "implementa la card
  ENG-123", "implementa il piano", "il piano è approvato, procedi", "costruisci la card
  dal suo piano", "porta il piano fino alla pull request approvata", "implement this
  card", "implement the approved plan", "build this card from its plan", or "the plan is
  approved, go ahead". Not for writing or revising the plan, which planning-cards does,
  nor for a step-by-step task list written for whoever writes the code, which
  superpowers' executing-plans runs, nor for a change with no card and no plan.
---

# Implementing Plans

The plan says how a card will be solved, and the team has agreed on it. This skill takes
it from there to an approved pull request. The requester answers the questions at the
start, gives **one yes**, and is then asked only what is theirs to decide.

**The goal is the review bot's approval in the fewest rounds, the first review being the
target.** Everything the bot could raise that can be found earlier is found earlier: in
the check of the plan, while the code is written, or in the local review. A bot tends to
show one class of problem at each review, so every class left to it is one more round,
and a conflict that is a sentence before the code is several commits after it. When a
choice in this work is between a cheaper local step and one round fewer, take the round
fewer.

## The skills it works through

- **`orchestrating-work-through-subagents`**, named
  `myai:orchestrating-work-through-subagents` where this repo is loaded as a Claude Code
  plugin. **REQUIRED SUB-SKILL:** load it before step 2, however small the card. This
  skill says what the steps are; that one says how they are handed out, checked and
  recorded. One rule here wins over it: [the check of the plan](#2-check-the-plan-before-any-code)
  starts before the yes, since it leaves the repository as it is and what it finds becomes
  questions.
- **`developing-with-tdd`**, `myai:developing-with-tdd` in the plugin. Every brief that
  adds or changes behaviour asks for it **without stops**. What it still stops on comes
  back to you in the subagent's report.
- **`writing-readable-text`**, `myai:writing-readable-text` in the plugin, for
  [every text a person reads](#texts-for-people), and **`writing-cards`**, for the cards born
  from the work.

Where one of the first two is not installed, say so and ask to install it. Where one of
the others is missing, go on and say so in the report.

## What the project decides

The project's own guides say where a plan lives and what happens to it once approved,
how branches, commits and pull requests are made, who reviews and what counts as an
approval, how the tests run, and what "done" means. **Read them first: they win over
every default below.**

What neither the guides nor the requester's instruction files say, and the work needs,
is asked in step 3, with a proposal of the file to write the answer in, so the next run
does not ask again. This skill keeps no settings of its own.

**The change follows every guide the repository gives to agents for the code it touches,
with no exception.** The guides are the instruction files, such as `AGENTS.md` and
`CLAUDE.md`, at the root and in the packages and areas of code the change modifies, the
documents they point at for that code, the project's own skills and reviewers that apply
to it, the review bot's instructions, the definition of done and the pull request
template. The guides of a package the change leaves alone stay closed, by you and by every
subagent. Step 2 lists them in a file beside the progress file, the **list of guides**.
When the work reaches a package the list does not cover, its guides are added and read
before its code is changed.

**Whoever writes and whoever reviews reads every guide on that list, whole, to the last
line, before starting**. The list goes under "Read first" in each brief, a section named
under "Constraints" never stands in for the whole file, and the report names each guide
read. One left out or read in part sends the task back. A rule that cannot be followed is
a question to the requester, never a silent exception.

Where the guides are silent, these hold:

- **A git worktree** from the default branch, on a branch with a short name that carries
  the card's id and no person's name.
- **One commit for each cycle of TDD.** A subject says what the commit changes, and never
  names a review, a reviewer or feedback. Read the subjects before each push, while
  rewriting them is still local.
- **Documentation changes only where the change made it false.**
- **Secret files are the requester's.** They fill and empty them in person; no agent
  reads or writes one. Tests take the project's template, and a token they need comes
  from a tool already signed in, as an environment variable.
- **A failing check the change did not cause** is run on the default branch to prove it,
  then reported, and the work goes on.
- **The tests of a worktree run apart from the requester's own containers.** Where the
  project uses containers and has no recipe for it, the brief points at
  [reference/isolated-tests.md](reference/isolated-tests.md).

## Steps

A step with nothing in it, such as no check to make by hand, is skipped, and the next
message to the requester says so. No step is skipped because the card is small.

### 1. Find the plan

Look where the request, the card and the project's guides point.

- **There is none**: say so, ask whether to write it with `planning-cards`, and stop. If
  the requester wants the card built without a plan, this skill ends there.
- **There is one**: ask whether it has been approved, unless the request already says so.
  A plan not approved goes back to `planning-cards`.

Done when the requester's own words say that this plan is approved.

### 2. Check the plan before any code

One subagent that changes nothing in the repository gets the plan, the card, and the path of
[reference/plan-check.md](reference/plan-check.md), whose instructions it follows. It
writes the list of guides, compares the plan with them and with the code as it is today,
and lists the open pull requests on the same files. It also writes down **what the review
bot looks for**: its instructions, what it needs in order to approve, and the classes of
problem it raised on recent pull requests. Writers and reviewers get that too.

Done when the list of guides is complete, what the bot looks for is written down, each
tool, package, dependency and public item of the plan has the rule that speaks of it, and
every conflict is a question for step 3.

### 3. Ask, then get one yes

**Every question that can be asked now goes in one message**, numbered, each with its
facts and your recommended answer, so that a yes accepts them all. A question that hangs
on another's answer waits for the next round. Where `grilling`, from `mattpocock-skills`,
is in your skill list, load it for the rounds. The questions are about this card:

- the conflicts found in step 2;
- acceptance criteria that leave out the main path, the errors or the edge cases;
- problems noticed outside the card;
- what the project does not say;
- [the split](#one-pull-request-or-more), only when one of its three cases holds.

The last round is the opening message of `orchestrating-work-through-subagents`. Its
tasks are the steps below and its list of tests comes from the plan. Its permissions are
these, for the branches it names: commits, pushes, forced pushes after a rebase, pull
requests, their exit from the draft, the answers to the review bot and, on a split, the
merge of the partial pull requests into the card's branch.

**Merging into the default branch and writing to a colleague are never in that list.**
They stay the requester's.

**The progress file opens with the names of both skills**, this one and the orchestrating
one, and its "Next" gives the step of this list the work is at. A session that picks the
work up from it loads both.

Done when every question has an answer in words and the opening message has its yes.

### 4. Write the code

Where the project keeps a copy of the plan in the repository, a second subagent compares
the copy with the approved original, now and again before step 7.

Every subagent that writes gets the path of [the log of choices](#the-log-of-choices) and
adds to it while it works. Before handing the code over, it holds its own change against
each guide on the list and each class the bot looks for, and fixes what it finds: the
local review is there for what escapes, not for what was put off. The guide to the checks
by hand is started now too, so that a check that needs a deploy is known early.

The documents the change makes false are corrected in this step, so that the reviewers read
them: the ones for people [through `writing-readable-text`](#texts-for-people).

Done when every test the plan asks for exists and passes, the project's own checks pass, and
no document says what is no longer true.

### 5. Review it locally

**Five reviewers in parallel, each with one question, before every pull request leaves
the draft**, whatever its size. Each reads the whole change of that pull request, never
one package of it.

| Reviewer | Question | Instructions |
| --- | --- | --- |
| the plan | Is the plan built whole, and is every difference from it recorded, true and in the right list? | [reference/reviewer-plan.md](reference/reviewer-plan.md) |
| the rules | Does the change follow every rule of every guide, new tools and dependencies first? | [reference/reviewer-rules.md](reference/reviewer-rules.md) |
| the names | Does every name the change adds follow the naming guide? | [reference/reviewer-names.md](reference/reviewer-names.md) |
| the edges | What happens with each kind of bad input, and on a small screen with the largest text? | [reference/reviewer-edges.md](reference/reviewer-edges.md) |
| the code | Is the logic right, and would the tests notice if it were not? | the project's own reviewer, or [reference/reviewer-code.md](reference/reviewer-code.md) where it has none |

Each brief gives the path of the instructions, the list of guides, what the bot looks for,
the command that shows the change, and the paths of the card, the plan and the log. **A
class the bot looks for that none of the five questions covers is added to the brief of
the closest one.** The brief asks for every finding, nits included, each with its file and
line, the rule or the scenario behind it, a proposed fix, and "sure" or "doubtful".

Then, in this order:

1. **One subagent checks every finding**, the doubtful ones included, and answers "holds"
   or "does not hold", with the proof.
2. **Those that hold are fixed together**, nits included, and also where the problem was
   there before, on code the change touches. One the review bot could raise, and whose fix
   changes no behaviour, such as a missing test, is fixed even when neither the card nor the
   plan asks for it: left for the bot, it is a round. Those that do not hold are dropped,
   and their proof is noted.
3. **The requester is asked only about one that holds** and whose fix would change
   behaviour, or that you advise against fixing. It is a question, never a note in the
   report.
4. **One reviewer reads the fixes alone**, with the instructions of the reviewer of the
   code. It gets no list of what was dropped, since your reasons would lead its reading.
   What it finds goes through the same order, at most three times.

Done when a reading of the fixes finds nothing that holds, or after the third. What is
still open then goes to the requester.

### 6. Make the checks by hand

Have subagents make those they can, such as on a simulator or against a local server.
Ask the requester for the others in one message with the guide: what to prepare, what to
do, what must be seen. Record the date, the device and what was seen, and claim nothing
beyond it. A check possible only after a deploy is named in the description.

Done when each check has a result or a line that says why it has to wait.

### 7. Take the pull request out of the draft

**The description gives the review bot everything it needs to approve.** The brief of
whoever writes it has it [load `writing-readable-text`](#texts-for-people). It follows the
repository's template: every section, in its order, filled in as the template asks. Where
there is none, **open [reference/pull-request.md](reference/pull-request.md)**: it holds
the shape. Either way it answers, before they are asked, the questions the change raises:

- how each acceptance criterion is met, and which test shows it;
- the [refinements](#the-log-of-choices) a reader of the plan would notice, **each with the
  reason the log gives**: what was done, told without why, is a question left to the bot;
- the deviations, if any, each with its reason and the fact that it was agreed;
- which checks by hand were made, and which wait for a deploy;
- which files are too large for the diff, and that they can be read whole on the branch.

Every sentence is true of the change as it stands. What is missing is said, never left for
the bot to find.

**Then rehearse the bot's review**, with the pull request still a draft. One new subagent
gets the path of [reference/rehearsal.md](reference/rehearsal.md), the list of guides,
what the bot looks for, the card, the plan, the description and the whole change, and
nothing of what the local review found. It answers whether it would approve, and what
stops it. Its findings go through the order of step 5. With no review bot it stands in for
the colleague who reviews.

Where the project's guides do not say when the draft opens, it opens after step 5, so
that CI and the bot see code already reviewed.

On a split, each partial pull request goes through steps 5 to 8, and once approved with
its checks passing it is merged into the card's branch. The last one, which brings the
card into the default branch, goes through the same steps with the whole change.

Done when every reason not to approve has been settled, in the code or in the description.

### 8. Answer the review bot

**At most three full rounds, a round being a review and the fixes that follow it.** The
bot then reads the change a fourth time. With no approval, stop, and tell the requester
in a few lines what is still open, why, and what you recommend.

In each round:

- a subagent checks each finding as in step 5. An example can be wrong while its finding
  is right: the answer says both;
- **the same class of problem is looked for in the whole change**, not only where the bot
  saw it;
- the fixes are read as in step 5, then go out in one push, with the description brought
  in line with them;
- each answer says in two to four sentences what was checked, what changed and in which
  commit.

A review with nothing open that asks for a person's judgement ends the rounds, unless
what it names can be fixed.

**With no review bot**, the work ends when the automatic checks pass and the pull request
is out of the draft.

### 9. Stop at the approval, and report

**After the approval nothing is pushed**, since in many projects a push drops it. Before
the report, fetch the default branch and read the checks again. When that branch has moved
on, or a check has failed, say so and wait.

**One short message**, holding only what the card, the plan and the conversation do not
already say. An empty part is left out:

- the pull requests, each with its link and its state;
- the deviations from the plan, each already agreed, and the refinements worth a look;
- when a colleague must still approve, the list of their files, the ones that deserve
  care first, ready for the requester to send;
- the checks that wait for a deploy;
- **the cards born from the work**: the title and one line for each, with the path of its
  draft. A subagent first searches the tracker for a card that already covers it, then
  writes the draft with `writing-cards`, in a file and never in the tracker. **They are
  created only after the requester's yes**, given after this message;
- the commands that remove the worktree and what the tests left. They run on request.

## One pull request, or more

One pull request is the rule. A split is proposed only in three cases:

- **the review bot could not read the whole change.** Take its limit from the project's
  guides, its documentation or the files it skipped in earlier pull requests. On one
  repository a bot skipped none up to about 300,000 characters of diff, and always some
  from about 350,000;
- **the changes that need a code owner's review can be set apart** from those that do not;
- **the plan describes a split.**

**It is always a choice between two**: without the split, and with it, saying what each
pull request holds and in what order they merge, with the cost of each. When the plan
describes the split, recommend it. When the change outgrows the bot's limit halfway, put
the same choice then.

## Texts for people

**Every text for people that the work writes or changes goes through
`writing-readable-text`**: the pull request's description, a README, the documentation, the
guide to the checks by hand. Files for agents do not: `AGENTS.md`, `CLAUDE.md`, a skill, a
brief, the progress file, the log.

The brief of the subagent that writes the text **has it load that skill**, and gives what the
skill asks of its caller:

- **the reader, the purpose, the reading time and the language**, from the project's guides
  where they say. For the description: whoever reviews, to decide whether to approve;
- **what wins over that skill's rules**: the project's own guides and the fixed words of its
  template;
- **only what the change touches**, in a document that exists: the sentences it makes false
  and the ones it adds. The rest stays as it is, however hard to read, since a rewrite nobody
  asked for fills the pull request with lines to review;
- **no yes to wait for**: the one given at the start covers these texts.

The facts it leaves out come back in the report, and one a reviewer needs goes back in.

## The log of choices

One file beside the progress file, a line for each entry, **written the moment the choice
is made**, with the sentence of the plan it rests on. Two lists, never mixed:

- **refinements**: how the plan was carried out, with no structural change. They settle
  what the plan left open, or build it in another way than its text, such as a different
  division into modules. Say what the plan sets, what was built, and why it is the right
  way to build it: the guide, the code or the measure behind it;
- **deviations**: a **structural change** to what the plan defines. Structural means
  a behaviour, a public contract, stored data or a dependency, and nothing else. **Each one
  goes to the requester before it is built**, and enters the list with their yes.

Only a structural change is called a deviation: a refinement worded as "the plan says X,
the code does Y" reads as a broken decision, and costs a round. The other way round is
worse. A structural change never goes down as a refinement, and a refinement whose result
differs from the plan's text says so in its reason. When in doubt whether one of
those four changes, ask.

At the end the log goes where the project asks for it, otherwise into the pull request's
description.

## When the plan is wrong

- **On an internal detail**, such as a private type, a name or how the code
  is divided, the project's rule or the code wins, and the log gets a refinement.
- **When the change would be structural**, ask, with the facts and a recommendation, and
  leave what depends on it undone. With the yes, the log gets a deviation.
- **The plan itself changes only after the requester's yes**, in the way the project's
  guides give.

## Red flags

| Thought | Reality |
| --- | --- |
| "The card is small, I'll write it myself." | One road for every size. Subagents write it, and five reviewers read it. |
| "The bot will tell us if something is wrong." | Each thing it tells is a round. Look for it now. |
| "This guide is long, the section on tests is enough." | Every guide, whole. The rule that was skipped is the one the bot quotes. |
| "It is structural, but I'll word it as a refinement." | It goes to the requester, before it is built. |
| "The plan is approved, so it follows the rules." | Nobody may have held it against them. Check it before the code. |
| "It touches three packages, so three pull requests." | One, unless one of the three cases holds, and then it is the requester's choice. |
| "I'll fill the log in at the end." | The reason is lost by then. Write the line now. |
| "This finding was there before us." | On code the change touches, it is fixed. |
| "This finding holds, but I'd leave it: a note in the report will do." | It is a question to the requester. |
| "It is one line of the README, I'll just write it." | A person reads it. Its brief loads `writing-readable-text`, for that line alone. |
| "The bot named one file, I'll fix that one." | Look for the same class in the whole change. |
| "One more push and it will surely approve." | After three rounds and a fourth reading, stop. |
| "It is approved, I'll just fix this typo." | A push can drop the approval. Say it, and wait. |
| "The follow-up is obvious, I'll open the card." | A draft first. The requester reads it, then says yes. |
