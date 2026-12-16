export type Breach = { line: number; message: string };

export type TextCheck = { words: number; breaches: Breach[] };

// About what a reader at B2 level in the text's language reads in a minute. A text over
// its reading time is shown with its count, and the requester decides whether it stays
// longer, so passing it breaks no rule.
const wordsReadInAMinute = 100;

export function wordsReadIn(minutes: number): number {
  return minutes * wordsReadInAMinute;
}

// About the longest sentence a reader at B2 level in the text's language takes in at once.
const mostWordsInASentence = 30;

// A cell's column, named by the line its table starts on and its place in the row; a
// sentence outside a table has none.
type Column = string | null;

type Sentence = { line: number; text: string; column: Column };

function wordsOf(text: string): number {
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

// A piece of text read on its own: a line of prose, or one cell of a table. A line that
// carries on the paragraph or the list item above it continues it, since a sentence may
// be wrapped over several lines.
type Piece = { line: number; text: string; continues: boolean; column: Column };

// A diagram's source and a piece of code are not read as prose: their words neither take
// reading time nor make sentences.
function piecesOf(text: string): Piece[] {
  let inFence = false;
  let afterProse = false;
  let afterTable = false;
  let tableStart = 0;
  return text.split('\n').flatMap((line, index) => {
    if (line.trimStart().startsWith('```')) {
      inFence = !inFence;
      afterProse = false;
      return [];
    }
    if (inFence) {
      return [];
    }
    const kind = kindOf(line);
    const continues = kind === 'prose' && afterProse;
    if (kind === 'table row' && !afterTable) {
      tableStart = index + 1;
    }
    afterProse = kind === 'prose' || kind === 'list item';
    afterTable = kind === 'table row';
    return piecesOfLine(line).map((piece, place) => ({
      line: index + 1,
      text: piece,
      continues,
      column: kind === 'table row' ? `${tableStart}:${place}` : null,
    }));
  });
}

type LineKind = 'blank' | 'heading' | 'table row' | 'list item' | 'prose';

const listMarker = /^\s*([-*+]|\d+\.)\s+/;

function kindOf(line: string): LineKind {
  const start = line.trimStart();
  if (start === '') return 'blank';
  if (start.startsWith('#')) return 'heading';
  if (start.startsWith('|')) return 'table row';
  if (listMarker.test(line)) return 'list item';
  return 'prose';
}

// A link reads as its text: its target is never read aloud.
function piecesOfLine(line: string): string[] {
  const read = line.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  return read.trimStart().startsWith('|')
    ? read.split('|').map((cell) => cell.trim())
    : [read.replace(listMarker, '').trim()];
}

// The pieces read together, each where it starts in their joined text.
type Passage = { text: string; starts: { line: number; at: number }[]; column: Column };

function passagesOf(pieces: Piece[]): Passage[] {
  const passages: Passage[] = [];
  for (const { line, text, continues, column } of pieces) {
    const last = passages.at(-1);
    if (continues && last !== undefined) {
      last.starts.push({ line, at: last.text.length + 1 });
      last.text = `${last.text} ${text}`;
    } else {
      passages.push({ text, starts: [{ line, at: 0 }], column });
    }
  }
  return passages;
}

function sentencesOf({ text, starts, column }: Passage): Sentence[] {
  let searchFrom = 0;
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => {
      const at = text.indexOf(sentence, searchFrom);
      searchFrom = at + sentence.length;
      const line = starts.filter((start) => start.at <= at).at(-1)?.line ?? starts[0].line;
      return { line, text: sentence.trim(), column };
    })
    .filter((sentence) => wordsOf(sentence.text) > 0);
}

// A quoted message keeps the words it needs, whatever their length: the sentence
// around it is the one the writer controls. Straight, typographic and angle quotes, as
// the text's language uses them.
const quotedMessage = /"[^"]*"|“[^”]*”|«[^»]*»/g;

function withoutQuotes(sentence: string): string {
  return sentence.replace(quotedMessage, '');
}

function longSentenceBreaches(sentences: Sentence[]): Breach[] {
  return sentences
    .map((sentence) => ({ ...sentence, words: wordsOf(withoutQuotes(sentence.text)) }))
    .filter(({ words }) => words > mostWordsInASentence)
    .map(({ line, text, words }) => ({
      line,
      message: `a sentence of ${words} words, over ${mostWordsInASentence}: "${text}"`,
    }));
}

// A shorter sentence, such as "See Costs.", is a pointer any part of the text may carry.
const fewestWordsOfARepeat = 4;

function repeatBreaches(sentences: Sentence[]): Breach[] {
  const comparable = sentences.filter(
    ({ text }) => wordsOf(withoutQuotes(text)) >= fewestWordsOfARepeat,
  );
  return comparable.flatMap((sentence, index) => {
    const first = comparable
      .slice(0, index)
      .find((earlier) => !inOneColumn(earlier, sentence) && saySameThing(earlier.text, sentence.text));
    return first ? [{ line: sentence.line, message: `repeats line ${first.line}: "${sentence.text}"` }] : [];
  });
}

// A column repeats its values on purpose, such as the reason of each check in a table of
// checks, so its cells are never repeats of each other.
function inOneColumn(one: Sentence, other: Sentence): boolean {
  return one.column !== null && one.column === other.column;
}

// How much of two sentences must match, word for word in order, for one to repeat the other.
const repeatSimilarity = 0.85;

function saySameThing(one: string, other: string): boolean {
  const oneWords = comparableWords(one);
  const otherWords = comparableWords(other);
  const shared = sharedWordsInOrder(oneWords, otherWords);
  return (2 * shared) / (oneWords.length + otherWords.length) >= repeatSimilarity;
}

function comparableWords(sentence: string): string[] {
  return withoutQuotes(sentence).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

// The longest common subsequence of the two, counted in words.
function sharedWordsInOrder(one: string[], other: string[]): number {
  let previous = new Array<number>(other.length + 1).fill(0);
  for (const word of one) {
    const current = [0];
    other.forEach((otherWord, index) => {
      current.push(
        word === otherWord ? previous[index] + 1 : Math.max(previous[index + 1], current[index]),
      );
    });
    previous = current;
  }
  return previous[other.length];
}

// A long dash sets off an aside wherever it stands, unless it fills a cell alone to say
// the cell is empty; a short one does only between spaces, since 10–15 is a range.
function holdsAnAsideDash(text: string): boolean {
  return (text.includes('—') && text !== '—') || /\s[–-]\s/.test(text);
}

function asideDashBreaches(pieces: Piece[]): Breach[] {
  return pieces
    .filter(({ text }) => holdsAnAsideDash(text))
    .map(({ line }) => ({
      line,
      message: 'a dash used as an aside; use a comma, a colon or a new sentence',
    }));
}

type Code = { line: number; prefix: string; code: string };

const code = /\b([A-Z]{1,3})\d+\b/g;

// Items named by codes come as a series under one prefix, D1 and D2; a code met alone,
// such as a language level, names nothing of the text's own.
function codeBreaches(pieces: Piece[]): Breach[] {
  const codes: Code[] = pieces.flatMap(({ line, text }) =>
    [...text.matchAll(code)].map((found) => ({ line, prefix: found[1], code: found[0] })),
  );
  const prefixes = [...new Set(codes.map(({ prefix }) => prefix))];
  return prefixes.flatMap((prefix) => {
    const series = codes.filter((found) => found.prefix === prefix);
    const names = [...new Set(series.map((found) => found.code))];
    return names.length < 2
      ? []
      : [
          {
            line: series[0].line,
            message: `codes standing for names, ${names.join(' and ')}: give each a short readable name`,
          },
        ];
  });
}

export function checkText(text: string): TextCheck {
  const pieces = piecesOf(text);
  const sentences = passagesOf(pieces).flatMap(sentencesOf);
  return {
    words: pieces.reduce((total, piece) => total + wordsOf(piece.text), 0),
    breaches: [
      ...longSentenceBreaches(sentences),
      ...repeatBreaches(sentences),
      ...asideDashBreaches(pieces),
      ...codeBreaches(pieces),
    ],
  };
}
