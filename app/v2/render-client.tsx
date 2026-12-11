"use client";

import { useEffect, useMemo, useState } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import { QuestionApiResponse, QuestionData } from "@/app/types/question";
import { ImageSizeContext, DEFAULT_IMAGE_SIZE, WIDE_IMAGE_SIZE } from "@/app/components/image-size";
import { Skeleton } from "./skeleton";
import { makeTheme } from "./theme";
import { parseSolution } from "./solution-parse";
import { ComingSoon, NoteBlock, OptionBlock, PassageBlock, QuestionBlock, SolutionBlocks } from "./blocks";

const Urls: Record<string, string | undefined> = {
  jeemains: process.env.NEXT_PUBLIC_JEE_MAINS_BASE_URL,
  jeeadvanced: process.env.NEXT_PUBLIC_JEE_ADVANCED_BASE_URL,
  neet: process.env.NEXT_PUBLIC_NEET_BASE_URL,
  mpscgs: process.env.NEXT_PUBLIC_MPSC_GS_BASE_URL,
  mhtcetpcm: process.env.NEXT_PUBLIC_MHT_CET_PCM_BASE_URL || "https://mhtcetpcm.entrancemocktest.in",
  mhtcetpcb: process.env.NEXT_PUBLIC_MHT_CET_PCB_BASE_URL || "https://mhtcetpcb.entrancemocktest.in",
  policebharti: process.env.NEXT_PUBLIC_POLICE_BHARTI_BASE_URL || "https://policebharti.entrancemocktest.in",
};

// Previous-year (exam / year) labels are hidden in every app for now (Play Misleading Claims review, Nov 2026).
// Same switch as v1: set to false to show them again.
const HIDE_PYO = true;

interface Props {
  kind: string;
  id: string;
  thememode: string;
  appName: string;
  solution: string;
  primary: string;
  withBg: boolean;
}

type Loaded = { ok: true; d: QuestionApiResponse } | { ok: false; s: number };

// Tell the app (WebView or web iframe) that the real content is on screen, so it can drop its own skeleton.
function signal(type: "qr-ready" | "qr-error") {
  try {
    (window as any).ReactNativeWebView?.postMessage(JSON.stringify({ type }));
  } catch {}
  try {
    if (window.parent && window.parent !== window) window.parent.postMessage({ type }, "*");
  } catch {}
}

export default function RenderClient({ kind, id, thememode, appName, solution, primary, withBg }: Props) {
  const isDark = thememode === "dark";
  const review = solution.toLowerCase() === "yes";
  const T = useMemo(() => makeTheme(primary, isDark), [primary, isDark]);

  const [data, setData] = useState<QuestionData | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [errText, setErrText] = useState("");

  useEffect(() => {
    let cancelled = false;
    // The page's inline script already started this request before the JS bundle arrived.
    const early: Promise<Loaded> | undefined = (window as any).__qr2;
    (window as any).__qr2 = undefined;
    const p: Promise<Loaded> =
      early ??
      fetch(`/api/render/${kind}/${id}/${appName}?solution=${review ? "yes" : "no"}`)
        .then(async (r) => (r.ok ? { ok: true as const, d: (await r.json()) as QuestionApiResponse } : { ok: false as const, s: r.status }))
        .catch(() => ({ ok: false as const, s: 0 }));
    p.then((res) => {
      if (cancelled) return;
      if (res.ok && res.d?.data) {
        setData(res.d.data);
        setState("ready");
      } else {
        setErrText(!res.ok && res.s === 404 ? "Question not found" : "Failed to load question");
        setState("error");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [kind, id, appName, review]);

  // Two animation frames after the content is in the DOM = it has been painted.
  useEffect(() => {
    if (state === "loading") return;
    const r = requestAnimationFrame(() => requestAnimationFrame(() => signal(state === "ready" ? "qr-ready" : "qr-error")));
    return () => cancelAnimationFrame(r);
  }, [state]);

  const parsed = useMemo(() => (data?.solution ? parseSolution(data.solution) : null), [data]);

  const wrapStyle: React.CSSProperties = {
    minHeight: "100vh",
    boxSizing: "border-box",
    padding: "12px 12px 8px",
    background: withBg ? T.bg : "transparent",
    color: T.text,
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans Devanagari', 'Noto Sans', sans-serif",
  };

  let content: React.ReactNode;
  if (state === "loading") {
    content = <Skeleton T={T} review={review} />;
  } else if (state === "error" || !data) {
    content = (
      <div style={{ background: T.badt, border: `1.5px solid ${T.bad}`, borderRadius: 14, padding: 14, color: T.bad, fontWeight: 600 }}>
        {errText || "Failed to load question"}
      </div>
    );
  } else {
    const baseUrl = Urls[appName];
    const resourceUrl = baseUrl ? `${baseUrl}/resources-data/${appName}/${data.resources_directory}` : "";
    const hasOptions =
      Object.keys(data.options || {}).length > 0 &&
      Object.values(data.options).some((v) => v !== null && v !== undefined && String(v).trim() !== "");
    content = (
      <ImageSizeContext.Provider value={kind === "pyq" ? WIDE_IMAGE_SIZE : DEFAULT_IMAGE_SIZE}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {data.paragraph?.content ? <PassageBlock T={T} exp={data.paragraph.content} resourceUrl={resourceUrl} /> : null}
          <QuestionBlock
            T={T}
            exp={(data.question ?? "").replaceAll("{{INTEGER_ANSWER}}", ".......")}
            resourceUrl={resourceUrl}
            pyo={!HIDE_PYO && review ? data.pyo : null}
          />
          {hasOptions ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Object.keys(data.options).map((k) => (
                <OptionBlock key={k} T={T} label={k} exp={String(data.options[k] ?? "")} resourceUrl={resourceUrl} />
              ))}
            </div>
          ) : null}
          {review && data.answer_note ? <NoteBlock T={T} note={data.answer_note} /> : null}
          {review ? (
            parsed ? <SolutionBlocks T={T} parsed={parsed} raw={data.solution as string} resourceUrl={resourceUrl} /> : <ComingSoon T={T} />
          ) : null}
        </div>
      </ImageSizeContext.Provider>
    );
  }

  return (
    <ConfigProvider theme={{ algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm }}>
      <div style={wrapStyle}>{content}</div>
    </ConfigProvider>
  );
}
