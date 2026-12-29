# ai-skills

Agent skills for everyday software development: reviewing pull requests, answering the
reviews you receive, developing code with Test-Driven Development, and leading long work
through subagents.

A skill is a set of instructions that an AI coding agent loads when a request matches it,
so the agent works the same way every time instead of improvising. These work with Claude
Code, Codex, GitHub Copilot and the other agents the [`npx skills`](https://skills.sh/)
installer supports. You trigger them by asking in plain words, as the table below shows;
each one stops and asks you before any step that is yours to decide.

## Skills

| Skill | What it is for | Ask for it with |
| --- | --- | --- |
| [`reviewing-pull-requests`](skills/reviewing-pull-requests/SKILL.md) | When you want **the agent** to review a pull request for you. It looks for problems, writes short comments with links to the code and suggested fixes, and leaves the review on GitHub as a draft for you to publish. It can show you its findings one at a time before the draft is made, and it follows up once the author has replied. | "review PR 16"; "review PR 16, one point at a time"; "the author replied to my review on PR 16" |
| [`walking-through-and-reviewing-pull-requests`](skills/walking-through-and-reviewing-pull-requests/SKILL.md) | When **you** have to review someone else's pull request and want to understand it first. The agent explains the change one concept at a time, at the level of detail you choose, and suggests review comments along the way. You approve each one; at the end they are saved on GitHub as a draft review that only you can publish. | "walk me through PR 94, I have to review it" |
| [`addressing-pull-request-reviews`](skills/addressing-pull-request-reviews/SKILL.md) | When your own pull request has been reviewed and you have to answer. The agent goes through the comments one at a time, checks each one against the code, tells you whether it agrees, and drafts a reply and the change. Nothing is posted until you say so. | "help me address the feedback on PR 82" |
| [`developing-with-tdd`](skills/developing-with-tdd/SKILL.md) | When you develop code with Test-Driven Development, the tests driving the design. The agent first proposes the list of behaviours to test and waits for your approval, then builds them one at a time: a failing test, the least code that makes it pass, a refactoring. It stops and asks whenever a decision about the design is yours, unless you ask it not to stop: then it does what the project's rules require, takes the other choices itself and lists them at the end. | "let's TDD this". Asked to add a feature or fix a bug without a word about TDD, it first asks whether you want to work in TDD, and does nothing else until you answer. |
| [`writing-cards`](skills/writing-cards/SKILL.md) | When a feature has to become cards in a tracker such as Linear, Jira or GitHub Issues, or existing cards need rewriting or fixing. The agent cuts the feature into the smallest slices a person can see working, has a second agent check whether any can be cut thinner, and drafts one short card at a time for your approval, with the sections your team's Definition of Ready sets, or the ones you give when it has none. Nothing reaches the tracker until you say yes. | "split this feature into cards on Linear"; "rewrite this card" |
| [`planning-cards`](skills/planning-cards/SKILL.md) | When a card needs a plan the team can read and agree on before the code is written. The agent reads the card and the code, asks you every decision in one message, each with its recommended answer, and writes the plan as a web page with diagrams that a colleague reads in ten minutes: how things work today and after the card, and what the team has to agree on. A script and fresh readers check it before you see it. When the team comments, it prepares the replies for you to paste and carries each decision into the plan. It writes nothing to the tracker. | "plan card ENG-123 for the team"; "write the design doc for this ticket"; "answer the comments on the plan" |
| [`implementing-plans`](skills/implementing-plans/SKILL.md) | When the plan for a card is approved and you want the pull request, approved by the review bot in as few rounds as possible. The agent checks the plan against the project's rules and the code, asks you every question in one message, and starts after one yes. Subagents then write the code with TDD, five reviewers with one question each read the change, and a last one plays the review bot before the real one sees it. It answers the bot for at most three rounds and tells you when it needs you. You merge, and you ask your colleagues. It uses many subagents, whatever the card's size, so it costs a lot. | "implement card ENG-123"; "the plan is approved, go ahead" |
| [`orchestrating-work-through-subagents`](skills/orchestrating-work-through-subagents/SKILL.md) | When a long piece of work should be led by one agent and done by others. The agent shows you how it divides the work, which model does each part, the permissions it needs and its questions, all in one message, and starts after your yes. It then briefs subagents, checks a fact behind each report, and never does the work itself, so its memory of the whole lasts to the end. It keeps a progress file from which a new session can carry on. It starts only when you ask for it, since many subagents cost a lot. Not tried with GitHub Copilot. | "act as the orchestrator and delegate this to subagents"; "fai da orchestratore" |
| [`writing-readable-text`](skills/writing-readable-text/SKILL.md) | When a text has to be read by other people: a document, a page, a proposal or a message, new or already written. The agent keeps only the facts the reader needs for what they must do after reading, and lists at the top of its answer the ones it left out. It turns flows and comparisons into diagrams and tables, and writes plain sentences a colleague reading a second language understands. A script and a fresh reader check the text before you see it, and an existing text is changed only after you say yes. Other skills can call it on the texts they write. | "make this doc readable for my colleagues"; "rendilo leggibile" |

## Using the skills

### Requirements

- [Node.js](https://nodejs.org/) 22.20 or later, for `npx skills`.
- The three pull request skills act on GitHub through the
  [GitHub CLI](https://cli.github.com/), `gh`, signed in with `gh auth login` to an
  account that can read the repository and comment on it.
- They also load two skills from [superpowers](https://github.com/obra/superpowers):
  `requesting-code-review`, which finds the problems in a change, and
  `receiving-code-review`, which checks a comment before agreeing with it. Install
  superpowers in the same agents, as
  [its installation guide](https://github.com/obra/superpowers#installation) explains
  for each one.

`developing-with-tdd`, `writing-readable-text` and `orchestrating-work-through-subagents`
need nothing beyond an agent, one that can launch subagents for the last. Every other
skill writes its text through `writing-readable-text`, so it needs that skill installed
beside it: `writing-cards`, `planning-cards`, `implementing-plans`, and the three pull
request skills. `implementing-plans` needs `orchestrating-work-through-subagents` and
`developing-with-tdd` beside it too, and `gh` for its pull request. `writing-cards` needs
your tracker's connection to the agent too; `planning-cards` reads the card through it,
and asks you for the card's text without it.

Where it is installed, `writing-readable-text` uses
[humanizer](https://github.com/blader/humanizer) to make a text read as a person wrote
it, and `writing-cards` and `planning-cards` use the `grilling` skill of
[Matt Pocock's skills](https://github.com/mattpocock/skills) to find the questions to
ask you; `planning-cards` also uses two more of those, `domain-modeling` on the words of
the domain and `codebase-design` on the architecture. Without them each does it on its
own. The readers, the fresh agents that check a text before you see it, run as `text-reader`, a light reader the `myai` plugin
declares, which starts from about a sixth of the context of a plain agent; where the
repo is not loaded as that plugin, as with `npx skills`, they run as plain agents and
cost more. `writing-readable-text` checks texts with a script that needs Node.js 22.18
or later; without it, the text is measured by eye and the skill says so.

### Installing

```bash
npx skills add https://github.com/PaoloLaurenti/ai-skills -g
```

[`npx skills`](https://skills.sh/) asks which agents to install into, Claude Code,
Codex, GitHub Copilot and many others, and `-g` makes the skills available in every
project rather than the current one.

You use a skill by asking in plain words, as the table shows. To call one by name, it is
the name in the table, with no prefix: `/reviewing-pull-requests` in Claude Code.

Installing every skill is the safe choice: every skill but `developing-with-tdd` and
`orchestrating-work-through-subagents` loads `writing-readable-text`, and
`walking-through-and-reviewing-pull-requests` loads `reviewing-pull-requests` for its
rules on writing comments, so neither works fully without the skill it loads. `implementing-plans`
loads four of the others. To install only some of them, name each with `--skill`,
as in `npx skills add https://github.com/PaoloLaurenti/ai-skills --skill developing-with-tdd -g`.

On claude.ai, two skills work in a chat: `writing-readable-text` and `writing-cards`.
`planning-cards` is left out, since a plan rests on reading and trying the code. In
claude.ai's plugin settings, add `https://github.com/PaoloLaurenti/ai-skills` as a marketplace, install `myai` from it,
and turn on "Sync automatically". A new version still reached the account only by hand
when this was written: after a release, open `myai` in those settings, choose "Check for
update", then "Update". Code execution has to be on. Their readers may not run in a chat, and each
skill says so when it skips them. A plugin installed on your account also reaches Claude Code
at the next start: where Claude Code loads this repo as the `myai` plugin, it skips the
synced copy, whose name is the same; beside an `npx skills` install, disable that copy
with `claude plugin disable`.

### What they do on your behalf

- **On GitHub**, the review skills only ever create draft reviews:
  `reviewing-pull-requests` and `walking-through-and-reviewing-pull-requests` never
  submit or publish one unless you ask in so many words. `addressing-pull-request-reviews`
  commits, pushes and posts its replies only after a final yes to a list of exactly what
  it will do, or earlier if you ask again after it explains why it waits.
- **In your code**, `developing-with-tdd` edits files but never commits on its own.
  `implementing-plans` commits, pushes, opens the pull request and answers the review bot
  after one yes to that list at the start. It never merges into your main branch.
- **In your tracker**, `writing-cards` creates or changes cards only after a yes to the
  list of what it will write, changes a card only after a yes to its exact new text, and
  touches only the cards you agreed on. It remembers
  your team's settings, such as where the Definition of Ready lives, in
  `~/.local/state/writing-cards/`, outside your project. `planning-cards` only
  reads the tracker.
- **In your plans**, `planning-cards` publishes the page as a private Claude artifact
  where that tool exists, and as a local file otherwise. Sharing it, linking it from the
  card and posting the replies to comments stay with you.
- **In your documents**, `writing-readable-text` writes a new version of an existing
  text, a file or a page, only after a yes to it.
- **Language**: ask in any language and they answer in it; what they write on GitHub,
  comments and replies, is always in English.
- **Tested** with Claude Code. Codex, GitHub Copilot and the other agents read the same
  files, but the skills have not been run there.

### Updating

```bash
npx skills check        # says whether any installed skill has an update
npx skills update -g    # installs them, for the skills installed with -g
```

Every change to a skill reaches you as a release: whenever the `main` branch changes a
skill, it is tagged and released with a few lines on what changed. The CLI sends no
notification, so to hear about one, watch this repository on GitHub and pick "Releases"
under "Custom". `npx skills check` and `npx skills update -g` work whether you watch the releases or not.

### Uninstalling

```bash
npx skills remove -g
```

It lists the skills installed globally and removes the ones you pick; `-g` matches the
`-g` they were installed with.

## Developing the skills

Whoever edits the skills works on a clone, linked into the places agents read skills
from rather than installed, so the working tree stays the only copy of every file: a
skill edited during a session is the skill the next prompt uses, and all that remains
is committing it.

### Setting up

```bash
git clone https://github.com/PaoloLaurenti/ai-skills.git <repo-path>
<repo-path>/tools/link-skills.sh
```

`<repo-path>` is wherever you want the clone. Remove an installation made with
`npx skills` first, with `npx skills remove -g`: the script leaves its copies alone and
reports them as conflicts.

`tools/link-skills.sh` creates the links that are missing and removes the ones a
renamed skill left behind, so it is run again after a skill is added or renamed. It
links the whole repo as `~/.claude/skills/myai`, so Claude Code loads it as a plugin
called `myai`, declared by [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json),
and each skill gets the prefix `myai:`, as in `/myai:reviewing-pull-requests`. It links
each skill into `~/.agents/skills/` for Codex and GitHub Copilot, which use the skill's
name with no prefix. It leaves alone every link and directory there that belongs to
something else. And it points git at `.githooks/`, so a commit runs `tools/check.sh`
first, and once a day checks the stand-in for `gh` the evaluations use against GitHub.

`claude plugin list` shows the plugin under the heading "Skills-directory plugins", and
`claude plugin validate <repo-path>` checks its manifest.

`tools/check.sh` needs Rust and Node at the versions `.tool-versions` names, which asdf
resolves in the clone, and TypeScript, which `npm ci` at the root installs once.

### Adding a skill

From the root of your clone:

```bash
mkdir -p skills/<name>
$EDITOR skills/<name>/SKILL.md
tools/link-skills.sh
```

`tools/link-skills.sh` gives the new skill its link for Codex and GitHub Copilot; Claude
Code already loads it through the plugin. A `SKILL.md` starts from this shape:

```markdown
---
name: <name>
description: >-
  Use when <the situations that call for it>, including phrasings like
  "<how people ask for it>".
---

# <Title>

<What the agent must do, written as rules it can follow.>
```

The frontmatter requires `name` and `description`, and `name` has to match the
directory name, since for a plugin skill it supplies the last segment of the
command. The `description` decides when the skill gets loaded, so it describes the
activation conditions only and not the procedure: if it summarises the workflow,
the agent tends to follow the summary instead of reading the body.

The skill also needs a row in the table at the top of this file, which `tools/check.sh`
enforces, and its eval cases under `evals/<name>/`, run before the change is proposed,
as the next section explains.

### Evaluations

`tools/check.sh` checks the shape of a skill, never whether its rules hold. That is what
`evals/<name>/` is for: cases that `claude plugin eval` runs and grades, each giving a
prompt that puts one rule under pressure, and graders reading what the agent did.

```bash
tools/eval.sh <name>
```

Every first-turn case also runs without the skill, as a baseline: a rule that the agent
follows anyway adds nothing, and only the pair shows the difference the skill makes. The
report lands in `evals/results/`, which git ignores. A run costs model calls, so the
cases stay out of `tools/check.sh` and the commit hook: whoever changes a skill runs
them. `evals/README.md` is where writing a case starts, and each `evals/<name>/README.md`
says what its suite tests.

The three pull request skills run against a stand-in for `gh`, `tools/fake-gh`, since
the command's sandbox cannot reach GitHub. It answers from pull requests photographed on
test repositories of the owner's, and it is checked against the real `gh` by the commit
hook once a day, which needs the owner's credentials and skips with a warning without
them.

### Contributing

Pull requests are welcome. Every rule a change follows is in [`AGENTS.md`](AGENTS.md);
these are the ones a first change meets:

- everything is written in English, and names no person and no path that exists on one
  machine only; the repository's own GitHub URL, in the commands above, is the one
  exception;
- `tools/check.sh` passes before a commit, which the hook set by `tools/link-skills.sh`
  enforces;
- a change to a skill passes its eval cases, run with `tools/eval.sh <name>`;
- a change to a skill bumps the version in `.claude-plugin/plugin.json`; once it is
  merged, the maintainer tags it and publishes the release, as "Releasing" in `AGENTS.md`
  explains.

## License

MIT, see [LICENSE](LICENSE).
