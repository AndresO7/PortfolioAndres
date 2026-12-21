import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { content, identity, projectIds, type ArtifactKind, type Locale } from "../content";
import { projectOf } from "../seo";

export const cardSize = { width: 1200, height: 630 };

const file = (path: string) => readFile(join(process.cwd(), path));

/** The share card for a case file: viewfinder, figure and the project's name. Rendered once, at build time. */
export async function caseCard(locale: Locale, id: ArtifactKind) {
  const t = content[locale];
  const p = projectOf(locale, id);
  const [display, mono, figure] = await Promise.all([
    file("app/lib/og/archivo-condensed-900.woff"),
    file("public/fonts/jetbrains-mono-700.woff"),
    file(`public/figures/${id}.png`),
  ]);
  // about half an em per letter: a long name shrinks to stay inside the frame
  const size = Math.min(250, Math.round(1060 / (p.name.length * 0.507)));
  const crop = { position: "absolute", width: 22, height: 22, borderColor: "#efebe3", borderStyle: "solid", borderWidth: 0 } as const;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0a0a0a", color: "#efebe3", fontFamily: "Mono", fontSize: 22, letterSpacing: 1 }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- rendered to a bitmap, not to a page */}
        <img src={`data:image/png;base64,${figure.toString("base64")}`} width={640} height={480} style={{ position: "absolute", right: 24, top: 74 }} />
        <div style={{ ...crop, top: 22, left: 22, borderTopWidth: 3, borderLeftWidth: 3 }} />
        <div style={{ ...crop, top: 22, right: 22, borderTopWidth: 3, borderRightWidth: 3 }} />
        <div style={{ ...crop, bottom: 22, left: 22, borderBottomWidth: 3, borderLeftWidth: 3 }} />
        <div style={{ ...crop, bottom: 22, right: 22, borderBottomWidth: 3, borderRightWidth: 3 }} />
        <div style={{ position: "absolute", top: 44, left: 64, right: 64, display: "flex", justifyContent: "space-between" }}>
          <span>{identity.name.toUpperCase()}</span>
          <span style={{ color: "#39ff14" }}>
            {`${t.caseFile.kicker.toUpperCase()} ${projectIds.indexOf(id) + 1}/${projectIds.length}`}
          </span>
        </div>
        <div style={{ position: "absolute", left: 60, bottom: 58, display: "flex", flexDirection: "column", width: 1080 }}>
          <span style={{ fontFamily: "Archivo", fontSize: size, lineHeight: 0.84, letterSpacing: 0 }}>{p.name.toUpperCase()}</span>
          <span style={{ fontFamily: "Archivo", fontSize: 44, lineHeight: 1, letterSpacing: 0, color: "#39ff14", marginTop: 18 }}>
            {p.tagline.toUpperCase()}
          </span>
        </div>
      </div>
    ),
    {
      ...cardSize,
      fonts: [
        { name: "Archivo", data: display, weight: 900 },
        { name: "Mono", data: mono, weight: 700 },
      ],
    },
  );
}
