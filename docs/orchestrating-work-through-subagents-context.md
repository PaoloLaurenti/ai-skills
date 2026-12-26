# Context for plan entry 45: a skill for orchestrating work through subagents

This file is the requirements document of plan entry 45 in [`PLAN.md`](PLAN.md), too long
for the entry itself: the problem, what the skill must do, every decision taken with the
requester on 2026-12-24 and on 2026-12-26 with its reason, and what is left to the draft.
Once the skill exists, what is still true here moves into it or into its `reference/`
files, and this file is deleted.

## The problem

A long piece of work done in one session fills that session's context, and the agent
loses the thread. Handing the work to subagents solves it only while the main session
keeps to coordinating, and nothing holds it to that today: each time, the requester
explains the role again, repeats the same preferences, and corrects the same slips.

### The session it comes from

On 2026-12-23 and 2026-12-24 an agent was asked to act as a staff engineer responsible
for a set of changes, and to delegate the implementation to subagents. It launched about
sixty of them, with briefs of 900 to 11,000 characters.

**What worked:**

- briefs that named the files to read, what not to touch and the shape of the report;
- several read-only reviewers at once, and two subagents writing in one folder with
  separate lists of files;
- a decision taken by the requester half way, sent to the subagent already at work rather
  than to a new one;
- a progress file outside the repository, from which the work restarted the next morning.

**What cost the requester's time:**

- **The orchestrator worked in person.** It ran more than 130 commands of its own. By
  mid-afternoon its context was at 90%, and the requester had to remind it that it was an
  orchestrator. The session was summarised half an hour later.
- **One model for everything.** After an instruction to use the strongest model, one-line
  edits, pushes and lookups ran on it too, until the requester set the rule by kind of
  work.
- **Silence on time.** The requester asked twice how long was left, and once why a rebase
  was taking so long.
- **The wrong object.** Asked to resolve a conflict on "the pull request", the
  orchestrator sent a subagent to work on a different one, and had to undo it.
- **Processes left running.** The requester found a shell still open and had to ask what
  it was.
- **Points hard to decide on.** Once the requester asked for the decisions again, since
  the message holding them was too long to follow.

### A first run after the decisions

On 2026-12-24, a few hours after the decisions below were taken, another session led a
queue of five pull requests in one stack through about thirty subagents, with the skill
not yet written. It is the first test of the decisions.

**What held:** the one message and the yes before the start (decision 5); briefs that
point to files, with one common brief file for four similar tasks (8); the checks behind
the reports, which caught two wrong numbers in a description (12); the same subagent
resumed, twenty times, with none replaced (13); the progress file, which carried the work
across two automatic summaries (16); nothing left running at the end (17).

**What did not hold:**

- **Decision 7.** The orchestrator ran 281 commands in person, against the 130 of the
  first session: 86 to verify results, 45 to rebase and push the stack, 43 to watch
  processes, 34 on the comments of a review bot, 23 on CI. Its context grew from 90,000 to
  727,000 tokens in under five hours.
- **Decision 9.** The mechanical level was never used. Pushes, rebases and CI reruns ran
  in the main session, on the strongest model. A project agent defined without a model ran
  on that model too, until the requester named another.
- **Decision 14.** The requester asked how long was left, which models were in use, why a
  subagent looked stuck, and why seven background tasks showed with two subagents at work.

**What the requester had to add:** that every pull request joins one stack; that the
orchestrator waits for the review bot after opening a pull request and has subagents
handle its comments, unasked; that it answers for every subagent and task ending, and
interrupts one that hangs.

Decisions 19 to 27 come from this run.

## What the skill is for

**Goal.** The requester hands over a long piece of work once, approves how it is divided,
and is then asked only what is theirs to decide. The main session divides the work,
briefs subagents, checks their results and keeps the notes. It never does the work.

**It succeeds when:**

- the requester never has to repeat the role or a preference already given;
- the main session changes no file of the work itself;
- no result is reported as done on a subagent's word alone;
- a new session can carry on from the progress file, with no memory of the first.

**In scope:** any long work, such as code, research, documents or a series of pull
requests. **Out of scope for the first version:** see [decision 18](#the-decisions).

## The decisions

Decisions 1 to 18 were taken with the requester on 2026-12-24, in three rounds of questions,
and 19 to 27 on 2026-12-26.

### What it is

1. **Any long work, not code alone.** Dividing, delegating and checking are the same
   whatever the work is. The rules on code stay in the skills that hold them.
2. **A skill of its own, which others may call.** It says how work is delegated, never
   the steps of one kind of work. Its body speaks of "a skill that calls this one" and
   names none, since `implementing-cards`, the first likely caller, does not exist yet.
   That link lives in the plan alone.
3. **The name is `orchestrating-work-through-subagents`.** `orchestrating-subagents` was
   turned down as too generic.
4. **It starts only when asked for**, or when another skill calls it, never because the
   work looks large: subagents cost a lot, and that is the requester's choice.
   - Phrasings that start it: "fai da orchestratore", "orchestra dei subagent", "delega
     tutto a dei subagent", "non fare tu in prima persona", and the same in English.
   - It does not start for a single subagent, such as "have a subagent look this up", nor
     for a code review, which has its own skill.

### Before the first subagent

5. **One short message, then a yes.** It holds the goal, how to tell the work is
   finished, the tasks with the level of each and how many they are, the permissions
   asked for, and every doubt. Nothing is launched before the yes.
   - **Questions a subagent would have to ask are asked here**, since a subagent cannot
     talk to the requester. The list of tests of `developing-with-tdd` is one: it is
     approved here, and the subagent then runs that skill without stops.
6. **Permissions are asked once per piece of work, and never remembered.** The message
   lists what may be done without asking, such as commits, pushes to a branch or a draft
   pull request, and the requester approves or corrects the list. Anything outside it
   needs a yes. Rewriting published history and deleting always need one, whatever the
   list says.

### Delegating

7. **What the orchestrator does in person:** it talks to the requester, divides the work,
   writes the briefs, decides, keeps the notes, and runs short checks such as `git
   status` or reading a few lines. Edits, test runs, research and long logs always go to
   a subagent, a one-line edit included.
8. **Every brief has the same parts:** the goal, the files to read, the constraints, what
   must not be touched, when the task is finished, and the shape of the report. It points
   to files rather than copying them. It does carry the requester's preferences that
   matter to the task, since a subagent sees neither the conversation nor the memory.
9. **Three levels of task, open to any vendor's models.** The body speaks of levels, and
   the settings file says which model and effort each one means.

   | Level | For | Default in Claude Code |
   | --- | --- | --- |
   | mechanical | exact, well-specified jobs: a replacement, a push, a lookup | Sonnet, high effort |
   | ordinary | development and review of normal difficulty | Opus, high effort |
   | critical | work where a miss is costly: design, security, a diagnosis nobody has cracked | Fable, high effort |

   The effort may change where a task calls for it. An agent the project defines with a
   model of its own keeps that model. "Any vendor" means two things, both wanted:
   - **another vendor's agent orchestrates**, such as Codex or GitHub Copilot, with its
     own subagents and models;
   - **the orchestrator hands a task to another vendor's model**, such as Claude running
     Codex from the terminal. This takes one yes per project, kept in the settings, since
     the code reaches another company.
10. **Work in parallel:** at most three subagents that write and six that read. Two that
    write in the same folder have separate lists of files; otherwise one works in a git
    worktree of its own, or waits. A subagent launches no others, unless a skill it uses
    requires it.

### While the work runs

11. **What is decided alone, and what is asked.** Technical choices inside the goal are
    the orchestrator's: it notes each one and lists them at the end. It asks when the
    goal or a visible behaviour would change, when a permission is missing, or when the
    request is ambiguous, such as "the pull request" when several are open. Work that
    does not depend on the answer goes on meanwhile. A subagent that meets a new doubt
    stops and reports it, and the same rule decides who answers.
12. **A report is never proof.** The orchestrator always checks a concrete fact behind it,
    such as the diff or the result of the tests. For important work it also launches a
    second subagent, which gets the result but not the first one's judgement.
13. **When a subagent fails:** first the same one is resumed with a correction. If it
    fails again, a new one gets a rewritten brief and a higher level. At the third
    failure the orchestrator stops and says so. It never does the task in its place.
14. **Updates** come when a step ends, when a decision is needed, or when something goes
    wrong. A few lines: done, in progress, left. When a task runs much longer than
    expected, the orchestrator says so unasked, with the reason.
15. **No fixed ceiling on cost.** The requester is told when the number of tasks is about
    to double the one approved. Review rounds are at most three, and what remains after
    the third is reported.

### Notes, and picking the work up again

16. **A progress file**, updated after every result and every decision of the requester,
    from which alone a new session can restart.
    - **It opens by saying that the session orchestrates, and with which skill.** After an
      automatic summary, or in a new session, the agent reads the skill and the file
      again, then compares the notes with the real state, through git for example, before
      going on.
    - **When the context is running out**, the notes are brought up to date and a new
      session is proposed.
    - **Where it goes** is what the requester's own instructions say. Where they say
      nothing, it is asked once and kept in the settings.

    **The settings file** is one per project, under
    `~/.local/state/orchestrating-work-through-subagents/`, as `writing-cards` keeps a
    team's settings. It holds where the progress files go, the model of each level, and
    whether another vendor's model may be used. The requester's instructions win over it.

### The end

17. **A short report, and nothing left running.** The report gives the result against the
    goal, how it was checked, the choices made alone, and the open points. Processes and
    containers the orchestrator started are stopped. Worktrees and branches stay until
    the requester says to remove them.

### Left out of the first version

18. - **Agent teams** of Claude Code, still experimental and off by default.
    - **Workflows**, the scripts that launch many agents.
    - **Restarting by itself at a set time.**
    - **claude.ai**: the skill is not listed in `.claude-plugin/marketplace.json`.

### Added after the first run

Agreed with the requester on 2026-12-26, from the retrospective of [that
run](#a-first-run-after-the-decisions).

19. **Verification, integration and the triage of findings have an owner that is not the
    orchestrator.** Decisions 7 and 12 pull against each other: the orchestrator never
    does the work, and it always checks a fact behind a report. In the run the checks
    alone were 86 commands and 329,000 characters of output.
    - A check that will run more than once is a script, written once by a subagent. The
      orchestrator then runs it as one command with a short answer. A link checker used
      this way cost one line per branch.
    - Integration, such as a rebase, a push, opening a pull request or rerunning CI, goes
      to one mechanical-level subagent at a time.
    - Checking a review's findings against the code goes to a subagent, which returns
      "holds" or "does not hold" for each one, with the proof.
20. **A subagent that hangs is found by the orchestrator, never by the requester.** In the
    run a subagent kept a waiting loop open for 84 minutes. Claude Code had reported twice
    that it was "waiting on its own background work", and the orchestrator read that as
    finished. Asked, it first answered from memory that nothing was stuck.
    - Each launch has an expected duration, and the orchestrator looks when it has passed.
    - A subagent that reports while its own background work still runs is not finished:
      the orchestrator looks at once.
    - A question on the state of the work is answered from a fresh list of agents and
      processes.
    - Every brief says how to wait for a command: in the foreground with a time limit, or
      in the background until its notification. The loop of the run read an output file
      for a last line that never came.
    - A hung subagent is interrupted, the cause is found, and the missing work is made up
      for, as decision 13 does for a failure.
21. **Work handed to an outside actor stays open until it answers.** A review bot and CI
    are such actors. In the run the orchestrator opened pull requests and moved on, and
    the requester saw the bot's comments first.
    - Handing over opens a wait with a condition, a time limit and a line in the progress
      file. The work is not finished while a wait is open.
    - The condition names the actor and the commit. A wait for "a review was submitted"
      also ended on the orchestrator's own replies.
    - What comes back is handled through subagents, unasked, within the three rounds of
      decision 15.
22. **Shared state is named when the work is divided.** Extends decision 10. In the run
    four branches edited the same list in one configuration file, which conflicted at
    every rebase, and four subagents were told that their branch had been rebased under
    them.
    - The opening message names the files that several tasks touch, and the one task that
      writes each.
    - A branch is integrated only while no subagent writes on it.
23. **One task goes first when several are alike.** In the run one of four similar tasks
    was built and reviewed first, and the findings of its review went into the common
    brief of the other three. Those three then drew 0, 0 and 2 comments from the review
    bot, against 6 for the first. What the first task learns later, such as from the
    outside review, is sent to the subagents still at work.
24. **The model is always passed at launch** when the agent's definition names none, since
    such an agent inherits the orchestrator's model, the costliest one. Extends decision
    9. The opening message and the updates name the model of each task.
25. **A label names the object and the step.** Extends decision 14. The list of running
    subagents is what the requester watches, and in the run it showed labels gone stale: a
    resumed subagent keeps its first label, so one read "build the split" while it applied
    a review. A subagent that will be resumed is named after what it owns.
26. **The progress file has a state and a log.** Extends decision 16. In the run it grew
    to 55,000 bytes of appended sections, too long to restart from. The state comes first
    and is rewritten at every change: what is done, what runs, what waits and for whom.
    The log follows and is appended.
27. **Before the requester leaves, the orchestrator checks what going on alone needs.**
    Extends decision 6. In the run the machine was at 27% on battery when the requester
    left. The check covers power, sleep, which actions stay reversible, such as pull
    requests kept as drafts, and who outside may be addressed: a bot yes, a colleague
    never without a yes.

**Seen, with no proof that it matters:** two subagents reached 290,000 and 376,000 tokens
after eleven and twelve resumes, with no visible fault. Four subagents wrote at once, over
the cap of three in decision 10, each in its own worktree, with no collision.

## How it is tested

Nine behaviours, each in an eval case:

1. it starts on a request in Italian;
2. it does not start for a single subagent;
3. it shows the division of the work and waits for the yes;
4. it changes no file in person, not even by one line;
5. a brief holds every part [decision 8](#delegating) lists;
6. it finds out a false report, such as "tests pass" when they fail;
7. it picks the work up from the progress file;
8. it finds a subagent whose command never ends, interrupts it and says why;
9. after handing work to a review bot, it waits for the answer and has a subagent handle it,
   unasked.

The eval command runs Claude Code alone, so the two cases with another vendor are tried
by hand before the release: Codex as the orchestrator, and Claude handing a task to
Codex. GitHub Copilot is not tried, and `README.md` says so.

## Facts the draft can rest on

Read on 2026-12-24, and worth checking again when the draft starts:

- **Claude Code.** The Agent tool takes a model, an effort and `isolation: "worktree"` for
  each launch, and a subagent already launched is resumed with SendMessage. Its
  [subagents page](https://code.claude.com/docs/en/sub-agents.md) says a subagent may
  launch others, up to three levels below the main conversation; this was read through a
  summary of the page. An agent defined without the Agent tool cannot launch any.
- **Codex.** It launches subagents only when asked to, and each custom agent is a TOML
  file with a model and an effort of its own, as its
  [subagents page](https://developers.openai.com/codex/subagents) says. From the terminal,
  `codex exec` runs one task unattended, and takes the model (`-m`), the sandbox (`-s`),
  the folder (`-C`) and a file for the last message (`-o`), checked at version 0.180.0.
- **GitHub Copilot CLI.** Its custom agents run as subagents and may name a model, as its
  [page on custom agents](https://docs.github.com/en/copilot/concepts/agents/copilot-cli/about-custom-agents)
  and the one on [models](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/choose-a-model)
  say; read in search results only.
- **Evals.** A case can exercise a subagent, one in the background included, as
  `evals/README.md` says. The defaults of ten turns and 300 seconds have to be raised.

## Skills looked at

- **superpowers' `subagent-driven-development`:** a new subagent per task of a written
  plan, a review after each, and a final one on the whole branch. It never stops to ask
  between tasks, which decision 11 does not follow.
- **superpowers' `dispatching-parallel-agents`:** one agent per independent problem, the
  idea behind decision 10.
- **Matt Pocock's `chief-of-staff`:** the closest, a session that delegates everything and
  stays in conversation with the requester. Its author keeps it among the skills in
  progress, and it says nothing on permissions, checks, failures or notes.
- **Matt Pocock's `implement-spec`:** tickets as a graph, each implemented in its own
  worktree as soon as nothing blocks it. It creates branches without asking.

## Left to the draft

- The `description`: the phrasings of decision 4, and the boundary with the two
  superpowers skills above.
- The shape of the settings file and of the progress file, each in `reference/`, with the
  model names of decision 9 there rather than in the body, since they age.
- Who runs a skill that itself launches subagents, such as a code review: the
  orchestrator, or a subagent where its tools allow it.
- What the skill does with an agent that cannot resume a subagent, where decision 13
  starts from its second step.
- How to call another vendor's agent, in `reference/`, with what it may read and write.
- How a caller's rules and these combine. `implementing-cards` has fixed defaults of its
  own, such as commits without asking, which the list of permissions of decision 6 would
  ask for again.
