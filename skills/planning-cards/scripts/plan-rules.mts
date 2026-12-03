export type Breach = { line: number | null; message: string };

const sectionKeys = [
  'in-one-line',
  'the-problem',
  'the-solution',
  'scope',
  'how-we-verify',
  'changes-to-the-card',
  'risks-and-open-points',
];

// The working file keeps the decisions taken so far under this heading, after the
// plan; neither the check nor the tracker reads them.
const decisionsHeading = '# Decisions so far';

const listMarker = /^\s*([-*+]|\d+\.)\s+/;

type Heading = { level: number; title: string };

// A Mermaid block is a diagram; any other fenced block is code.
type Block = 'prose' | 'code' | 'diagram';

type PlanLine = { number: number; text: string; block: Block; heading: Heading | null };

function readHeading(text: string): Heading | null {
  const heading = /^(#+)\s+(.*)$/.exec(text);
  return heading ? { level: heading[1].length, title: heading[2].trim() } : null;
}

function readPlan(workingFile: string): PlanLine[] {
  const all = workingFile.split('\n');
  const decisions = all.indexOf(decisionsHeading);
  const plan = decisions === -1 ? all : all.slice(0, decisions);
  let fence: Block = 'prose';
  return plan.map((text, index) => {
    const isFence = text.trimStart().startsWith('```');
    const opening = fence === 'prose' && isFence;
    if (opening) {
      fence = text.trim() === '```mermaid' ? 'diagram' : 'code';
    }
    const block: Block = fence;
    if (!opening && fence !== 'prose' && isFence) {
      fence = 'prose';
    }
    return {
      number: index + 1,
      text,
      block,
      heading: block === 'prose' ? readHeading(text) : null,
    };
  });
}

// The fixed words of the plan the check reads, in the plan's language.
type Words = { sections: string[]; weAsk: string; defaultLabel: string; problem: string };

function readWords(settings: string): Words {
  const found = new Map<string, string>();
  let inWords = false;
  for (const text of settings.split('\n')) {
    if (text.startsWith('## ')) {
      inWords = text.slice(3).trim() === 'Words';
      continue;
    }
    const word = inWords ? /^- ([a-z-]+): (.+)$/.exec(text) : null;
    if (word) {
      found.set(word[1], word[2].trim());
    }
  }
  const missing = [...sectionKeys, 'we-ask', 'default', 'problem'].filter((key) => !found.has(key));
  if (missing.length > 0) {
    throw new Error(`the settings lack these words under "## Words": ${missing.join(', ')}`);
  }
  const word = (key: string): string => found.get(key) ?? '';
  return {
    sections: sectionKeys.map(word),
    weAsk: word('we-ask'),
    defaultLabel: word('default'),
    problem: word('problem'),
  };
}

export function checkPlan(settings: string, workingFile: string): Breach[] {
  const words = readWords(settings);
  const plan = readPlan(workingFile);
  return [
    ...sectionBreaches(plan, words.sections),
    ...openPointBreaches(plan, words.weAsk, words.defaultLabel),
    ...asideDashBreaches(plan),
    ...longTitleBreaches(plan),
    ...emptyDiagramBreaches(plan),
    ...problemInANoteBreaches(plan, words.problem),
    ...problemOnAnArrowBreaches(plan, words.problem),
    ...remoteImageBreaches(plan),
    ...lengthBreaches(plan),
  ];
}

function sectionBreaches(plan: PlanLine[], sections: string[]): Breach[] {
  const headings = plan.flatMap(({ number, heading }) =>
    heading?.level === 2 ? [{ line: number, title: heading.title }] : [],
  );
  const unknown = headings.filter(({ title }) => !sections.includes(title));
  if (unknown.length > 0) {
    return unknown.map(({ line, title }) => ({
      line,
      message: `the section "${title}" is not one of the seven`,
    }));
  }
  const titles = headings.map(({ title }) => title);
  const missing = sections.filter((section) => !titles.includes(section));
  if (missing.length > 0) {
    return missing.map((section) => ({ line: null, message: `the section "${section}" is missing` }));
  }
  const misplaced = headings.find(({ title }, index) => title !== sections[index]);
  if (misplaced) {
    return [
      {
        line: misplaced.line,
        message: `the section "${misplaced.title}" is out of order; the sections are, in order: ${sections.join(', ')}`,
      },
    ];
  }
  return [];
}

function openPointBreaches(plan: PlanLine[], weAsk: string, defaultLabel: string): Breach[] {
  return plan
    .filter(({ text, block }) => block === 'prose' && text.includes(weAsk))
    .filter((line) => !restOfItem(plan, line).some(({ text }) => text.includes(defaultLabel)))
    .map(({ number }) => ({
      line: number,
      message: `the "${weAsk}" has no "${defaultLabel}"`,
    }));
}

// The line itself and those continuing it: an item or a paragraph ends at a blank
// line, a heading or the next list item.
function restOfItem(plan: PlanLine[], start: PlanLine): PlanLine[] {
  const following = plan.slice(start.number);
  const end = following.findIndex(
    ({ text }) => text.trim() === '' || text.startsWith('#') || listMarker.test(text),
  );
  return [start, ...(end === -1 ? following : following.slice(0, end))];
}

function prose(text: string): string {
  return text.replace(listMarker, '').replace(/`[^`]*`/g, '');
}

function asideDashBreaches(plan: PlanLine[]): Breach[] {
  return plan
    .filter(({ text, block }) => block === 'prose' && /[—–]| - /.test(prose(text)))
    .map(({ number }) => ({
      line: number,
      message: 'a dash used as an aside; use a comma, a colon or a new sentence',
    }));
}

const longestTitle = 70;

function longTitleBreaches(plan: PlanLine[]): Breach[] {
  return plan.flatMap(({ number, heading }) =>
    heading && heading.title.length > longestTitle
      ? [
          {
            line: number,
            message: `the title runs ${heading.title.length} characters; keep it within ${longestTitle}`,
          },
        ]
      : [],
  );
}

function emptyDiagramBreaches(plan: PlanLine[]): Breach[] {
  return plan
    .filter(({ text, block }) => block === 'diagram' && text.trim() === '```mermaid')
    .filter(({ number }) => {
      const following = plan.slice(number);
      const end = following.findIndex(({ text }) => text.trimStart().startsWith('```'));
      const source = end === -1 ? following : following.slice(0, end);
      return source.every(({ text }) => text.trim() === '');
    })
    .map(({ number }) => ({ line: number, message: 'the Mermaid block is empty' }));
}

// The word goes inside the box of the part with the problem, so the "before" diagram
// and the "after" one compare box by box.
const problemPlacement = 'write it inside the box of the part with the problem';

const box = /[[({][^\])}]*[\])}]/g;

function problemInANoteBreaches(plan: PlanLine[], problem: string): Breach[] {
  return plan
    .filter(({ text, block }) => block === 'diagram' && text.includes('-.-') && text.includes(problem))
    .map(({ number }) => ({
      line: number,
      message: `the word "${problem}" sits in a note; ${problemPlacement}`,
    }));
}

function problemOnAnArrowBreaches(plan: PlanLine[], problem: string): Breach[] {
  return plan
    .filter(({ text, block }) => block === 'diagram' && text.replace(box, '').includes(problem))
    .map(({ number }) => ({
      line: number,
      message: `the word "${problem}" sits on an arrow; ${problemPlacement}`,
    }));
}

function remoteImageBreaches(plan: PlanLine[]): Breach[] {
  return plan
    .filter(({ text, block }) => block === 'prose' && /!\[[^\]]*\]\(\s*https?:/.test(prose(text)))
    .map(({ number }) => ({
      line: number,
      message: 'the image is remote; draw it with Mermaid instead',
    }));
}

// About ten minutes of reading for a teammate whose first language is not the plan's.
const mostWords = 1000;

function lengthBreaches(plan: PlanLine[]): Breach[] {
  const words = plan
    .filter(({ block }) => block !== 'diagram')
    .flatMap(({ text }) => text.split(/\s+/))
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
  return words > mostWords
    ? [{ line: null, message: `the plan runs ${words} words; keep it within ${mostWords}` }]
    : [];
}
