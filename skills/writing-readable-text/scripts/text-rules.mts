export type Breach = { line: number; message: string };

export type TextCheck = { words: number; breaches: Breach[] };

export type Section = { heading: string; words: number };

export type PageCheck = TextCheck & { sections: Section[] };

export function wordsReadIn(minutes: number, wordsAMinute: number): number {
  return minutes * wordsAMinute;
}

export function minutesToRead(words: number, wordsAMinute: number): number {
  return Math.ceil(words / wordsAMinute);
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
  return checkPieces(piecesOf(text));
}

function checkPieces(pieces: Piece[]): TextCheck {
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

const namedCharacters: Record<string, string> = {
  amp: '&',
  nbsp: '\u00a0',
  quot: '"',
  lt: '<',
  gt: '>',
};

function withCharacters(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (reference, name: string) => namedCharacters[name] ?? reference);
}

// What is left out of a page keeps its line breaks, so every breach names its line in the page.
function linesOnly(html: string): string {
  return html.replace(/[^\n]/g, '');
}

// The elements a browser lays out as blocks of their own: a sentence never runs from one
// into the next.
const blocks = new Set([
  'address', 'article', 'aside', 'blockquote', 'body', 'caption', 'dd', 'details', 'div',
  'dl', 'dt', 'figcaption', 'figure', 'footer', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header',
  'hr', 'li', 'main', 'nav', 'ol', 'p', 'section', 'summary', 'table', 'tbody', 'td', 'tfoot',
  'th', 'thead', 'tr', 'ul',
]);

// A piece of a page, and whether it is the heading that opens one of the page's sections.
type PagePiece = Piece & { opensSection: boolean };

function piecesOfPage(html: string): PagePiece[] {
  const pieces: PagePiece[] = [];
  let line = 1;
  let text = '';
  let start = line;
  let inSectionHeading = false;
  let tableStart = line;
  let cell = 0;
  let column: Column = null;
  const endBlock = () => {
    const read = text.replace(/\s+/g, ' ').trim();
    if (read !== '') {
      pieces.push({
        line: start,
        text: read,
        continues: false,
        column,
        opensSection: inSectionHeading,
      });
    }
    text = '';
  };
  for (const [token, closing, tag] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)[^>]*>|[^<]+/g)) {
    if (tag !== undefined) {
      const name = tag.toLowerCase();
      if (blocks.has(name)) {
        endBlock();
      }
      const opening = closing === '';
      if (name === 'h2') {
        inSectionHeading = opening;
      } else if (name === 'table' && opening) {
        tableStart = line;
      } else if (name === 'tr' && opening) {
        cell = 0;
      } else if (name === 'td' || name === 'th') {
        column = opening ? `${tableStart}:${cell++}` : null;
      }
    } else {
      const read = withCharacters(token);
      const firstLetter = read.search(/\S/);
      if (text.trim() === '' && firstLetter >= 0) {
        start = line + (read.slice(0, firstLetter).match(/\n/g)?.length ?? 0);
      }
      text += read;
    }
    line += token.match(/\n/g)?.length ?? 0;
  }
  endBlock();
  return pieces;
}

function sectionsOf(pieces: PagePiece[]): Section[] {
  const sections: Section[] = [];
  for (const { text, opensSection } of pieces) {
    if (opensSection) {
      sections.push({ heading: text, words: 0 });
    }
    const current = sections.at(-1);
    if (current !== undefined) {
      current.words += wordsOf(text);
    }
  }
  return sections;
}

export function checkPage(page: string): PageCheck {
  const body = page
    .replace(/<!--[\s\S]*?-->|<![^>]*>/g, linesOnly)
    .replace(/<head>[\s\S]*?<\/head>/g, linesOnly);
  const main = /<main\b[\s\S]*<\/main>/.exec(body);
  const read = main ? linesOnly(body.slice(0, main.index)) + main[0] : body;
  const shown = read.replace(/<(svg|pre|script|style)\b[\s\S]*?<\/\1>/g, linesOnly);
  const pieces = piecesOfPage(shown);
  return { ...checkPieces(pieces), sections: sectionsOf(pieces) };
}
