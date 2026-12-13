import RenderClient from "@/app/v2/render-client";
import { cleanPrimary } from "@/app/v2/theme";

// The question renderer the apps load. The page it replaced is kept at ../../../v2/render/... so the
// two can be swapped back.
// Server component: it knows kind / id / theme / primary at the first byte, so the loading skeleton is in the
// very first HTML, and it starts the data request in an inline script before any JavaScript bundle has loaded.

const KINDS = ["test", "dpp", "pyq"];
const APPS = ["jeemains", "jeeadvanced", "neet", "mpscgs", "mhtcetpcm", "mhtcetpcb", "policebharti"];
const ID_RE = /^[a-zA-Z0-9_-]+$/;

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string; id: string; thememode: string; appName: string; solution: string }>;
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  const { kind, id, thememode, appName, solution } = await params;
  const sp = await searchParams;
  const primary = cleanPrimary(sp.primary, appName);
  const withBg = sp.bg === "1"; // preview in a normal browser tab; the apps leave the page transparent

  const valid = KINDS.includes(kind) && ID_RE.test(id) && APPS.includes(appName);
  const early = valid
    ? `window.__qr2=fetch("/api/render/${kind}/${id}/${appName}?solution=${solution.toLowerCase() === "yes" ? "yes" : "no"}").then(function(r){return r.ok?r.json().then(function(d){return{ok:true,d:d}}):{ok:false,s:r.status}}).catch(function(){return{ok:false,s:0}});`
    : "";

  return (
    <>
      {early ? <script dangerouslySetInnerHTML={{ __html: early }} /> : null}
      <RenderClient
        kind={kind}
        id={id}
        thememode={thememode}
        appName={appName}
        solution={solution}
        primary={primary}
        withBg={withBg}
      />
    </>
  );
}
