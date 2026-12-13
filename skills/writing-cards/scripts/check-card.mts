import { readFileSync } from 'node:fs';

import { checkCard, mostWordsInACard } from './card-rules.mts';

// Exit statuses: a card that keeps every rule, one that breaks some, and a check that
// could not run, so the agent tells a card to fix from a run to repair.
const kept = 0;
const broken = 1;
const notRun = 2;

const [cardPath] = process.argv.slice(2);
try {
  if (cardPath === undefined) {
    throw new Error('usage: node check-card.mts <card file>');
  }
  const { words, breaches } = checkCard(readFileSync(cardPath, 'utf8'));
  const overTheCeiling = words > mostWordsInACard ? `, over ${mostWordsInACard}` : '';
  console.log(`words: ${words}${overTheCeiling}`);
  for (const { line, message } of breaches) {
    console.log(`line ${line}: ${message}`);
  }
  process.exitCode = breaches.length > 0 ? broken : kept;
} catch (error) {
  console.error(`check-card: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = notRun;
}
