"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, type ComponentProps } from "react";
import { gsap } from "../lib/gsap";
import { prefersReducedMotion, reel } from "../lib/reel";
import { sound } from "../lib/sound";

type CutOptions = {
  /** set enormous on the wipe: a language code, a project's name */
  big: string;
  small: string;
  /** what happens while the page is covered */
  act: () => void;
  /** the act loads another page: stay covered until it has arrived */
  navigates?: boolean;
};

let run: ((o: CutOptions) => void) | null = null;

/** Do something behind an acid wipe. Without the overlay, or with reduced motion, it just happens. */
export const cut = (o: CutOptions) => (run ? run(o) : o.act());

/** The hard cut between two languages or two pages. Lives in the root layout, so it survives navigation. */
export function Cut() {
  const root = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLSpanElement>(null);
  const small = useRef<HTMLSpanElement>(null);
  const covered = useRef(false);
  const busy = useRef(false);
  const pathname = usePathname();

  const reveal = useCallback(() => {
    covered.current = false;
    gsap
      .timeline({ onComplete: () => (busy.current = false) })
      .to(root.current, { clipPath: "inset(100% 0% 0% 0%)", duration: 0.6, ease: "expo.out", delay: 0.2 })
      .set(root.current, { display: "none" });
  }, []);

  useEffect(() => {
    let failsafe = 0;
    run = ({ big: b, small: s, act, navigates }) => {
      const el = root.current;
      if (busy.current) return;
      if (!el || !big.current || !small.current || prefersReducedMotion()) return act();
      busy.current = true;
      sound.whoosh(1.1);
      big.current.textContent = b;
      big.current.style.fontSize = `min(62vh, ${170 / b.length}vw)`;
      small.current.textContent = s;
      gsap
        .timeline()
        .set(el, { display: "flex", clipPath: "inset(0% 0% 100% 0%)" })
        .to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.38, ease: "expo.in" })
        .add(() => {
          covered.current = !!navigates;
          act();
          if (!navigates) reveal();
          else failsafe = window.setTimeout(() => covered.current && reveal(), 6000);
        });
    };
    // a page restored from the back/forward cache would come back still covered
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      gsap.set(root.current, { display: "none" });
      covered.current = busy.current = false;
    };
    window.addEventListener("pageshow", onShow);
    return () => {
      run = null;
      window.clearTimeout(failsafe);
      window.removeEventListener("pageshow", onShow);
    };
  }, [reveal]);

  useEffect(() => {
    if (covered.current) reveal();
  }, [pathname, reveal]);

  return (
    <div
      ref={root}
      className="pointer-events-none fixed inset-0 z-[115] hidden flex-col items-center justify-center bg-acid text-ink"
      aria-hidden
    >
      <span ref={big} className="display whitespace-nowrap" style={{ lineHeight: 0.8 }} />
      <span ref={small} className="mono mt-6 font-bold" />
    </div>
  );
}

/** A normal link (crawlable, middle-clickable) whose plain click cuts to the next page. */
export function CutLink({ big, small, href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string; big: string; small: string }) {
  const router = useRouter();
  return (
    <Link
      // prefetching the reel would also fetch its statue, on pages that never show it
      prefetch={/^\/(es)?(#|$)/.test(href) ? false : undefined}
      {...rest}
      href={href}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        cut({
          big,
          small,
          navigates: true,
          act: () => {
            reel.cameBack = false;
            router.push(href);
          },
        });
      }}
    />
  );
}
