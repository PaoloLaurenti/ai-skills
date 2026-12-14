import { readFileSync } from 'node:fs';

import { checkText, wordsReadIn } from './text-rules.mts';

// Exit statuses: a text that keeps every rule, one that breaks some, and a check that
// could not run, so the agent tells a text to fix from a run to repair.
const kept = 0;
const broken = 1;
const notRun = 2;

// A document's reading time, when the caller gives none.
const defaultMinutes = '10';

const [textPath, minutes = defaultMinutes] = process.argv.slice(2);
const usage = 'usage: node check-text.mts <text file> [reading time in minutes]';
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
  const { words, breaches } = checkText(readFileSync(textPath, 'utf8'));
  const mostWords = wordsReadIn(readingTime);
  const overTheReadingTime = words > mostWords ? `, over ${mostWords} for ${minutes} min` : '';
  console.log(`words: ${words}${overTheReadingTime}`);
  for (const { line, message } of breaches) {
    console.log(`line ${line}: ${message}`);
  }
  process.exitCode = breaches.length > 0 ? broken : kept;
} catch (error) {
  console.error(`check-text: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = notRun;
}
