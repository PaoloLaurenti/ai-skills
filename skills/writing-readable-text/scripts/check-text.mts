import { readFileSync } from 'node:fs';

import { checkPage, checkText, minutesToRead, wordsReadIn, type PageCheck } from './text-rules.mts';

// Exit statuses: a text that keeps every rule, one that breaks some, and a check that
// could not run, so the agent tells a text to fix from a run to repair.
const kept = 0;
const broken = 1;
const notRun = 2;

// A document's reading time, when the caller gives none.
const defaultMinutes = '10';

// About what a reader at B2 level in the text's language reads in a minute, when the
// caller gives no rate. A text over its reading time is shown with its count, and the
// requester decides whether it stays longer, so passing it breaks no rule.
const defaultWordsAMinute = '100';

// A page is read as a browser shows it; any other file as Markdown, which has no sections
// to count.
function check(path: string, text: string): PageCheck {
  return /\.html?$/i.test(path) ? checkPage(text) : { ...checkText(text), sections: [] };
}

const [textPath, minutes = defaultMinutes, wordsAMinute = defaultWordsAMinute] =
  process.argv.slice(2);
const usage =
  'usage: node check-text.mts <text file> [reading time in minutes] [words a minute]';
try {
  if (textPath === undefined) {
    throw new Error(usage);
  }
  const readingTime = Number(minutes);
  if (!(readingTime > 0)) {
    throw new Error(
      `the reading time is "${minutes}"; give a number of minutes above zero. ${usage}`,
    );
  }
  const rate = Number(wordsAMinute);
  if (!(rate > 0)) {
    throw new Error(
      `the rate is "${wordsAMinute}"; give a number of words a minute above zero. ${usage}`,
    );
  }
  const { words, breaches, sections } = check(textPath, readFileSync(textPath, 'utf8'));
  const mostWords = wordsReadIn(readingTime, rate);
  const overTheReadingTime = words > mostWords ? `, over ${mostWords} for ${minutes} min` : '';
  console.log(
    `words: ${words}, ${minutesToRead(words, rate)} min at ${rate} words a minute${overTheReadingTime}`,
  );
  for (const { heading, words } of sections) {
    console.log(`section "${heading}": ${words} words`);
  }
  for (const { line, message } of breaches) {
    console.log(`line ${line}: ${message}`);
  }
  process.exitCode = breaches.length > 0 ? broken : kept;
} catch (error) {
  console.error(`check-text: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = notRun;
}
