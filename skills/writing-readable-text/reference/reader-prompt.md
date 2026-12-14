# Reader prompt

The prompt of [The simulated read](../SKILL.md#the-simulated-read). Give it word for
word, filling in what sits between angle brackets: `<text path>`, the file holding the
text alone; `<reader>`, the reader the text is for; `<language>`, the text's language;
`<minutes>`, its reading time; `<purpose>`, what the reader must be able to do once they
have read it. The prompt keeps the reader on the text alone and on the purpose, and caps
the answer at 350 words with the most important first: without those limits, a reader
asks for every detail it can think of, and the text grows with each answer.

> Read the text at <text path> and nothing else: no other file, no tool, no link. Read
> it as <reader>, who reads <language> as a second language, at B2 level, has <minutes>
> minutes for it, and must be able to <purpose> once they have read it. Return four
> lists, most important first: (1) every place where you stopped or had to read again,
> quoted, with one line on why; (2) what you did not understand, as the questions you
> would ask the author, only those you need answered to <purpose>; (3) every concept
> the text calls by two names, and every word used with two meanings; (4) every sentence
> that is not simple at B2, quoted, with a simpler version that keeps its meaning. Leave
> alone code, paths, product names and the usual technical words. Do not ask for detail
> you do not need to <purpose>. Do not invent problems. At most 350 words.
