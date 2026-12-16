import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { checkText } from '../../../skills/writing-readable-text/scripts/text-rules.mts';

const lines = (...text: string[]): string => text.join('\n');

const checkTextCommand = join(
  import.meta.dirname,
  '../../../skills/writing-readable-text/scripts/check-text.mts',
);

type Run = { status: number | null; stdout: string; stderr: string };

function runCheckText(text: string, ...options: string[]): Run {
  const textPath = join(mkdtempSync(join(tmpdir(), 'check-text-')), 'text.md');
  writeFileSync(textPath, text);
  return runCheckTextOn(textPath, ...options);
}

function runCheckTextOn(...args: string[]): Run {
  const run = spawnSync(process.execPath, [checkTextCommand, ...args], { encoding: 'utf8' });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr };
}

test('counts the words of the prose', () => {
  const text = lines('# Rollout', '', 'The new search reaches every user by the end of the rollout.');

  const report = checkText(text);

  assert.deepEqual(report, { words: 13, breaches: [] });
});
test('reports a sentence over thirty words', () => {
  const longSentence =
    'When a person opens the search page on a phone with a slow connection, the app shows ' +
    'the last results it saved and loads the new ones in the background, quietly.';
  const text = lines('# Offline search', '', longSentence);

  const report = checkText(text);

  assert.deepEqual(report.breaches, [
    { line: 3, message: `a sentence of 31 words, over 30: "${longSentence}"` },
  ]);
});
test('measures a sentence wrapped over several lines', () => {
  const wrappedSentence = [
    'When a person opens the search page on a phone with a slow connection, the app',
    'shows the last results it saved and loads the new ones in the background,',
    'quietly.',
  ];
  const text = lines('# Offline search', '', 'Search works offline.', ...wrappedSentence);

  const report = checkText(text);

  assert.deepEqual(report.breaches, [
    { line: 4, message: `a sentence of 31 words, over 30: "${wrappedSentence.join(' ')}"` },
  ]);
});
test('starts each list item anew', () => {
  const text = lines(
    '- The app keeps a copy of every product on the phone and searches in it first',
    '- The server sends the changes since the last update when the copy is a day old',
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test('measures each cell of a table on its own', () => {
  const text = lines(
    '| Option | What it gives | What it costs |',
    '| --- | --- | --- |',
    '| Search on the phone | Results appear while the person types, even with no connection at all, in every shop | The app keeps a copy of every product, which takes space on the phone |',
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test('counts the words of a table towards the reading time', () => {
  const text = lines(
    '| Option | Cost |',
    '| --- | --- |',
    '| Search on the phone | Space on the phone |',
  );

  const report = checkText(text);

  assert.deepEqual(report, { words: 10, breaches: [] });
});
test('leaves diagrams and code out', () => {
  const text = lines(
    'The search runs on the phone.',
    '```mermaid',
    'flowchart LR',
    '  A[The person types a word in the search box of the app] --> B[The app looks in the copy it keeps on the phone and shows the results at once]',
    '```',
    '```sh',
    'curl https://example.com/search?q=shoes',
    '```',
  );

  const report = checkText(text);

  assert.deepEqual(report, { words: 6, breaches: [] });
});
test('reports a sentence repeated anywhere in the text', () => {
  const repeated = 'The app keeps a copy of every product on the phone.';
  const text = lines(repeated, 'Search works with no connection.', repeated);

  const report = checkText(text);

  assert.deepEqual(report.breaches, [{ line: 3, message: `repeats line 1: "${repeated}"` }]);
});
test('reports a sentence repeated with a few words changed', () => {
  const first = 'The app keeps a copy of every product on the phone, so search works offline.';
  const again = 'The app keeps a copy of each product on the phone, so search works offline.';
  const text = lines(first, '', again);

  const report = checkText(text);

  assert.deepEqual(report.breaches, [{ line: 3, message: `repeats line 1: "${again}"` }]);
});
test('leaves alone a short pointer repeated', () => {
  const text = lines('Search works offline. See Costs.', 'Prices update every night. See Costs.');

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test("leaves a quoted message out of a sentence's length", () => {
  const text = lines(
    'When the shop is closed, the assistant replies "The shop opens again tomorrow at nine in the morning, and you can leave your order now so that we prepare it first" to every message.',
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test("leaves a message in typographic quotes out of a sentence's length", () => {
  const text = lines(
    'When the shop is closed, the assistant replies “The shop opens again tomorrow at nine in the morning, and you can leave your order now so that we prepare it first” to every message.',
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test("leaves a message in guillemets out of a sentence's length", () => {
  const text = lines(
    'Quando il negozio è chiuso, l\'assistente risponde «Il negozio riapre domani alle nove del mattino, e puoi lasciare subito il tuo ordine così lo prepariamo per primo appena arriviamo» a ogni messaggio.',
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test('counts a quoted message towards the reading time', () => {
  const text = lines('The assistant replies "The shop is closed".');

  const report = checkText(text);

  assert.deepEqual(report, { words: 7, breaches: [] });
});
test('never reads a quoted message as a repeat', () => {
  const text = lines(
    'An approved refund reaches the bank within ten minutes, and support sees on its page when the refund left for the bank.',
    '',
    'The card adds the criterion "an approved refund reaches the bank within ten minutes, and support sees on its page when the refund left for the bank".',
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test('never compares the cells of one table column with each other', () => {
  const text = lines(
    '| What must hold | Why |',
    '| --- | --- |',
    '| A refund reaches the bank within ten minutes | Acceptance criterion of the card |',
    '| Support sees when a refund leaves | Acceptance criterion of the card |',
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test('still compares the cells of two tables', () => {
  const repeated = 'The app keeps a copy on the phone';
  const text = lines(
    '| Option | How it works |',
    '| --- | --- |',
    `| Search offline | ${repeated} |`,
    '',
    'Prices follow the same path.',
    '',
    '| Option | How it works |',
    '| --- | --- |',
    `| Prices offline | ${repeated} |`,
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, [{ line: 9, message: `repeats line 3: "${repeated}"` }]);
});
test('still reads a cell that repeats the prose as a repeat', () => {
  const repeated = 'A refund reaches the bank within ten minutes';
  const text = lines(
    `${repeated}.`,
    '',
    '| What must hold | Why |',
    '| --- | --- |',
    `| ${repeated} | Acceptance criterion of the card |`,
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, [{ line: 5, message: `repeats line 1: "${repeated}"` }]);
});
test('reports a dash used as an aside', () => {
  const text = lines('Search works offline — even in the metro.', 'Prices update - every night - on the phone.');

  const report = checkText(text);

  const aside = 'a dash used as an aside; use a comma, a colon or a new sentence';
  assert.deepEqual(report.breaches, [
    { line: 1, message: aside },
    { line: 2, message: aside },
  ]);
});
test('leaves alone a range of numbers and a lone dash in a cell', () => {
  const text = lines(
    'A search takes 10–15 seconds on a slow phone.',
    '| Option | Cost |',
    '| --- | --- |',
    '| Search on the server | — |',
  );

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test('leaves alone an indented list marker', () => {
  const text = lines('- Search', '  - works offline', '  * shows prices');

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test('reports codes standing for names', () => {
  const text = lines('# Options', '', 'D1 keeps the copy on the phone.', 'D2 keeps it on the server.');

  const report = checkText(text);

  assert.deepEqual(report.breaches, [
    { line: 3, message: 'codes standing for names, D1 and D2: give each a short readable name' },
  ]);
});
test('leaves alone a single code such as a language level', () => {
  const text = lines('The text reads at B2 level.', 'It fits on an A4 page.');

  const report = checkText(text);

  assert.deepEqual(report.breaches, []);
});
test('reads a link by its text, not its target', () => {
  const text = 'The prices are in [the costs page](https://example.com/team/D1/costs D2).';

  const report = checkText(text);

  assert.deepEqual(report, { words: 7, breaches: [] });
});
test('prints the word count and one line for each breach, and exits with failure', () => {
  const repeated = 'The app keeps a copy of every product on the phone.';
  const text = lines(repeated, 'Search works offline — even in the metro.', repeated);

  const run = runCheckText(text);

  assert.deepEqual(run, {
    status: 1,
    stdout: lines(
      'words: 29',
      `line 3: repeats line 1: "${repeated}"`,
      'line 2: a dash used as an aside; use a comma, a colon or a new sentence',
      '',
    ),
    stderr: '',
  });
});
test('prints the word count alone and exits with success on a text that keeps every rule', () => {
  const text = lines('# Offline search', '', 'The app keeps a copy of every product on the phone.');

  const run = runCheckText(text);

  assert.deepEqual(run, { status: 0, stdout: 'words: 13\n', stderr: '' });
});
test('marks a word count over the reading time given, and still exits with success', () => {
  const sentenceOfThreeWords = 'Search works offline.';
  const text = Array(34).fill(sentenceOfThreeWords).join(' ');

  const run = runCheckText(text, '1');

  assert.deepEqual(run, { status: 0, stdout: 'words: 102, over 100 for 1 min\n', stderr: '' });
});
test('reads ten minutes when no reading time is given', () => {
  const sentenceOfThreeWords = 'Search works offline.';
  const text = Array(334).fill(sentenceOfThreeWords).join(' ');

  const run = runCheckText(text);

  assert.deepEqual(run, { status: 0, stdout: 'words: 1002, over 1000 for 10 min\n', stderr: '' });
});
test('says it cannot read the text and exits apart from a text that breaks a rule', () => {
  const missingText = join(mkdtempSync(join(tmpdir(), 'check-text-')), 'missing.md');

  const run = runCheckTextOn(missingText);

  assert.deepEqual(run, {
    status: 2,
    stdout: '',
    stderr: `check-text: ENOENT: no such file or directory, open '${missingText}'\n`,
  });
});
test('explains how to call it when the text is not given', () => {
  const run = runCheckTextOn();

  assert.deepEqual(run, {
    status: 2,
    stdout: '',
    stderr: 'check-text: usage: node check-text.mts <text file> [reading time in minutes]\n',
  });
});
test('refuses a reading time that is not a number of minutes', () => {
  const text = 'Search works offline.';

  const run = runCheckText(text, 'ten');

  assert.deepEqual(run, {
    status: 2,
    stdout: '',
    stderr:
      'check-text: the reading time is "ten"; give a number of minutes above zero. ' +
      'usage: node check-text.mts <text file> [reading time in minutes]\n',
  });
});
