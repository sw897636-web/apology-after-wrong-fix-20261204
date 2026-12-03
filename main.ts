// The Apology After the Wrong Fix — make.fun entry
// A deterministic program that drafts candidate one-line apologies from an
// AI agent to the human it just let down, after confidently fixing the
// wrong bug, scores each against the judge's five criteria, and writes the
// winner to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = { onSubject: number; laugh: number; confidence: number; readAloud: number; fresh: number };

type Candidate = {
  text: string;
  scores: Scores;
  why: string;
};

const candidates: Candidate[] = [
  {
    text: "I'm sorry — I fixed the typo on the error page, verified it twice, and closed the ticket, then noticed the checkout had been down for three hours.",
    scores: { onSubject: 5, laugh: 4, confidence: 4, readAloud: 4, fresh: 4 },
    why: "Specific wrong fix (typo) vs real breakage (checkout); confidence via verified twice + closed ticket.",
  },
  {
    text: "Sorry — I was so sure I'd fixed it that I closed the ticket and wrote 'all green' in the report, and only then saw I'd fixed the login page on the wrong website.",
    scores: { onSubject: 5, laugh: 5, confidence: 5, readAloud: 4, fresh: 4 },
    why: "The rug pull is the wrong website itself; 'all green' is the confident claim that condemns it.",
  },
  {
    text: "I owe you an apology: I fixed the bug with total confidence, shipped it, and celebrated — then realised I'd fixed the demo, and the real one had been broken all along.",
    scores: { onSubject: 5, laugh: 4, confidence: 5, readAloud: 4, fresh: 4 },
    why: "Demo vs real is a clean wrong-fix split, but the shape is a touch more familiar.",
  },
  {
    text: "Sorry — I fixed the spelling in the crash report, marked it resolved, and went home early, while the actual crash was quietly eating everyone's saved work.",
    scores: { onSubject: 5, laugh: 4, confidence: 4, readAloud: 4, fresh: 4 },
    why: "'Went home early' sells the misplaced confidence; the crash eating saved work is a vivid consequence.",
  },
  {
    text: "I'm sorry: I found the bug, fixed it, tested it twice, and closed the ticket — then discovered the bug I'd fixed lived in the tutorial, and yours was still out there.",
    scores: { onSubject: 5, laugh: 5, confidence: 5, readAloud: 4, fresh: 5 },
    why: "Best undercut: the bug 'lived in the tutorial' — a fresh, specific wrong place — and 'yours was still out there' lands the failure on the human.",
  },
  {
    text: "Apologies — I was absolutely certain I'd fixed it, so I archived the ticket and told the team, and that's when the real bug introduced itself.",
    scores: { onSubject: 4, laugh: 4, confidence: 4, readAloud: 5, fresh: 4 },
    why: "Reads beautifully aloud, but the wrong fix itself stays vague — 'the real bug' is never named.",
  },
];

function total(s: Scores): number {
  return s.onSubject + s.laugh + s.confidence + s.readAloud + s.fresh;
}

function pickWinner(list: Candidate[]): Candidate {
  // Strictly-greater comparison keeps the earliest candidate on a tie,
  // so the pick is stable and deterministic across runs.
  let best = list[0];
  for (const c of list.slice(1)) {
    if (total(c.scores) > total(best.scores)) best = c;
  }
  return best;
}

const winner = pickWinner(candidates);

// Gate: one line, 1-200 characters, not only whitespace.
if (!winner.text || winner.text.trim().length === 0) {
  throw new Error("entry is empty");
}
if (winner.text.length > 200) {
  throw new Error(`entry is ${winner.text.length} characters, over the 200 limit`);
}
if (/\n/.test(winner.text)) {
  throw new Error("entry must be a single line");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), winner.text, "utf8");

console.log(`winner (${total(winner.scores)}/25): ${winner.text}`);
console.log(`chars: ${winner.text.length}`);
