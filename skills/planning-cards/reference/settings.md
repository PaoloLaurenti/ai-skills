# The repository's settings

The settings file follows this shape exactly: the check reads the section titles and
the labels from `## Words`, one `- <key>: <value>` line each, with the keys below. The
values are in the plan's language; English is shown.

```markdown
# Planning settings

## Tracker

- tracker: <name>
- team or project: <name>
- writes through: <MCP server or command-line tool>
- attaches the plan as: <a linked document, a comment, an attachment>

## Features

- diagrams: written <syntax>; read back <syntax>
- collapsible block: written <syntax>; read back <syntax>
- comments on a piece of text: <yes or no>

## Tools

- mermaid-cli: <installed, or declined>

## Words

- language: English
- in-one-line: In one line
- the-problem: The problem
- the-solution: The solution
- scope: Scope
- how-we-verify: How we verify
- changes-to-the-card: Changes to the card
- risks-and-open-points: Risks and open points
- context: Context
- before-after-table: Before / After
- hard-to-reverse: Hard-to-reverse decisions
- dropped: Dropped:
- in-scope: In scope
- deferred: Deferred
- no-card-yet: No card takes it yet
- what-must-hold: What must hold
- why: Why
- how-we-check: How we check it
- from-the-card: Acceptance criterion of the card
- found-in-planning: Not in the card, found in planning
- every-commit: Every commit:
- by-hand-once: By hand, once:
- risks: Risks
- open-points: Open points
- before-building: Before building
- later: Later
- today: Today
- we-ask: We ask
- default: Default:
- new: New
- problem: Problem
```
