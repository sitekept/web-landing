"use client";

import { useScrollProgress } from "./use-scroll-progress";

/**
 * Lecture en direct de la progression, pour régler la future scène.
 * S'affiche avec `NEXT_PUBLIC_SCENE=debug`, jamais autrement.
 */
export default function ScrollDebug() {
  const { global, sections, active } = useScrollProgress();

  return (
    <dl
      data-scene-debug
      className="fixed bottom-4 left-4 z-50 max-h-[60vh] overflow-auto rounded-2xl bg-white p-4 text-xs tabular-nums text-ink"
    >
      <div className="flex justify-between gap-6 font-bold">
        <dt>global</dt>
        <dd data-scene-global>{global.toFixed(3)}</dd>
      </div>
      {Object.values(sections).map((section) => (
        <div
          key={section.id}
          data-scene-section={section.id}
          className={`flex justify-between gap-6 ${section.id === active ? "font-bold text-electric" : ""}`}
        >
          <dt>{section.id}</dt>
          <dd>{section.progress.toFixed(3)}</dd>
        </div>
      ))}
    </dl>
  );
}
