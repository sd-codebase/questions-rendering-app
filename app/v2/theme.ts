// v2 colours, all derived from the app's primary colour (passed as ?primary=RRGGBB).
// Same formulas as the frozen design artifact "Question and solution restyle".

export interface V2Theme {
  dark: boolean;
  bg: string;
  card: string;
  text: string;
  sub: string;
  line: string;
  acc: string;
  tint: string;
  tint2: string;
  deep: string;
  onacc: string;
  bad: string;
  badt: string;
  warn: string;
  warnt: string;
}

export const DEFAULT_PRIMARY = "1677ff";

// Each app's own primary colour (same values as the apps' config). Apps already in the stores send no ?primary,
// so the renderer falls back to the colour of the app named in the URL.
export const APP_PRIMARY: Record<string, string> = {
  jeemains: "1976d2",
  neet: "388e3c",
  jeeadvanced: "7b1fa2",
  mpscgs: "e65100",
  mhtcetpcm: "00838f",
  mhtcetpcb: "ad1457",
  policebharti: "7a5c2e",
};

export function cleanPrimary(raw: string | string[] | undefined | null, appName?: string): string {
  const v = (Array.isArray(raw) ? raw[0] : raw) ?? "";
  const hex = v.replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(hex)) return hex.toLowerCase();
  return (appName && APP_PRIMARY[appName]) || DEFAULT_PRIMARY;
}

// Solid fills are drawn as a background IMAGE, not a background colour. The apps in the stores inject
// `* { background-color: transparent !important }` into this page, which would erase every filled block;
// it does not touch background images, so the blocks keep their fills in old and new apps alike.
export const fill = (c: string): { backgroundImage: string } => ({ backgroundImage: `linear-gradient(${c}, ${c})` });

const toRgb = (h: string) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, "0");

// mix(a, b, t): t = share of b
export function mix(a: string, b: string, t: number): string {
  const A = toRgb(a.replace("#", ""));
  const B = toRgb(b.replace("#", ""));
  return "#" + A.map((x, i) => hex2(x * (1 - t) + B[i] * t)).join("");
}

export function makeTheme(primary: string, dark: boolean): V2Theme {
  const p = primary.replace("#", "");
  if (!dark) {
    return {
      dark: false,
      bg: "#FFFFFF",
      card: "#FFFFFF",
      text: "#1B2430",
      sub: "#5B6676",
      line: mix(p, "#FFFFFF", 0.82),
      acc: "#" + p,
      tint: mix(p, "#FFFFFF", 0.9),
      tint2: mix(p, "#FFFFFF", 0.8),
      deep: mix(p, "#000000", 0.25),
      onacc: "#FFFFFF",
      bad: "#C62828",
      badt: "#FDECEA",
      warn: "#8A5A00",
      warnt: "#FFF4DB",
    };
  }
  return {
    dark: true,
    bg: "#121212",
    card: "#121212",
    text: "#ECEDEF",
    sub: "#A5ACB8",
    line: mix(p, "#1A1A1C", 0.7),
    acc: mix(p, "#FFFFFF", 0.35),
    tint: mix(p, "#1A1A1C", 0.78),
    tint2: mix(p, "#1A1A1C", 0.66),
    deep: mix(p, "#FFFFFF", 0.55),
    onacc: "#10151C",
    bad: "#FF8A80",
    badt: "#3A1D1C",
    warn: "#FFD180",
    warnt: "#3A2E12",
  };
}
