import { readFileSync } from 'node:fs';

import { checkPlan } from './plan-rules.mts';

// Exit statuses: a plan that keeps every rule, one that breaks some, and a check
// that could not run, so the agent tells a plan to fix from a run to repair.
const kept = 0;
const broken = 1;
const notRun = 2;

const [settingsPath, workingFilePath] = process.argv.slice(2);
try {
  if (settingsPath === undefined || workingFilePath === undefined) {
    throw new Error('usage: node check-plan.mts <settings file> <working file>');
  }
  const breaches = checkPlan(
    readFileSync(settingsPath, 'utf8'),
    readFileSync(workingFilePath, 'utf8'),
  );
  for (const { line, message } of breaches) {
    console.log(`${line === null ? 'plan' : `line ${line}`}: ${message}`);
  }
  process.exitCode = breaches.length > 0 ? broken : kept;
} catch (error) {
  console.error(`check-plan: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = notRun;
}
