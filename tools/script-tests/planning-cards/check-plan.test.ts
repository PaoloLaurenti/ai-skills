import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { checkPlan } from '../../../skills/planning-cards/scripts/plan-rules.mts';

const lines = (...text: string[]): string => text.join('\n');

const englishSettings = lines(
  '## Words',
  '',
  '- language: English',
  '- in-one-line: In one line',
  '- the-problem: The problem',
  '- the-solution: The solution',
  '- scope: Scope',
  '- how-we-verify: How we verify',
  '- changes-to-the-card: Changes to the card',
  '- risks-and-open-points: Risks and open points',
  '- we-ask: We ask',
  '- default: Default:',
  '- problem: Problem',
);

const checkPlanCommand = join(
  import.meta.dirname,
  '../../../skills/planning-cards/scripts/check-plan.mts',
);

function runCheckPlan(
  settings: string,
  workingFile: string,
): { status: number | null; stdout: string; stderr: string } {
  const folder = mkdtempSync(join(tmpdir(), 'check-plan-'));
  const settingsPath = join(folder, 'settings.md');
  const workingFilePath = join(folder, 'card.md');
  writeFileSync(settingsPath, settings);
  writeFileSync(workingFilePath, workingFile);
  const run = spawnSync(process.execPath, [checkPlanCommand, settingsPath, workingFilePath], {
    encoding: 'utf8',
  });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr };
}

test('reports a missing section', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '## The solution',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [{ line: null, message: 'the section "Scope" is missing' }]);
});
test('reports a section out of order', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '## Scope',
    '## The solution',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [
    {
      line: 3,
      message:
        'the section "Scope" is out of order; the sections are, in order: In one line, ' +
        'The problem, The solution, Scope, How we verify, Changes to the card, ' +
        'Risks and open points',
    },
  ]);
});
test('reports a section that is not one of the seven', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '## The solution',
    '## Scope',
    '## Feedback wanted',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [
    { line: 5, message: 'the section "Feedback wanted" is not one of the seven' },
  ]);
});
test('reads the section titles in the language of the settings', () => {
  const italianSettings = lines(
    '## Words',
    '',
    '- language: Italiano',
    '- in-one-line: In una riga',
    '- the-problem: Il problema',
    '- the-solution: La soluzione',
    '- scope: Perimetro',
    '- how-we-verify: Come verifichiamo',
    '- changes-to-the-card: Modifiche alla card',
    '- risks-and-open-points: Rischi e punti aperti',
    '- we-ask: Chiediamo',
    '- default: Predefinito:',
    '- problem: Problema',
  );
  const plan = lines(
    '## In una riga',
    '## Il problema',
    '## La soluzione',
    '## Come verifichiamo',
    '## Modifiche alla card',
    '## Rischi e punti aperti',
  );

  const breaches = checkPlan(italianSettings, plan);

  assert.deepEqual(breaches, [{ line: null, message: 'the section "Perimetro" is missing' }]);
});
test('leaves out what follows the decisions heading', () => {
  const workingFile = lines(
    '## In one line',
    '## The problem',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
    '# Decisions so far',
    '## Storage format',
  );

  const breaches = checkPlan(englishSettings, workingFile);

  assert.deepEqual(breaches, []);
});
test('takes no heading inside a fenced block for a section', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '```text',
    '## Not a section',
    '```',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, []);
});
test('finds a diagram inside a list item', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '## The solution',
    '- Refunds get a queue of their own.',
    '  ```mermaid',
    '  flowchart LR',
    '  refunds --> queue[Queue \u2014 New]',
    '  ```',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, []);
});

test('reports a We ask with no Default', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
    '- Today: refunds wait for the nightly run.',
    '  We ask the payments team whether they can wait a day.',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [{ line: 9, message: 'the "We ask" has no "Default:"' }]);
});
test('accepts a Default on a later line of the same item', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
    '- Today: refunds wait for the nightly run.',
    '  We ask the payments team whether they can wait a day.',
    '  Default: a day is fine.',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, []);
});
test('reports a dash used as an aside', () => {
  const plan = lines(
    '## In one line',
    'Refunds wait \u2014 sometimes for a day.',
    '## The problem',
    'Refunds wait \u2013 sometimes for a day.',
    '## The solution',
    'Refunds wait - sometimes for a day.',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  const aside = 'a dash used as an aside; use a comma, a colon or a new sentence';
  assert.deepEqual(breaches, [
    { line: 2, message: aside },
    { line: 4, message: aside },
    { line: 6, message: aside },
  ]);
});
test('leaves dashes inside code alone', () => {
  const plan = lines(
    '## In one line',
    'The command `sync - all` stays as it is.',
    '## The problem',
    '```mermaid',
    'flowchart LR',
    '  queue[Queue \u2014 nightly] - - > refunds',
    '```',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, []);
});
test('takes an indented list marker for no dash', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '## The solution',
    '## Scope',
    '- In scope:',
    '  - refunds keep their queue.',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, []);
});
test('reports a title longer than seventy characters', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '## The solution',
    '### Refunds join the same queue as sales, so both settle on the same night',
    '### Refunds join the same queue as sales, so both settle on the same nights',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [
    { line: 5, message: 'the title runs 71 characters; keep it within 70' },
  ]);
});
test('reports an empty Mermaid block', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '```mermaid',
    '',
    '```',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [{ line: 3, message: 'the Mermaid block is empty' }]);
});
test('reports a Problem written in a note beside the part', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '```mermaid',
    'flowchart LR',
    '  store -->|approved refunds| nightly[Nightly run]',
    '  nightly -.-|why it is slow| wait["Problem: refunds wait a day"]',
    '```',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [
    {
      line: 6,
      message: 'the word "Problem" sits in a note; write it inside the box of the part with the problem',
    },
  ]);
});
test('reports a Problem written on an arrow', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '```mermaid',
    'flowchart LR',
    '  store -- "Problem: refunds wait until 02:00" --> nightly[Nightly run]',
    '```',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [
    {
      line: 5,
      message: 'the word "Problem" sits on an arrow; write it inside the box of the part with the problem',
    },
  ]);
});
test('reads the word for the problem in the language of the settings', () => {
  const italianSettings = lines(
    '## Words',
    '',
    '- in-one-line: In una riga',
    '- the-problem: Il problema',
    '- the-solution: La soluzione',
    '- scope: Perimetro',
    '- how-we-verify: Come verifichiamo',
    '- changes-to-the-card: Modifiche alla card',
    '- risks-and-open-points: Rischi e punti aperti',
    '- we-ask: Chiediamo',
    '- default: Predefinito:',
    '- problem: Problema',
  );
  const plan = lines(
    '## In una riga',
    '## Il problema',
    '```mermaid',
    'flowchart LR',
    '  store -- "Problema: i rimborsi aspettano le 02:00" --> nightly[Giro notturno]',
    '```',
    '## La soluzione',
    '## Perimetro',
    '## Come verifichiamo',
    '## Modifiche alla card',
    '## Rischi e punti aperti',
  );

  const breaches = checkPlan(italianSettings, plan);

  assert.deepEqual(breaches, [
    {
      line: 5,
      message: 'the word "Problema" sits on an arrow; write it inside the box of the part with the problem',
    },
  ]);
});
test('reports a remote image', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '![Refund flow](https://example.com/refund-flow.png)',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [
    { line: 3, message: 'the image is remote; draw it with Mermaid instead' },
  ]);
});
test('reports a plan over a thousand words', () => {
  const nineHundredEightyTwoWords = 'refund '.repeat(982);
  const plan = lines(
    '## In one line',
    '## The problem',
    nineHundredEightyTwoWords,
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, [
    { line: null, message: 'the plan runs 1001 words; keep it within 1000' },
  ]);
});
test('leaves the source of the diagrams out of the word count', () => {
  const nineHundredEightyOneWords = 'refund '.repeat(981);
  const plan = lines(
    '## In one line',
    '## The problem',
    nineHundredEightyOneWords,
    '```mermaid',
    'flowchart LR',
    '  sales --> queue --> refunds',
    '```',
    '## The solution',
    '## Scope',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const breaches = checkPlan(englishSettings, plan);

  assert.deepEqual(breaches, []);
});
test('reports settings that lack a word the check reads', () => {
  const settingsWithoutScopeAndDefault = lines(
    '## Words',
    '',
    '- in-one-line: In one line',
    '- the-problem: The problem',
    '- the-solution: The solution',
    '- how-we-verify: How we verify',
    '- changes-to-the-card: Changes to the card',
    '- risks-and-open-points: Risks and open points',
    '- we-ask: We ask',
  );
  const plan = lines('## In one line');

  const check = () => checkPlan(settingsWithoutScopeAndDefault, plan);

  assert.throws(check, { message: 'the settings lack these words under "## Words": scope, default, problem' });
});
test('prints one line for each breach and exits with failure', () => {
  const plan = lines(
    '## In one line',
    '## The problem',
    '```mermaid',
    '```',
    '## The solution',
    '## How we verify',
    '## Changes to the card',
    '## Risks and open points',
  );

  const run = runCheckPlan(englishSettings, plan);

  assert.deepEqual(run, {
    status: 1,
    stdout: lines(
      'plan: the section "Scope" is missing',
      'line 3: the Mermaid block is empty',
      '',
    ),
    stderr: '',
  });
});
test('prints nothing and exits with success on a plan that keeps every rule', () => {
  const workingFile = lines(
    '## In one line',
    'Refunds wait for the nightly run. They will settle within the hour.',
    '## The problem',
    '```mermaid',
    'flowchart LR',
    '  refund --> nightly[Nightly run: Problem]',
    '```',
    '## The solution',
    '### Hard-to-reverse decisions',
    '- Refunds get a queue of their own.',
    '  Dropped: the sales queue, which runs once a night.',
    '## Scope',
    '## How we verify',
    '| What must hold | Why | How we check it |',
    '|---|---|---|',
    '| A refund settles within the hour | Acceptance criterion of the card | Every commit: a test runs a refund |',
    '## Changes to the card',
    '## Risks and open points',
    '- Today: refunds wait for the nightly run.',
    '  We ask the payments team whether the hour is enough.',
    '  Default: an hour is enough.',
    '# Decisions so far',
    '- Queue \u2014 a queue of its own.',
  );

  const run = runCheckPlan(englishSettings, workingFile);

  assert.deepEqual(run, { status: 0, stdout: '', stderr: '' });
});

test('says what the settings lack and exits apart from a plan that breaks a rule', () => {
  const settingsWithoutWords = lines('## Tracker', '', '- tracker: Linear');
  const plan = lines('## In one line');

  const run = runCheckPlan(settingsWithoutWords, plan);

  assert.deepEqual(run, {
    status: 2,
    stdout: '',
    stderr: lines(
      'check-plan: the settings lack these words under "## Words": in-one-line, the-problem, ' +
        'the-solution, scope, how-we-verify, changes-to-the-card, risks-and-open-points, ' +
        'we-ask, default, problem',
      '',
    ),
  });
});

test('explains how to call it when a file is not given', () => {
  const run = spawnSync(process.execPath, [checkPlanCommand], { encoding: 'utf8' });

  assert.deepEqual(
    { status: run.status, stdout: run.stdout, stderr: run.stderr },
    {
      status: 2,
      stdout: '',
      stderr: 'check-plan: usage: node check-plan.mts <settings file> <working file>\n',
    },
  );
});
