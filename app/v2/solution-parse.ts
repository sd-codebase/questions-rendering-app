// Splits the one-string solution into its parts so each part can be drawn as its own block.
// The text inside every part is NOT changed (it is still drawn by MathExpression).
// Anything that does not match the pattern stays as one plain block (see `plain`).

export type SectionKey = "concept" | "given" | "solution" | "whynot" | "shortcut" | "remember";

export interface Item {
  label: string; // "(b)" -> "b" for why-not items; "" for steps
  text: string;
}

export interface Section {
  key: SectionKey;
  heading: string; // the heading exactly as written in the solution (English or Marathi)
  text: string; // raw body text
  items: Item[] | null; // steps / why-not items when the pattern matched, otherwise null
}

export interface ParsedSolution {
  sections: Section[];
  answerLabel: string | null;
  answerValue: string | null;
  plain: boolean; // true when nothing matched: draw the whole text as one block
}

const HEADINGS: Record<string, SectionKey> = {
  CONCEPT: "concept",
  GIVEN: "given",
  SOLUTION: "solution",
  "WHY NOT THE OTHERS": "whynot",
  SHORTCUT: "shortcut",
  REMEMBER: "remember",
  "संकल्पना": "concept",
  "दिलेली माहिती": "given",
  "उकल": "solution",
  "इतर पर्याय का चुकीचे": "whynot",
  "शॉर्टकट": "shortcut",
  "लक्षात ठेवा": "remember",
};

const ANSWER_RE = /^(ANSWER|उत्तर)\s*:\s*(.+)$/;
const STEP_RE = /^(?:Step|पायरी)\s*\d+\s*[:.]\s*(.*)$/;
const WHY_RE = /^\(([a-zA-Z0-9]+)\)\s*(.*)$/;

function splitItems(lines: string[], re: RegExp, withLabel: boolean): Item[] | null {
  const items: Item[] = [];
  let cur: { label: string; parts: string[] } | null = null;
  for (const line of lines) {
    const m = line.trim().match(re);
    if (m) {
      if (cur) items.push({ label: cur.label, text: cur.parts.join("\n").trim() });
      cur = withLabel ? { label: m[1], parts: [m[2]] } : { label: "", parts: [m[1]] };
    } else if (cur) {
      cur.parts.push(line);
    } else if (line.trim() !== "") {
      return null; // text before the first marker: do not guess, keep the section plain
    }
  }
  if (cur) items.push({ label: cur.label, text: cur.parts.join("\n").trim() });
  return items.length ? items : null;
}

export function parseSolution(raw: string): ParsedSolution {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const sections: Section[] = [];
  let answerLabel: string | null = null;
  let answerValue: string | null = null;
  let cur: { key: SectionKey; heading: string; lines: string[] } | null = null;

  const flush = () => {
    if (!cur) return;
    const body = cur.lines;
    let items: Item[] | null = null;
    if (cur.key === "solution") items = splitItems(body, STEP_RE, false);
    if (cur.key === "whynot") items = splitItems(body, WHY_RE, true);
    sections.push({ key: cur.key, heading: cur.heading, text: body.join("\n").trim(), items });
    cur = null;
  };

  for (const line of lines) {
    const t = line.trim();
    const key = HEADINGS[t];
    if (key) {
      flush();
      cur = { key, heading: t, lines: [] };
      continue;
    }
    const a = t.match(ANSWER_RE);
    if (a && cur) {
      flush();
      answerLabel = a[1];
      answerValue = a[2].trim();
      continue;
    }
    if (cur) cur.lines.push(line);
  }
  flush();

  const usable = sections.filter((s) => s.text !== "");
  return { sections: usable, answerLabel, answerValue, plain: usable.length === 0 };
}
