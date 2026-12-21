"use client";

import type { Content } from "../../lib/content";
import { sound, useSoundEnabled } from "../../lib/sound";

export function SoundToggle({ t }: { t: Content }) {
  const on = useSoundEnabled();
  return (
    <button
      type="button"
      onClick={() => sound.toggle()}
      aria-pressed={on}
      aria-label={t.sound.label}
      className="mono pointer-events-auto flex h-9 min-w-11 items-center justify-end gap-2 font-bold"
      data-cursor={on ? t.sound.on : t.sound.off}
    >
      <span className="eq flex h-[12px] items-end gap-[2px]" data-on={on ? "1" : "0"} aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className="block w-[2px] bg-current" style={{ animationDelay: `${i * -0.23}s` }} />
        ))}
      </span>
      <span className="hidden sm:inline">{on ? t.sound.on : t.sound.off}</span>
    </button>
  );
}
