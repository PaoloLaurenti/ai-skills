# The progress file

One per piece of work, `<date>-<work>/progress.md` in the folder the requester's
instructions or the settings name, outside the repository's tracked files. The state is
rewritten at each change and stays under a screen or two; only the log grows.

```markdown
# <the work>

This session orchestrates: it follows the skill `orchestrating-work-through-subagents`
and never does the work in person. Read that skill from its file on disk, and this file,
then compare the state below with the real one, before launching anything.

## State, <date and time>

**Goal**: <what>. **Finished when**: <condition>.
**Permissions given**: <list>. **Needs a yes**: everything else.
**Requester's preferences**: <the ones that go into briefs>.

| # | Task | Level, model | State | Agent | Files or branch it owns |
| --- | --- | --- | --- | --- | --- |
| 1 | <task> | ordinary, opus | done, checked by <fact> | | |
| 2 | <task> | mechanical, sonnet | running since 10:40, expected 15 min | <id or name> | <...> |
| 3 | <task> | ordinary, opus | waits for 2 | | |

**Waits**: <one for each who must answer, CI and every reviewer: who, on which commit, by when>.
**Questions to the requester**: <each open one in full, its recommended answer, when it was
asked; it leaves this line only when answered in words>.
**Processes started**: <id, what for>.
**Next**: <the next action>.

## Choices made alone

- <choice, and why>

## Log

- <date and time> <one line: a launch, a result, a decision, a failure>
```

**Every time in it comes from the clock**, read with a command such as `date` when the line
is written, never estimated: a wait or an expected duration is judged against it.

Long material, such as a common brief, a saved source or a report worth keeping, is a
file beside this one, linked from the row it belongs to.
