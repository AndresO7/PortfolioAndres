import { preload } from "react-dom";
import type { Locale } from "../lib/content";
import { homeJsonLd } from "../lib/seo";
import { Hud } from "./Hud";
import { JsonLd } from "./JsonLd";
import { Loader } from "./Loader";
import { SmoothScroll } from "./SmoothScroll";
import { Director } from "./director/Director";
import { Context } from "./sections/Context";
import { Handshake } from "./sections/Handshake";
import { Harness } from "./sections/Harness";
import { Hero } from "./sections/Hero";
import { Lab } from "./sections/Lab";
import { Lineage } from "./sections/Lineage";
import { Manifesto } from "./sections/Manifesto";
import { Method } from "./sections/Method";
import { Profile } from "./sections/Profile";
import { Record } from "./sections/Record";
import { Work } from "./sections/Work";

/** The portfolio as a motion reel: eleven scenes, one continuous scroll. */
export function Reel({ locale }: { locale: Locale }) {
  // the slate waits for the statue: fetch it alongside the JavaScript, not after it
  preload("/statue.glb", { as: "fetch", crossOrigin: "anonymous" });
  return (
    <>
      <JsonLd data={homeJsonLd(locale)} />
      <SmoothScroll hold />
      <Loader />
      <Hud />
      <main id="content" tabIndex={-1} className="relative overflow-x-clip outline-none">
        <Hero />
        <Manifesto />
        <Record />
        <Profile />
        <Work />
        <Method />
        <Context />
        <Lab />
        <Lineage />
        <Harness />
        <Handshake />
      </main>
      <Director />
    </>
  );
}
