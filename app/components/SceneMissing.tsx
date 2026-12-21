import { content, identity, type Locale } from "../lib/content";
import { homePath } from "../lib/site";
import { CutLink } from "./Cut";
import { SiteLinks } from "./SiteFooter";

const BARS = ["#efebe3", "#39ff14", "#2e36ff", "#ff3b1f", "#8a877f", "#0a0a0a"];

/** The 404: the card an editor drops into a cut where a shot should be. */
export function SceneMissing({ locale }: { locale: Locale }) {
  const t = content[locale];
  const n = t.notFound;
  return (
    <main id="content" className="flex min-h-[100svh] flex-col bg-ink text-paper">
      <div className="flex h-[14svh]" aria-hidden>
        {BARS.map((c) => (
          <span key={c} className="flex-1" style={{ background: c }} />
        ))}
      </div>
      <div className="shell flex flex-1 flex-col justify-center py-8">
        <p className="mono font-bold text-acid">{n.code}</p>
        <h1 className="display mt-4 text-[clamp(84px,min(21vw,27svh),400px)] leading-[0.8]">
          {n.titleA}
          <br />
          <span className="hollow" style={{ ["--stroke-color" as string]: "#efebe3" }}>
            {n.titleB}
          </span>
        </h1>
        <p className="lede mt-6 max-w-[48ch]">{n.body}</p>
      </div>
      <div className="shell border-t-2 border-paper/25 py-6">
        <p className="copy mb-3 font-bold">
          <CutLink href={homePath(locale)} big={identity.first} small={t.hud.reel} className="text-acid underline-offset-4 hover:underline">
            ← {n.home}
          </CutLink>
        </p>
        <SiteLinks locale={locale} />
      </div>
    </main>
  );
}
