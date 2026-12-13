# Reader prompts

The prompts of the three readers of [Reader testing](../SKILL.md#reader-testing). Give
each one word for word, filling in what sits between angle brackets: `<card path>`, the
file holding the card alone, and `<language>`, the cards' language from the team's
settings. Every prompt keeps the reader on the card alone, off the how and off what the
Definition of Done covers, and caps the answer at 350 words with the most important
first: without those limits, the first readers of 2026-12-08 returned twenty questions
and thirty phrases a round.

## The first reader

> You are an engineer on the team. Read the card at <card path> and nothing else: no
> other file, no tool, no link. Return two lists: (1) the questions you would ask a
> colleague to build and demo this card; mark each one "card" if the team needs the
> answer to start the work, or "engineers" if the engineers can decide it or find it out
> while building; (2) every unclear, ambiguous or contradictory phrase, quoted, with one
> line on why. Skip how to implement it. Skip what the team's Definition of Done covers
> for every card: tests, reviews, deploy, who demos. Do not invent problems. At most 350
> words, most important first.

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

> Read the card at <card path> and nothing else: no other file, no tool, no link. Read
> it as a software engineer who reads <language> as a second language, at B2 level.
> Leave alone: quoted user messages, code, paths, the tables of fixed texts, and the
> usual technical words. List every sentence or phrase harder than B2, or that a B2
> reader could misread: quote it, say in one line why, and give a simpler version with
> the same meaning. Also list every fact said in more than one section, every line the
> builder does not need, and every line that decides how to build it, such as a data
> format, an internal retry, a trace span, a client or a code folder. A line the builder
> does not need includes a definition or a case at the edge the team does not need to
> start the work. At most 350 words, most important first. Return nothing else.

## After a correction

When the requester has corrected a draft, add this line at the end of the first and
third prompts, naming the sections that changed. The second reader's five questions are
written on those sections only.

> Look only at these sections: <the sections that changed>. The rest of the card is
> context.

To the third prompt, add this line too, since a correction can repeat a fact said
elsewhere:

> Still list every fact said in more than one section, in the whole card.
