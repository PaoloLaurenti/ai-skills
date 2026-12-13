export type Breach = { line: number; message: string };

export type CardCheck = { words: number; breaches: Breach[] };

// About the longest sentence a reader with B2 level in the cards' language takes in at once.
const mostWordsInASentence = 20;

// About one screen. A card over it is shown with its count, and the requester decides
// whether it stays longer, so passing it breaks no rule.
export const mostWordsInACard = 400;

// A line of bold text alone heads the lines below it, as the short leads of the notes do.
const boldLead = /^\*\*[^*]+\*\*:?$/;

type CardLine = { number: number; text: string; section: string };

// The lines of prose, each with the section it sits in; the text above the first
// section, such as the title, sits in none.
function readCard(card: string): CardLine[] {
  let section = '';
  let inCode = false;
  return card.split('\n').flatMap((text, index) => {
    if (text.trimStart().startsWith('```')) {
      inCode = !inCode;
      return [];
    }
    if (inCode || text.trimStart().startsWith('|')) {
      return [];
    }
    const heading = /^#+\s+(.*)$/.exec(text);
    if (heading) {
      section = heading[1].trim();
      return [];
    }
    if (boldLead.test(text.trim())) {
      return [];
    }
    return [{ number: index + 1, text: prose(text), section }];
  });
}

// A quoted message and a piece of code keep the words they need, whatever their length,
// and a link reads as its text.
function prose(text: string): string {
  return text
    .replace(/`[^`]*`/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/"[^"]*"/g, '')
    .replace(/“[^”]*”/g, '');
}

function wordsOf(text: string): number {
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

export function checkCard(card: string): CardCheck {
  const cardLines = readCard(card);
  const words = cardLines.reduce((total, { text }) => total + wordsOf(text), 0);
  const sentences = cardLines.flatMap(sentencesOf);
  return {
    words,
    breaches: [
      ...longSentenceBreaches(sentences),
      ...semicolonBreaches(cardLines),
      ...repeatBreaches(sentences),
    ],
  };
}

type Sentence = { line: number; text: string; section: string };

const listMarker = /^\s*([-*+]|\d+\.)\s+/;

function sentencesOf({ number, text, section }: CardLine): Sentence[] {
  return text
    .replace(listMarker, '')
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => ({ line: number, text: sentence.trim(), section }))
    .filter((sentence) => wordsOf(sentence.text) > 0);
}

function longSentenceBreaches(sentences: Sentence[]): Breach[] {
  return sentences
    .filter(({ text }) => wordsOf(text) > mostWordsInASentence)
    .map(({ line, text }) => ({
      line,
      message: `a sentence of ${wordsOf(text)} words, over ${mostWordsInASentence}: "${text}"`,
    }));
}

function semicolonBreaches(cardLines: CardLine[]): Breach[] {
  return cardLines
    .filter(({ text }) => text.includes(';'))
    .map(({ number }) => ({
      line: number,
      message: 'a semicolon: split the two rules into two sentences',
    }));
}

// A shorter sentence, such as "See the notes.", is a pointer each section may carry.
const fewestWordsOfARepeat = 4;

function repeatBreaches(sentences: Sentence[]): Breach[] {
  const comparable = sentences.filter(({ text }) => wordsOf(text) >= fewestWordsOfARepeat);
  return comparable.flatMap((sentence, index) => {
    const first = comparable
      .slice(0, index)
      .find(
        (earlier) => earlier.section !== sentence.section && saySameThing(earlier.text, sentence.text),
      );
    return first
      ? [
          {
            line: sentence.line,
            message: `repeats line ${first.line}, in the section "${first.section}": "${sentence.text}"`,
          },
        ]
      : [];
  });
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
  return sentence.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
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
