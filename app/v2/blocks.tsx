"use client";

import React from "react";
import MathExpression from "../components/math-expression";
import { V2Theme } from "./theme";
import { Item, ParsedSolution, Section, SectionKey } from "./solution-parse";

// Block-level styling only. The text inside every block is drawn by the unchanged MathExpression.

const ICONS: Record<string, React.ReactNode> = {
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  steps: <path d="M4 6h4v4h4v4h4v4h4" />,
  xc: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 9l-6 6M9 9l6 6" />
    </>
  ),
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  pin: <path d="M6 3h12v18l-6-4-6 4z" />,
  ok: <path d="M5 12l5 5 9-10" />,
  warn: <path d="M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8h.01M11 12h1v5h1" />
    </>
  ),
};

function Icon({ name, color, size = 18, w = 2.2 }: { name: string; color: string; size?: number; w?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const SECTION_ICON: Record<SectionKey, string> = {
  concept: "bulb",
  given: "list",
  solution: "steps",
  whynot: "xc",
  shortcut: "bolt",
  remember: "pin",
};

const body = (T: V2Theme): React.CSSProperties => ({ fontSize: 16, lineHeight: 1.6, color: T.text, minWidth: 0, overflowX: "auto" });

function Head({ T, icon, label, color }: { T: V2Theme; icon: string; label: string; color?: string }) {
  const c = color || T.acc;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
      <span style={{ width: 26, height: 26, borderRadius: 8, background: T.tint, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} color={c} size={16} />
      </span>
      <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: c }}>{label}</span>
    </div>
  );
}

const Text = ({ T, exp, resourceUrl }: { T: V2Theme; exp: string; resourceUrl: string }) => (
  <div style={body(T)}>
    <MathExpression exp={exp} resourceUrl={resourceUrl} />
  </div>
);

const card = (T: V2Theme, extra?: React.CSSProperties): React.CSSProperties => ({
  background: T.card,
  border: `1.5px solid ${T.line}`,
  borderRadius: 18,
  padding: 16,
  ...extra,
});

function Steps({ T, items, resourceUrl }: { T: V2Theme; items: Item[]; resourceUrl: string }) {
  return (
    <div>
      {items.map((it, i) => {
        const last = i === items.length - 1;
        return (
          <div key={i} style={{ position: "relative", display: "flex", gap: 14, paddingBottom: last ? 0 : 14 }}>
            {!last && <div style={{ position: "absolute", left: 13, top: 30, bottom: -14, width: 2, background: T.line }} />}
            <span style={{ width: 28, height: 28, borderRadius: "50%", background: T.acc, color: T.onacc, fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", position: "relative" }}>
              {i + 1}
            </span>
            <div style={{ flex: 1, minWidth: 0, paddingTop: 1 }}>
              <Text T={T} exp={it.text} resourceUrl={resourceUrl} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WhyNot({ T, items, resourceUrl }: { T: V2Theme; items: Item[]; resourceUrl: string }) {
  return (
    <div>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 0", borderTop: `1px solid ${T.line}` }}>
          <span style={{ minWidth: 26, height: 26, padding: "0 4px", borderRadius: 8, background: T.badt, color: T.bad, fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", marginTop: 1 }}>
            {it.label}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text T={T} exp={it.text} resourceUrl={resourceUrl} />
          </div>
        </div>
      ))}
    </div>
  );
}

function SectionBlock({ T, s, resourceUrl }: { T: V2Theme; s: Section; resourceUrl: string }) {
  const bad = s.key === "whynot";
  let inner: React.ReactNode;
  if (s.key === "solution" && s.items) inner = <Steps T={T} items={s.items} resourceUrl={resourceUrl} />;
  else if (s.key === "whynot" && s.items) inner = <WhyNot T={T} items={s.items} resourceUrl={resourceUrl} />;
  else inner = <Text T={T} exp={s.text} resourceUrl={resourceUrl} />;

  const style: React.CSSProperties =
    s.key === "shortcut"
      ? { background: T.tint, border: `1.5px dashed ${T.acc}`, borderRadius: 18, padding: 16 }
      : s.key === "remember"
      ? { background: T.tint2, borderRadius: 18, padding: 16 }
      : card(T);

  return (
    <div style={style}>
      <Head T={T} icon={SECTION_ICON[s.key]} label={s.heading} color={bad ? T.bad : undefined} />
      {inner}
    </div>
  );
}

export function AnswerBar({ T, label, value }: { T: V2Theme; label: string; value: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: T.acc, color: T.onacc, borderRadius: 18, padding: "14px 16px" }}>
      <span style={{ width: 32, height: 32, borderRadius: "50%", background: T.onacc, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        <Icon name="ok" color={T.acc} size={18} w={3} />
      </span>
      <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase" }}>{label}</span>
      <span style={{ marginLeft: "auto", fontSize: 26, lineHeight: "32px", fontWeight: 800 }}>{value}</span>
    </div>
  );
}

export function SolutionBlocks({ T, parsed, raw, resourceUrl }: { T: V2Theme; parsed: ParsedSolution; raw: string; resourceUrl: string }) {
  if (parsed.plain) {
    // Pattern did not match (old format): the whole text in one plain block.
    return (
      <div style={card(T)}>
        <Head T={T} icon="steps" label="Solution" />
        <Text T={T} exp={raw} resourceUrl={resourceUrl} />
      </div>
    );
  }
  return (
    <>
      {parsed.sections.map((s, i) => (
        <SectionBlock key={i} T={T} s={s} resourceUrl={resourceUrl} />
      ))}
      {parsed.answerValue ? <AnswerBar T={T} label={parsed.answerLabel || "ANSWER"} value={parsed.answerValue} /> : null}
    </>
  );
}

export function ComingSoon({ T }: { T: V2Theme }) {
  return (
    <div style={card(T)}>
      <Head T={T} icon="steps" label="Solution" />
      <div style={body(T)}>The solution for this question is coming soon.</div>
    </div>
  );
}

export function NoteBlock({ T, note }: { T: V2Theme; note: { kind: "dispute" | "no_key"; answer_key: string | null; model_answer: string } }) {
  const dispute = note.kind === "dispute";
  const c = dispute ? T.bad : T.warn;
  const bg = dispute ? T.badt : T.warnt;
  const cell = (label: string, value: string) => (
    <div style={{ flex: 1, border: `1.5px solid ${c}`, borderRadius: 12, padding: "10px 12px" }}>
      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: c }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: T.text, marginTop: 2 }}>{value}</div>
    </div>
  );
  return (
    <div style={{ background: bg, border: `1.5px solid ${c}`, borderRadius: 18, padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Icon name={dispute ? "warn" : "info"} color={c} size={22} w={2.4} />
        <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: c }}>
          {dispute ? "Answer dispute" : "No answer key"}
        </span>
      </div>
      <div style={{ ...body(T), marginTop: 8 }}>
        {dispute ? "The answer key and our worked solution do not agree." : "This question has no official answer key."}
      </div>
      {dispute && (
        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          {cell("Answer key", note.answer_key ?? "—")}
          {cell("Model answer", note.model_answer)}
        </div>
      )}
    </div>
  );
}

// ----- question side

export function QuestionBlock({ T, exp, resourceUrl, pyo }: { T: V2Theme; exp: string; resourceUrl: string; pyo?: string | null }) {
  return (
    <div style={{ background: T.tint, border: `1.5px solid ${T.line}`, borderRadius: 18, padding: 16 }}>
      <Text T={T} exp={exp} resourceUrl={resourceUrl} />
      {pyo ? (
        <div style={{ marginTop: 12, textAlign: "right" }}>
          <span style={{ display: "inline-block", fontSize: 12, lineHeight: "16px", fontWeight: 700, letterSpacing: ".03em", color: T.deep, background: T.tint2, borderRadius: 999, padding: "4px 10px" }}>{pyo}</span>
        </div>
      ) : null}
    </div>
  );
}

export function PassageBlock({ T, exp, resourceUrl }: { T: V2Theme; exp: string; resourceUrl: string }) {
  return (
    <div style={{ background: T.card, border: `1.5px solid ${T.line}`, borderLeft: `5px solid ${T.acc}`, borderRadius: 14, padding: "14px 16px" }}>
      <Text T={T} exp={exp} resourceUrl={resourceUrl} />
    </div>
  );
}

export function OptionBlock({ T, label, exp, resourceUrl }: { T: V2Theme; label: string; exp: string; resourceUrl: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: T.card, border: `1.5px solid ${T.line}`, borderRadius: 14, padding: "10px 14px", minHeight: 34 }}>
      <span style={{ width: 32, height: 32, borderRadius: "50%", background: T.tint2, color: T.deep, fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        {label}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Text T={T} exp={exp} resourceUrl={resourceUrl} />
      </div>
    </div>
  );
}
