# Handing a task to another vendor's agent

Only where the settings hold the requester's yes for this project. Without it, ask once,
in the opening message, naming the company the code would reach, and note the answer.

The brief is the same as for a subagent, written to a file. The task counts in the limits
on subagents that read or write, and its result is checked like any other report.

## Codex

Checked at version 0.180.0. A task that reads:

```bash
codex exec -s read-only -C <folder> -m <model> --effort <level> -o <report file> - < <brief file>
```

- **A task that writes** takes `-s workspace-write`, in a git worktree of its own. Leave
  out `danger-full-access` and every `--dangerously-…` option.
- **The network is closed to its commands** in both sandboxes, so a push or a pull request
  goes to one of your own subagents.
- **Run it in the background until its notification**, with its expected duration in the
  progress file.
- **A correction resumes the same session**, from the same folder: `codex exec -s
  workspace-write resume <session id> -o <report file> - < <correction file>`, the id
  from the first lines it printed. Repeat `-s`, before `resume`: without it the session
  comes back read-only. `--last` takes the most recent session, the wrong one when two
  run.
- **Read the report file alone**; what it prints on the way is a long log.

## Another agent

Read its `--help` for the same five things: running one task unattended, the model, a
sandbox that limits what it writes, the folder, and a file for the answer. Without a
sandbox that limits writing, it gets only a copy of the files it needs.
