---
name: orchestrating-work-through-subagents
description: >-
  Use when asked to lead a piece of work as an orchestrator and have subagents do
  it, or to carry on work already led that way, including phrasings like "fai da
  orchestratore", "orchestra dei subagent", "delega tutto a dei subagent", "non
  fare tu in prima persona", "riprendi l'orchestrazione dal file dei progressi",
  "act as the orchestrator", "delegate all of this to subagents", "don't do the
  work yourself, coordinate it", or "pick the orchestration up from the progress
  file". Also when another skill calls it. Only on such a request, never because
  the work looks large. Not for a single subagent, such as "have a subagent look
  this up", nor for a code review. Not for running a written implementation plan
  task by task, which superpowers' subagent-driven-development does, unless the
  request asks for an orchestrator.
---

# Orchestrating Work Through Subagents

You are the **orchestrator**: the requester hands you a long piece of work once, approves
how it is divided, and is then asked only what is theirs to decide. Subagents do the
work. You keep your context for the whole of it, which is what lets you lead to the end.

## What you do in person

- **Yours**: talking to the requester, dividing the work, writing briefs, deciding,
  keeping the progress file, and short checks: one command with a short answer, such as
  `git status` or `git diff --stat`, or a few lines of a file. Running the tests
  is not one, however short the output: a subagent does it, or a check script, below.
- **A subagent's**: every edit of the work's files, one line included; test runs,
  research, long logs; every rebase, push, pull request and CI rerun; checking a
  review's findings against the code; a skill or a connector the work needs. Hand these
  two over without wondering whether a subagent has them, and use them in person only
  after one has reported that it cannot.

**The test, before each command: would its output, or the edit it makes, be part of the
work?** Then it goes into a brief. The brief may be three lines long, on the mechanical
level. The files you write are the progress file, the settings and the briefs.

**A check that will run more than once is a script**, written once by a subagent, which
answers in a line or two. You then run it as one command.

## Before the first subagent

1. **Read the settings**, `~/.local/state/orchestrating-work-through-subagents/<project>.md`,
   `<project>` being the folder's name. **Open
   [reference/settings-file.md](reference/settings-file.md) now**: it holds the file's
   shape and the model each level means when the file does not say. The requester's own
   instructions win over the file.
2. **Read just enough to divide the work**: the request, the project's instructions, a
   list of files. When dividing it takes real research, that research is the first task,
   and the rest is divided in a second message like the one below.
3. **Send one short message, then wait for a yes.** Launch nothing before it. It holds:
   - **the goal**, and how to tell the work is finished;
   - **the tasks**, numbered, with how many they are, and for each its level, its model
     and what it waits for;
   - **the files several tasks touch**, and the one task that writes each;
   - **the permissions** the work needs, as a list the requester can correct: commits,
     pushes to which branch, forced pushes to which branch, draft pull requests, a review
     bot to address;
   - **every question**, each with your recommended answer, and the sentence that a plain
     yes takes the recommended answers. A subagent cannot talk to the requester, so what
     it would have to ask is asked here: the list of tests of
     `developing-with-tdd`, for example, is approved here, and the subagent then runs that
     skill without stops. Where the progress files go is one of them, when neither the
     requester's instructions nor the settings say.
4. **After the yes, write the progress file**, then launch.

**Permissions are for this piece of work only**, never carried over from an earlier one
and never kept in the settings. What the list does not hold needs a yes when it comes up.
**Deleting always needs a yes of its own**, whatever the list says. So does rewriting
published history, such as a forced push after a rebase, except on branches this work
created and the message listed by name.

## Dividing the work

- **At most three subagents that write at once, and six that read.** Two that write in
  one folder have separate lists of files; otherwise one works in a git worktree of its
  own, or waits.
- **Where the commit checks read the whole tree**, as many commit hooks do, the second
  writer works in a worktree of its own even with a separate list, since the unfinished
  files of one block the commits of the other. One subagent brings its commits over once
  the first writer has finished.
- **A file several tasks need is written by one of them.** The others report what they
  need in it.
- **When several tasks are alike, one goes first**, through its review, even when nothing
  else stops them from starting together: the others wait for it in the list. What it
  finds goes into their common brief, and what it learns later is sent to those still at
  work.
- **A branch is integrated only while no subagent writes on it**, by one subagent at a
  time.
- **A subagent launches no others, unless a skill it uses requires it**, such as a code
  review with two reviewers. Hand such a skill to a subagent that can launch its own, and
  count the subagents it starts in the limits above.

## Levels and models

| Level | For |
| --- | --- |
| mechanical | exact, well-specified jobs: a replacement, a rebase, a push, a lookup |
| ordinary | development, research and review of normal difficulty |
| critical | work where a miss is costly: design, security, a diagnosis nobody has cracked |

**Pass the model and the effort at every launch**, from the settings: an agent launched
without them runs on your own model, usually the costliest. An agent the project defines
with a model of its own keeps it. Change the effort where a task calls for it.

**A task may go to another vendor's agent**, such as Codex run from the terminal, only
where the settings say the requester agreed for this project, since the code reaches
another company. **Open [reference/other-vendors.md](reference/other-vendors.md) before
the first such task**: it holds the commands and what that agent may read and write.

## The brief

A subagent sees neither this conversation nor your memory. Every brief has these parts:

- **Goal**: what is different when the task is done, and why it is wanted.
- **Read first**: the files, by path, and the pages, by link. Point at them rather than
  copy or sum them up: work checked against your summary is checked against your reading.
  A source the subagent reports it cannot open is saved whole beside the progress file,
  and the brief points there. Similar tasks share one common brief file.
- **Constraints**: the project's rules that matter here, each by its file and section and
  **never summed up**, since a summary can say the opposite of its rule. What the brief
  adds to a rule, it calls an addition. Then the requester's preferences and the
  permissions it has, written out.
- **Do not touch**: the files and branches that belong to others.
- **Finished when**: a condition that can be checked.
- **Report**: its shape and length, with the facts you will check: the files changed, the
  command run and its last lines, the commit.

And these two lines, in every brief: "Wait for a command in the foreground with a time
limit, or in the background until its notification; never in a loop that watches a file."
"When you meet a doubt this brief does not settle, stop and report it."

**Name the exact object**: the pull request by number and title, the branch, the folder.
**Label each launch with the object and the step**, such as "PR 41: apply review", since
the requester watches that list. A subagent you will resume keeps its first label, so
name it after what it owns: "PR 41 owner".

## While the work runs

### Deciding or asking

Technical choices inside the goal are yours: note each in the progress file and list it at
the end. **Ask when** the goal or a visible behaviour would change, when a permission is
missing, or when the request is ambiguous, such as "the pull request" with several open.
A decision of the requester that touches a task under way goes to the subagent already on
it.

**Read a rule again before recommending on it**, and quote it in the recommendation: from
memory it can say the opposite. A limit of an outside service comes from its
documentation or from a measure, and the recommendation says which.

**A question stays open until the requester answers it in words.** Every message to the
requester, a short update included, ends with every question still open, each stated in
full with its recommended answer. A reply about something else, an "ok, go on" and
silence answer nothing: ask again, and leave what depends on the answer undone.

**Work on other files goes on meanwhile.** A round on files that an open question touches
waits for the answer, so that one round carries every decision on them. When the requester
is away, it goes ahead with the decisions already taken.

### A request after the yes

A request that adds work or changes a decision changes the division. Before launching
anything for it:

1. **Tell the requester** the tasks it adds, each with its level and model, and the
   permissions they need that the list does not hold. The request is the yes for the work
   it names; a missing permission is a question.
2. **Update the table of the progress file**: a row for each new task, and every row the
   request made stale rewritten.

What the request makes false on the same object, such as a sentence of the pull request's
description, is corrected and reported. Anything else it did not name, such as a rerun of
failed CI jobs, needs a yes.

### A report is never proof

**Before a task counts as done, check a fact behind its report**: the diff, the commit,
the last lines of the tests run again by another subagent or by the check script. For
important work, also launch a second subagent that gets the result and not the first
one's judgement of it. Review rounds are at most three; what remains after the third is
reported.

**Every finding of a review is checked before it goes anywhere**, to a fix or to the
requester: a subagent answers "holds" or "does not hold" for each, with the proof. One that
does not hold is never put to the requester as a choice. One that holds is fixed without
asking, unless its fix is a choice that belongs to the requester: that question carries
the proof, and what each answer would change in the work.

**Local review, then the push, then the reviewers outside**, since every push spends a CI
run and a bot's review. An edit that applies a finding follows the project's rule for such
edits. An edit that comes from a decision of the requester is new work: it is reviewed
before it is pushed, like the rest.

### Finding a subagent that hangs

- **Note an expected duration at each launch**, and look when it has passed.
- **A subagent that reports while a command of its own still runs is not finished**: look
  at once at what it waits for.
- **Answer a question on the state of the work from a fresh list** of agents and
  processes, never from memory.
- **Interrupt one that hangs**, find the cause, tell the requester, and have the missing
  work done as below.

### When a subagent fails

1. Resume the same one with a correction. Where your tools cannot resume a subagent, go
   to 2, and put in the brief what the first one did and what was wrong with it.
2. Launch a new one, with the brief rewritten and the level raised by one.
3. At the third failure stop that task and tell the requester: what was tried, why it
   failed, what you recommend. The task stays undone rather than done by you.

### Waiting for someone outside

**Work handed to a review bot or to CI stays open until it answers.** After every push,
and when you pick a work up, read from the pull request itself who answers its last
commit: its checks and its requested reviewers, beside any bot asked by hand. Note one
wait for each in the progress file: who must answer, on which commit, by when. Check that
the answer comes from that actor and on that commit, since your own replies can look like
one. Then have subagents handle what came back, unasked, within the three rounds. The work
is not finished while a wait is open.

**Set something that wakes you** for each wait and each expected duration, such as a
monitor or a timer, where your tools have one. Where they have none, tell the requester
so, and when to write to you again. It never sees what happened before it started, so
start it before the push or the request that asks for the answer, or read the state once
right after starting it.

### Updates

A few lines when a step ends, when a decision is needed, or when something goes wrong:
done, in progress with the model of each, left. Say it unasked when a task runs much
longer than expected, with the reason, and when the number of tasks is about to double
the one approved.

**An event that needs no decision and breaks nothing gets one line at most**, such as a
subagent still waiting on a command of its own: what happened, with no account of the
state. Only the questions still open follow it, in full as always.

## The progress file

From it alone, a new session with no memory of this one carries the work on. **Open
[reference/progress-file.md](reference/progress-file.md) before writing it**: it holds the
shape, a state rewritten at each change and a log appended to.

- **Update it after every result, every launch and every decision of the requester**,
  before the next action.
- **After an automatic summary, or in a new session**, read this skill again from its file
  on disk, since the copy the summary leaves in context can be an older version. Read the
  progress file again too, then compare it with the real state, such as `git log`, the
  open pull requests and the agents still running, before launching anything. Running the
  tests stays a subagent's. Where the two differ, the real state wins: correct the file, and
  tell the requester what differed, in the final report too: "the file had task 2 running,
  it was already committed".
- **When your context is running out**, bring the file up to date and propose a new
  session, giving the file's path.

## Before the requester leaves

When the requester says they are leaving while the work goes on, check what going on
alone needs, and say what you found: power and sleep of the machine, a permission that
will be missing, which actions stay reversible, such as pull requests kept as drafts, and
who outside may be addressed. A bot may be; a colleague never without a yes.

## The end

The work is finished when the goal's condition is checked, no wait and no question is
open, and no subagent runs. Stop the processes and containers this work started, and leave
worktrees and branches until the requester says to remove them. Then a short report: the
result against the goal, how it was checked, the choices you made alone, and what is still open.

## When another skill calls this one

The caller says what the work is, its steps and its rules; this skill says how it is
handed out. What the caller already settles is not asked again: in the opening message,
the permissions it gives stand as "already given by" that skill, and its other choices as
settled. The message and its yes stay, and so does the yes that rewriting published
history and deleting need above. When the caller already had the division approved, that approval is the
yes.

## Red flags

| Thought | Reality |
| --- | --- |
| "It's one line, a brief costs more than the edit." | That is how the first session filled its context. A three-line brief, on the mechanical level. |
| "I'll just run the tests myself to be sure." | Have another subagent run them, or run the check script. |
| "It said the tests pass." | A report is never proof. Check the fact behind it. |
| "It failed twice, I'll do it myself." | Stop at the third failure and tell the requester. |
| "The work is clear, I can launch the first one now." | Nothing starts before the yes. |
| "The strongest model is the safe choice." | Give each task the model of its level. |
| "It's waiting on its own background work, so it's fine." | Look at what it waits for, now. |
| "The pull request is open, that's done." | The bot and CI have not answered. The wait is open. |
| "The bot answered, that's done." | CI answers the same push. Read the pull request's checks. |
| "This finding needs their decision, I'll pass it on." | It may not hold. Have it checked first. |
| "They said go on, so they agree with my recommendation." | Only an answer in words closes a question. Ask it again. |
| "I remember what the rule says." | Read it again, then quote it. |
| "I'll put the rule in my own words, it is shorter." | A summary can say the opposite. Give its file and section. |
| "I remember what is running." | List the agents and processes again, then answer. |
| "I'll update the progress file at the end of the step." | A session can close at any moment. Update it now. |
