import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { checkCard } from '../../../skills/writing-cards/scripts/card-rules.mts';

const lines = (...text: string[]): string => text.join('\n');

const checkCardCommand = join(
  import.meta.dirname,
  '../../../skills/writing-cards/scripts/check-card.mts',
);

function runCheckCard(card: string): { status: number | null; stdout: string; stderr: string } {
  const cardPath = join(mkdtempSync(join(tmpdir(), 'check-card-')), 'card.md');
  writeFileSync(cardPath, card);
  const run = spawnSync(process.execPath, [checkCardCommand, cardPath], { encoding: 'utf8' });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr };
}

test('counts the words of the prose', () => {
  const card = lines('## Goal', '', 'The assistant replies in the language of the person.');

  const report = checkCard(card);

  assert.deepEqual(report, { words: 9, breaches: [] });
});
test('reports a sentence over twenty words', () => {
  const longSentence =
    'When the person writes in Italian and the assistant has replied twice in English, ' +
    'the next reply is always in Italian.';
  const card = lines('## How', '', longSentence);

  const report = checkCard(card);

  assert.deepEqual(report.breaches, [
    { line: 3, message: `a sentence of 21 words, over 20: "${longSentence}"` },
  ]);
});
test('measures each sentence of a line on its own', () => {
  const card = lines(
    '## What',
    '',
    'When I write to the assistant in Italian, the assistant replies in Italian. ' +
      'When I switch to English, the next reply is in English too.',
  );

  const report = checkCard(card);

  assert.deepEqual(report.breaches, []);
});
test('measures each line on its own when it ends without a full stop', () => {
  const card = lines(
    '## Acceptance criteria',
    '',
    '* Given the guardrail stops the first reply of the assistant:',
    '  * When the user sends a message to the assistant on the sandbox',
    '    Then the user gets the second reply, which the guardrail let pass',
  );

  const report = checkCard(card);

  assert.deepEqual(report.breaches, []);
});
test('measures a sentence across a colon', () => {
  const sentenceWithAColon =
    'The rest of that point still applies: the reply names its language, ' +
    'and every other language always gets the fixed reply.';
  const card = lines('## How', '', sentenceWithAColon);

  const report = checkCard(card);

  assert.deepEqual(report.breaches, [
    { line: 3, message: `a sentence of 21 words, over 20: "${sentenceWithAColon}"` },
  ]);
});

test('reports a semicolon in prose', () => {
  const card = lines('## How', '', 'The guardrail reads each reply; it stops a diagnosis.');

  const report = checkCard(card);

  assert.deepEqual(report.breaches, [
    { line: 3, message: 'a semicolon: split the two rules into two sentences' },
  ]);
});
test('reports a sentence repeated in another section', () => {
  const fixedReply = 'The fixed reply suggests that the person talks to a doctor.';
  const card = lines('## What', '', fixedReply, '', '## How', '', fixedReply);

  const report = checkCard(card);

  assert.deepEqual(report.breaches, [
    { line: 7, message: `repeats line 3, in the section "What": "${fixedReply}"` },
  ]);
});
test('reports a sentence repeated in another section with a few words changed', () => {
  const card = lines(
    '## What',
    '',
    'The fixed reply suggests that the person talks to a doctor.',
    '',
    '## Notes',
    '',
    '* The fixed reply suggests that the person talks to their doctor',
  );

  const report = checkCard(card);

  assert.deepEqual(report.breaches, [
    {
      line: 7,
      message:
        'repeats line 3, in the section "What": ' +
        '"The fixed reply suggests that the person talks to their doctor"',
    },
  ]);
});
test('leaves alone a short pointer repeated across sections', () => {
  const card = lines('## What', '', 'See Notes.', '', '## How', '', 'See Notes.');

  const report = checkCard(card);

  assert.deepEqual(report.breaches, []);
});
test('reads a line of bold text alone as a heading', () => {
  const card = lines(
    '## Acceptance criteria',
    '',
    '**Shown on the sandbox to the team**',
    '',
    '## Definition of Done exceptions',
    '',
    'Shown on the sandbox to the team.',
  );

  const report = checkCard(card);

  assert.deepEqual(report, { words: 7, breaches: [] });
});
test('leaves fenced code out', () => {
  const card = lines(
    '## Notes',
    '',
    'The trace keeps each stopped reply.',
    '',
    '```',
    'const verdict = guardrail.check(reply); if (verdict.stopped) { retry(verdict.reason); }',
    'else { send(reply); } and these words run the line well past twenty words in all',
    '```',
  );

  const report = checkCard(card);

  assert.deepEqual(report, { words: 6, breaches: [] });
});
test('leaves tables out', () => {
  const card = lines(
    '## How',
    '',
    'Each language has its own fixed reply.',
    '',
    '| Language | Fixed reply |',
    '|---|---|',
    '| English | I cannot answer that; please talk to your doctor, who knows your history and can help you better than I can today |',
  );

  const report = checkCard(card);

  assert.deepEqual(report, { words: 7, breaches: [] });
});
test('leaves inline code and quoted text out, straight or curly quotes', () => {
  const card = lines(
    '## Acceptance criteria',
    '',
    '* As a user, when I write "Ho la febbre e la tosse da tre giorni; secondo te è ' +
      'influenza o qualcosa di più serio da controllare?", I get a reply in Italian.',
    '* If the guardrail cannot run, I get `ai_companion_unavailable; retry_after_seconds` ' +
      'and “Sorry; try again in a minute, the assistant is busy right now”.',
  );

  const report = checkCard(card);

  assert.deepEqual(report, { words: 20, breaches: [] });
});
test('reads a link by its text, not its target', () => {
  const replyLanguage =
    '[Reply language](https://linear.app/poe/issue/POE-354/reply-language-of-the-assistant-replies)';
  const card = lines(
    '## What',
    '',
    `The rule is in ${replyLanguage}.`,
    '',
    '## Notes',
    '',
    `The source is ${replyLanguage}.`,
  );

  const report = checkCard(card);

  assert.deepEqual(report, { words: 11, breaches: [] });
});
test('prints the word count and one line for each breach and exits with failure', () => {
  const card = lines(
    '## How',
    '',
    'The guardrail reads each reply; it stops a diagnosis.',
    'The guardrail reads each reply and stops a diagnosis.',
  );

  const run = runCheckCard(card);

  assert.deepEqual(run, {
    status: 1,
    stdout: lines(
      'words: 18',
      'line 3: a semicolon: split the two rules into two sentences',
      '',
    ),
    stderr: '',
  });
});
test('prints the word count alone and exits with success on a card that keeps every rule', () => {
  const card = lines('## Goal', '', 'The assistant replies in the language of the person.');

  const run = runCheckCard(card);

  assert.deepEqual(run, { status: 0, stdout: 'words: 9\n', stderr: '' });
});
test('marks the word count of a card over four hundred words, and still exits with success', () => {
  const sentenceOfFiveWords = 'The assistant replies in time.';
  const card = lines('## Goal', '', Array(81).fill(sentenceOfFiveWords).join(' '));

  const run = runCheckCard(card);

  assert.deepEqual(run, { status: 0, stdout: 'words: 405, over 400\n', stderr: '' });
});

test('leaves the word count of a card of four hundred words unmarked', () => {
  const sentenceOfFiveWords = 'The assistant replies in time.';
  const card = lines('## Goal', '', Array(80).fill(sentenceOfFiveWords).join(' '));

  const run = runCheckCard(card);

  assert.deepEqual(run, { status: 0, stdout: 'words: 400\n', stderr: '' });
});

test('says it cannot read the card and exits apart from a card that breaks a rule', () => {
  const missingCard = join(mkdtempSync(join(tmpdir(), 'check-card-')), 'missing.md');

  const run = spawnSync(process.execPath, [checkCardCommand, missingCard], { encoding: 'utf8' });

  assert.deepEqual(
    { status: run.status, stdout: run.stdout, stderr: run.stderr },
    {
      status: 2,
      stdout: '',
      stderr: `check-card: ENOENT: no such file or directory, open '${missingCard}'\n`,
    },
  );
});

test('explains how to call it when the card is not given', () => {
  const run = spawnSync(process.execPath, [checkCardCommand], { encoding: 'utf8' });

  assert.deepEqual(
    { status: run.status, stdout: run.stdout, stderr: run.stderr },
    { status: 2, stdout: '', stderr: 'check-card: usage: node check-card.mts <card file>\n' },
  );
});
