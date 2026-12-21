import { content, identity, type Locale } from "../lib/content";
import { aboutPath, casePath, homePath, workPath } from "../lib/site";
import { CutLink } from "./Cut";

/** Every page of the site, one click from every page of the site. */
export function SiteLinks({ locale, className = "" }: { locale: Locale; className?: string }) {
  const t = content[locale];
  const link = "underline-offset-4 hover:underline";
  return (
    <nav aria-label={t.site.footer} className={className}>
      <ul className="copy flex flex-wrap gap-x-7 gap-y-2 font-semibold">
        <li>
          <CutLink href={homePath(locale)} big={identity.first} small={t.hud.reel} className={link}>
            {t.site.reel}
          </CutLink>
        </li>
        <li>
          <CutLink href={aboutPath(locale)} big={t.site.about} small={identity.name} className={link}>
            {t.site.about}
          </CutLink>
        </li>
        <li>
          <CutLink href={workPath(locale)} big={t.site.work} small={identity.name} className={link}>
            {t.site.work}
          </CutLink>
        </li>
        {t.work.projects.map((p) => (
          <li key={p.id}>
            <CutLink href={casePath(locale, p.id)} big={p.name} small={t.caseFile.kicker} className={link}>
              {p.name}
            </CutLink>
          </li>
        ))}
        <li>
          <a href={identity.github} target="_blank" rel="me noopener" className={link}>
            GitHub ↗
          </a>
        </li>
      </ul>
    </nav>
  );
}

/** The end of every page but the reel: one way to write, and the way to everything else. */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = content[locale];
  const hs = t.handshake;
  return (
    <footer data-tone="light" data-flow="read" className="bg-acid pb-[104px] pt-[12vh] text-ink">
      <div className="shell">
        <a
          href={`mailto:${identity.email}?subject=${encodeURIComponent(hs.subject)}`}
          className="group flex items-end justify-between gap-6 bg-ink px-5 py-6 text-paper transition-colors hover:bg-volt md:px-8"
          data-cursor={hs.cursorCta}
        >
          <span>
            <span className="mono-lg block font-bold text-acid group-hover:text-paper">{t.site.contact}</span>
            <span className="display mt-3 block text-[clamp(34px,5.6vw,108px)] leading-[0.88]">{t.caseFile.write}</span>
          </span>
          <span className="display text-[clamp(34px,5.6vw,108px)] leading-[0.88] text-acid transition-transform duration-500 group-hover:translate-x-2 group-hover:text-paper" aria-hidden>
            →
          </span>
        </a>
        <SiteLinks locale={locale} className="mt-10 border-t-2 border-ink pt-6" />
        <p className="copy mt-6">
          © {new Date().getFullYear()} {identity.name} · {t.profile.role} · {t.profile.base}
        </p>
      </div>
    </footer>
  );
}
