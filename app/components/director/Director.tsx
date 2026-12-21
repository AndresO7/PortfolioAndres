"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { CUT_PARAM, decodeCut, encodeCut, type Cut } from "../../lib/brief";
import { closeDirector, openDirector, useDirectorOpen } from "../../lib/director";
import { useT } from "../../lib/i18n";
import { pause } from "../../lib/player";
import { when } from "../../lib/reel";

const Booth = dynamic(() => import("./Booth"), { ssr: false });

/** The cut on screen, with its job title, for as long as this document lives. */
let last: Cut | null = null;

/**
 * Which cut this tab has already played, so Back from a case file returns to its
 * shot list instead of the film. Only the skill ids, which the address shows
 * anyway: the job post is never stored.
 */
const PLAYED = "reel-cut";
const played = {
  is(value: string) {
    try {
      return sessionStorage.getItem(PLAYED) === value;
    } catch {
      return false;
    }
  },
  set(value: string) {
    try {
      sessionStorage.setItem(PLAYED, value);
    } catch {
      // storage blocked: the film plays again, nothing else is lost
    }
  },
};

const cutInUrl = () => decodeCut(new URLSearchParams(window.location.search).get(CUT_PARAM));

/** Keeps the address in step with the cut on screen, so the address bar is always the link to share. */
function writeUrl(value: string | null) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(CUT_PARAM, value);
  else url.searchParams.delete(CUT_PARAM);
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);
}

/** The booth is an extra. If anything in it breaks, it closes and leaves the portfolio standing. */
class Safety extends Component<{ onError: () => void; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

/** Opens the editing booth on request, or by itself when the address carries a cut (`?cut=mcp.rust.aws`). */
export function Director() {
  const open = useDirectorOpen();
  const [initial, setInitial] = useState<{ cut: Cut; seen: boolean } | null>(null);

  useEffect(() => {
    const off = when("start", () => {
      const skills = cutInUrl();
      if (!skills.length) return;
      const code = encodeCut(skills);
      if (!last || encodeCut(last.skills) !== code) last = { title: null, skills, off: [], spans: [] };
      setInitial({ cut: last, seen: played.is(code) });
      played.set(code);
      // whatever else the address said, it now names exactly the takes on screen
      writeUrl(code);
      openDirector();
    });
    return () => {
      off();
      closeDirector();
    };
  }, []);

  useEffect(() => {
    if (open) pause();
  }, [open]);

  const close = () => {
    setInitial(null);
    writeUrl(null);
    closeDirector();
  };

  if (!open) return null;
  return (
    <Safety onError={close}>
      <Booth
        initial={initial}
        onCut={(cut) => {
          last = cut;
          writeUrl(cut ? encodeCut(cut.skills) : null);
          if (cut) played.set(encodeCut(cut.skills));
        }}
        onClose={close}
      />
    </Safety>
  );
}

/** The way in, wherever it appears. */
export function DirectorButton({ className, children }: { className?: string; children?: ReactNode }) {
  const t = useT();
  return (
    <button
      type="button"
      className={className}
      data-cursor={t.director.cursorOpen}
      data-director
      // the hero tears its statue on press; this press is for the button
      onPointerDown={(e) => e.stopPropagation()}
      onClick={openDirector}
    >
      {children ?? t.director.open}
    </button>
  );
}
