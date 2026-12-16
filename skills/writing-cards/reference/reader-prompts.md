# Reader prompts

The prompts of the second and third readers of [Reader testing](../SKILL.md#reader-testing);
the first is `writing-readable-text`'s simulated read, with that skill's own prompt. Give
each one word for word, filling in what sits between angle brackets: `<card path>`, the
file holding the card alone. Every prompt keeps the reader on the card alone, off the how
and off what the Definition of Done covers, and caps the answer at 350 words with the
most important first: without those limits, the first readers of 2026-12-08 returned
twenty questions and thirty phrases a round.

## The second reader

> You are an engineer on the team. Read the card at <card path> and nothing else: no
> other file, no tool, no link. Answer each question below from the card alone, in one
> to three sentences. When the card does not answer it, say "The card does not say". Do
> not guess. At most 350 words.
>
> <the five questions, numbered>

The five questions are written for this card, inside its goal: at least one on what is
left out, and a case at the edge only where the goal covers it.

## The third reader

> You are an engineer on the team. Read the card at <card path> and nothing else: no
> other file, no tool, no link. List every line the builder does not need, and every
> line that decides how to build it, such as a data format, an internal retry, a trace
> span, a client or a code folder: quote it, and say in one line why. A line the builder
> does not need includes a definition or a case at the edge the team does not need to
> start the work. Skip what the team's Definition of Done covers for every card: tests,
> reviews, deploy, who demos. Do not invent problems. At most 350 words, most important
> first. Return nothing else.

## After a correction

When the requester has corrected a draft, add this line at the end of the third prompt,
naming the sections that changed. The second reader's five questions are written on
those sections only.

> Look only at these sections: <the sections that changed>. The rest of the card is
> context.
