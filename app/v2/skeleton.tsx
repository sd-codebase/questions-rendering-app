import React from "react";
import { V2Theme } from "./theme";

// Loading skeleton: CSS only (no antd, no JS), so it is part of the first HTML the browser paints.
// Matches the frozen design boards S1-S4 (quiz: question + options, review: + solution parts).

const bar = (T: V2Theme, w: string, h = 14, mt = 0): React.CSSProperties => ({
  width: w,
  height: h,
  borderRadius: 7,
  marginTop: mt,
  background: `linear-gradient(90deg, ${T.tint2} 25%, ${T.dark ? T.tint : "#FFFFFF"} 50%, ${T.tint2} 75%)`,
  backgroundSize: "200% 100%",
  animation: "qr2-sh 1.4s linear infinite",
});
const circ = (T: V2Theme, d = 32): React.CSSProperties => ({
  width: d,
  height: d,
  borderRadius: "50%",
  flex: "none",
  background: T.tint2,
});
const box = (T: V2Theme, tinted = false): React.CSSProperties => ({
  background: tinted ? T.tint : T.card,
  border: `1.5px solid ${T.line}`,
  borderRadius: 18,
  padding: 16,
});

function Card({ T, head, children }: { T: V2Theme; head: string; children: React.ReactNode }) {
  return (
    <div style={box(T)}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <div style={circ(T, 26)} />
        <div style={bar(T, head, 12)} />
      </div>
      {children}
    </div>
  );
}

export function Skeleton({ T, review }: { T: V2Theme; review: boolean }) {
  return (
    <div aria-busy="true" aria-label="Loading" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <style>{`@keyframes qr2-sh{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      <div style={{ ...box(T, true), padding: 18 }}>
        <div style={bar(T, "96%", 15)} />
        <div style={bar(T, "88%", 15, 12)} />
        <div style={bar(T, "92%", 15, 12)} />
        <div style={bar(T, "54%", 15, 12)} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {["70%", "56%", "80%", "48%"].map((w, i) => (
          <div
            key={i}
            style={{ display: "flex", alignItems: "center", gap: 12, background: T.card, border: `1.5px solid ${T.line}`, borderRadius: 14, padding: "10px 14px", minHeight: 34 }}
          >
            <div style={circ(T)} />
            <div style={bar(T, w)} />
          </div>
        ))}
      </div>
      {review && (
        <>
          <Card T={T} head="28%">
            <div style={bar(T, "96%")} />
            <div style={bar(T, "74%", 14, 10)} />
          </Card>
          <Card T={T} head="24%">
            {["60%", "76%", "44%"].map((w, i) => (
              <div key={i} style={{ display: "flex", gap: 14, paddingBottom: 12 }}>
                <div style={circ(T, 28)} />
                <div style={{ flex: 1 }}>
                  <div style={bar(T, "92%")} />
                  <div style={bar(T, w, 14, 8)} />
                </div>
              </div>
            ))}
          </Card>
          <Card T={T} head="46%">
            {[0, 1].map((i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: "8px 0", borderTop: `1px solid ${T.line}` }}>
                <div style={circ(T, 26)} />
                <div style={{ flex: 1 }}>
                  <div style={bar(T, "90%", 13)} />
                </div>
              </div>
            ))}
          </Card>
          <div style={{ height: 58, borderRadius: 18, background: T.tint2 }} />
        </>
      )}
    </div>
  );
}
