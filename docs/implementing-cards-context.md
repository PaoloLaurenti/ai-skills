# Context for plan entry 23: a skill for implementing a card from its plan

This file keeps what plan entry 23 in [`PLAN.md`](PLAN.md) needs and is too long for the
entry itself: what happened in the session the skill comes from, where the requester's
time went, every decision taken in the retrospective that followed, and the material to
carry into the draft. Once the skill exists, what is still true here moves into it or
into its `reference/` files, and this file is deleted.

## The session

On 2026-12-02 an agent implemented one card of a work repository, a Rust monorepo with
a command-line quality gate, from the plan the team had approved for it. The card is
the one entry 21's session planned: a test of the gate read, and on a bug could write,
the real lock-scope files of one package, and the plan made the caller pass the folder,
so the test passes a temporary one. The requester asked for the most autonomous run
possible:

- TDD with `developing-with-tdd`, with no feedback asked during the cycles;
- a check, before starting, that the card's acceptance criteria cover the happy path,
  the errors and the edge cases;
- once the code was done, the repository's reviewer as a subagent, its findings handled
  alone, and a new review after every important change;
- in parallel, a second subagent checking the implementation against the plan;
- at the end, a summary readable in five minutes: what was built, at the plan's level of
  abstraction; what was learned; future fixes; new technical debt;
- before all of it, a grilling of the request, one point at a time.

### Where the time went

| Phase | Duration |
| --- | --- |
| Grilling the request | 49 minutes, 24 questions |
| Implementation, TDD | 12 minutes, with no stop |
| Review rounds, plan check, draft pull request | 25 minutes |
| Corrections asked by the requester after the summary | about 90 minutes |

The autonomous part worked. The requester's time went before it and after it.

### What worked

- **The implementation.** A preparatory refactoring on green, then one test per cycle,
  each new test that passed at once proved by a targeted break of production code. One
  commit per cycle.
- **Segregated test runs.** A container of the repository's dev image, started from the
  worktree as a compose project of its own, with volumes, network and container of its
  own. The one shared thing is the main checkout's `.git`, mounted at its host path,
  because a worktree keeps its history there and the gate calls git.
- **The review prompts.** Each reviewer round got the diff command, the card and plan in
  a file, the rule files to apply, and "report every finding, nits included". From the
  second round on, it also got what had been applied and what had not, each refusal with
  its reason, and was asked whether a reason did not hold.
- **The plan verifier.** A general-purpose subagent, read-only, given a fixed shape:
  each acceptance criterion MET, PARTIAL or NOT MET with its evidence; each row of the
  plan's "How we verify" table present and checking what the row says; each departure
  classed as (a) the code is wrong, (b) the plan describes something the repository does
  not have, or (c) a design choice that differs from the plan but keeps its intent. It ran
  again on the final code.

### What cost the requester's time

- **The grilling.** 24 questions. Seven times the requester turned the recommendation
  down, always towards more autonomy: the agent proposed no commits, no push, nits
  applied only when it agreed, tests on the host, and waiting for CI; the requester chose
  commits by the agent, push and a draft pull request, every nit, a segregated container,
  and no wait. Those answers are standing preferences, not choices about this card. Twice
  the agent said nothing was left open and the requester had to ask for another pass,
  which found three and then four new points.
- **The summary.** One message with every section, as the grilling had settled. The
  requester called it a wall of text they could not answer in one go. Rebuilt as an index
  and then one point per message, it took about 90 minutes. Along the way:
  - a design choice that kept the plan's shape (a helper split in two, with a different
    name) was raised as a departure, and should not have been;
  - two "learnings" were already known: one was in the card, one had a card already;
  - a proposed future card already existed in the tracker.
- **The pull request description.** Rewritten twice: once to the shape the team had
  started to use, once to make it shorter, with a header linking the card and its plan.
  Then the "before" diagram had to come back.
- **Commit messages.** Two subjects opened with "Apply the review: ...". Fixing them after
  the push needed a history rewrite and a force push, which the permission check blocked
  until the requester allowed it.
- **A background watcher.** Left running to clean up after the merge, it showed up as an
  active task the requester did not recognise.
- **Secret files.** The dev container needs the repository's `.env` files, and a hook
  blocks the agent from touching them. The run used the `.env.example` templates and
  passed the GitHub token as an environment variable taken from `gh auth token`.

## The decisions

Taken in the retrospective on 2026-12-02, one point per message.

1. **The skill lives in this repo**, as a generic skill named `implementing-cards`,
   next to `planning-cards`, so the chain reads card, plan, implementation. Nothing about
   one project goes into it.
2. **Project details stay out of the skill.** The skill first reads what the project
   documents already, for example how to run tests in an isolated container. What is
   missing it asks once and keeps in `~/.local/state/implementing-cards/`, as
   `writing-cards` keeps a team's settings. It costs no context in sessions that do not
   implement a card.
3. **Fixed defaults.** Only the first is configurable:
   1. a worktree from the default branch, with a short branch name that carries the card
      id and no person's name; where worktrees go is cached per project;
   2. one commit per TDD cycle, made by the agent;
   3. push and a draft pull request, with no reviewers, and the card in the tracker left
      as it is;
   4. every reviewer finding applied, nits included, at most three rounds;
   5. code that departs from the plan is fixed; a plan that does not match the
      repository is reported and left as it is;
   6. future fixes and debt are only listed, after searching the tracker for an existing
      card;
   7. a failure the change did not cause is run on the default branch, reported, and the
      work goes on;
   8. the report does not wait for CI;
   9. the worktree and the volumes stay, and the report gives the commands to remove
      them;
   10. the pull request changes only the documentation the change made false;
   11. small code choices (signatures, test names, an extracted function) are the
       agent's.

   They appear in one recap before the start, with the branch name, which the project's
   rules may require to be asked.
4. **The opening is a grilling in a loop**, at most five passes, stopping early when a
   pass finds nothing significant. Then it reports whether it used all five or stopped
   before. With the defaults fixed, the questions are about the card only. The branches
   seen in the session: acceptance criteria missing for the happy path, the errors and the
   edge cases; where the plan does not match the repository (a paragraph to remove that
   is not there, a name that changed); open pull requests touching the same files; bugs
   noticed outside the card's scope. One question per message, each saying "point x of
   n".
5. **TDD runs in `developing-with-tdd`'s no-stop mode**, which plan entry 24 adds to that
   skill. The test list comes from the plan. This skill names the mode and sets no rule of
   its own about the stops, since the stops belong to `developing-with-tdd`. *Changed on
   2026-12-03*, after a teammate reviewed the card's pull request. The first version of
   this decision said "each stop becomes a note in the report". It turned two stops that
   the project's rules required into debt: a type that rules out a forbidden state, and
   the test of a rule that the touched code states. Nobody filed that debt, and the
   teammate's review raised both.
6. **Four reasons to stop during the work:** a doubt that changes a behaviour the plan or
   the card does not foresee; a rule of the project or of the requester that would be
   broken; an action that is hard to undo or visible outside, beyond the defaults (a
   rewrite of pushed history, a comment on someone else's pull request); a secret that is
   needed. About departures from the plan: the agent's own mistakes are fixed without a
   word; a plan that describes something the repository does not have goes in the
   report; choices that keep the plan's shape (a new name, a function split in two) are
   not reported.
7. **The review.**
   - The reviewer is the project's own when it has one, otherwise superpowers'
     `requesting-code-review`.
   - The plan verifier runs in parallel, with a fixed prompt in the skill, the shape under
     [What worked](#what-worked).
   - Three rounds, then a fourth, short one on the third round's fixes alone.
   - A check against the team's Definition of Done. Where the DoD lives is asked the first
     time and cached, as decision 2 says.
   - A finding on code the change touches is applied, even when the problem was there
     before the change. A finding the agent wants to leave out is a question to the
     requester, never a note in the report.
   - Every round after the first gets the code alone, never the findings left out with
     their reasons. *Added on 2026-12-03:* on 2026-12-02 the reviewer itself suggested
     follow-up cards for two findings. The agent left out those two and a third, and asked
     the later rounds whether its reasons held, and those rounds answered that they did. The
     teammate's review raised all three again.
8. **Commit messages say what the commit changes**, the fixes after a review included.
   Before the push, the agent reads the subjects of the branch's commits and rewrites any
   that names a review, a reviewer or feedback. Before the push the rewrite is local and
   needs no force push. A git hook was ruled out: a project's hooks belong to its team,
   and a personal global hook would clash with them.
9. **Secret files.** A step that wants a secret file uses the template, and passes the
   tokens it needs as environment variables taken from a tool already signed in. When
   that is not enough, the agent asks the requester to run the copy with `!` in front. The
   report says that the container keeps the token in its environment until it is removed.
10. **The pull request description** follows a shape kept in the skill's
    `reference/pull-request.md`, with no person's name. The project's own rules win where
    they differ. The shape is in [The pull request shape](#the-pull-request-shape).
11. **The report.** First a short index with the pull request's link. Then one point per
    message, each ending on a single question, in this order: what was built, at the
    plan's level; where the plan does not match the repository; what was learned; future
    cards; technical debt; the exact steps to verify by hand; the commands to clean up.
    Filters:
    - "what was learned" holds only what the card, the plan and the conversation do not
      already say;
    - a future card or a debt is proposed only after a search of the tracker finds no card
      for it;
    - an empty point is skipped.
12. **After the report, only on request.** The skill ends with the report, which says how
    to do the rest. On CI, a failure the change caused is fixed, and a flaky test that
    already has a card gets only its failed job run again. Moving the pull request to
    ready and asking for reviewers wait for a request. So does the cleanup, run from the
    commands in the report. No background watcher.
13. **Two notes in the agent's memory move into the skill**, the one on which plan
    departures to report and the one on the pull request shape, and are deleted once the
    skill exists. The notes on short reports and on searching the tracker before a
    finding stay, because they hold outside this skill.
14. **This file and plan entry 23** hold the analysis until the skill is drafted.

## Material for the draft

### The reviewer prompt

- **First round:** where the diff is (`git diff <base>...HEAD` in the worktree), the files
  around it worth reading, the card and the plan as a file, the rule files to apply (the
  project's agent instructions and guides, the requester's code principles), what to look
  for (logic bugs, couplings the project's guides state, tests that do not prove what
  their name claims, weak assertions, names, comments and docs made false or stale, rule
  violations), "report every finding, nits included, with line, problem and fix", and
  "read-only".
- **Later rounds:** the same, plus the last commit as the one that applied the previous
  round. Never the findings left out or the reasons for leaving them out, which anchor the
  reviewer on the agent's conclusion (decision 7).
- **The fourth round:** only the third round's fixes, as `git show` of their commits.

### The plan verifier prompt

Read-only. Inputs: the card and plan file, the diff command, the commit list. Report:

1. each acceptance criterion: MET, PARTIAL or NOT MET, with evidence (test name,
   function);
2. each row of the plan's "How we verify" table: present, and whether it checks what the
   row says; a manual row is only noted;
3. the plan's solution and agent notes: who passes what, and that no command, flag or
   dependency changed unless the plan says so;
4. every departure, classed (a), (b) or (c) as under [What worked](#what-worked), and
   anything the diff adds that the plan did not ask for;
5. each item of the Definition of Done: met or not, with evidence.

It may run the project's test command for one filter in the segregated container, and
nothing else that writes.

### The pull request shape

What the requester settled on after two rewrites, about 400 words:

1. **Header:** the card and the plan, each a link with its title.
2. **Why:** two or three sentences, before any what.
3. **Notes for reviewers:** only what the diff does not show, such as a manual check done
   by hand, or another open pull request touching the same code.
4. **Recap:**
   - a line suggesting that a reviewer with an AI assistant asks it to walk through the
     Recap first;
   - a "before" and an "after" mermaid diagram, both kept even when the plan has one;
   - a table of the tests (name, what it does, what it expects);
   - contract changes as a `diff` block of the signatures, saying when they are private;
   - "Where to look first": two or three lines on the riskiest spots.

The text goes through `humanizer` and reads as written by a B2 speaker of English.
Diagrams and tables are preferred to prose.

### Running the tests of a worktree in a segregated container

The generic recipe, which the project's own documentation replaces when it has one:

- start the dev service as a compose project of its own (`docker compose -p <card>`),
  without its dependencies when the tests need none, and without published ports;
- mount the main checkout's git directory (`git rev-parse --path-format=absolute
  --git-common-dir`) at its host path;
- run the tests with `docker exec`;
- remove afterwards the container, the network `<card>_default`, the volumes `<card>_*`
  and the images `<card>-*`.

The first build is slow, because the volumes are new. A tool the image lacks, and that
the tests need, is installed in the container by hand and reported, after a search of
the tracker for a card that already tracks it.

## Left to the draft

- The `description`: the trigger phrasings in English and Italian, such as "implementa
  la card ENG-123 dal suo piano" and "implement this card from its plan", and the
  boundary with superpowers' `executing-plans` and `subagent-driven-development`, which
  run a step-by-step list from `writing-plans`, not a team's plan.
- What the settings file in `~/.local/state/implementing-cards/` holds, and its shape,
  on the model of `planning-cards`' `reference/settings.md`.
- Whether the implementation runs inline or in the `developer` subagent a project may
  have. In the session it ran inline, in 12 minutes, with no context trouble.
- The eval cases.
