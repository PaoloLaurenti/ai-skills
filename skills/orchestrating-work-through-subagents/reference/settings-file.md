# The settings file

One per project, `~/.local/state/orchestrating-work-through-subagents/<project>.md`. It
keeps what would otherwise be asked again at the next piece of work. Write it once the
requester has answered, and say in one line where it is. When it exists, name in the
opening message what you take from it, so the requester can correct what changed.

```markdown
# Orchestration settings: <project>

- Progress files: <the folder that holds every piece of work>
- Mechanical: <model>, <effort>
- Ordinary: <model>, <effort>
- Critical: <model>, <effort>
- Other vendors: <not asked | no | yes, which agent, asked on YYYY-MM-DD>
```

Permissions are never in it: they are asked for each piece of work.

**The folder of the progress files is the one above all of them**, such as
`~/notes/agents/`, where each piece of work gets a subfolder of its own. A path that ends in
one work's name was written by mistake: propose the folder above it.

## The models when the file does not say

Propose these in the opening message; the yes to it confirms them.

| Level | Claude Code | Codex |
| --- | --- | --- |
| mechanical | `sonnet`, high | `gpt-6-luna`, high |
| ordinary | `opus`, high | `gpt-6.2-sol`, high |
| critical | `fable`, high | `gpt-6.3-astra`, high |

The names are of December 2026: where one is not available, take the nearest model above
it and say so. With another agent, use the models it offers, from the cheapest that does
exact jobs well to the strongest.

- **Claude Code** takes `model` and `effort` in each call of the Agent tool.
- **Codex** takes both in the request that spawns the subagent. A custom agent, a TOML
  file in `~/.codex/agents/` or `.codex/agents/`, may carry its own.
