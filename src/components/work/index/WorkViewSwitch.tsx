"use client";
// A client component: the /work view switch, on the right of the "Work (10)" line. Two text buttons in
// a group named "View", "Grid" then "Index", each with aria-pressed; the chosen one Obsidian with a 1px
// underline, the other Accessible Ash. It only works with JavaScript, so it carries .needs-js (hidden
// until the inline script sets html[data-js]); without JavaScript the page is simply the Grid.

import type { WorkView } from "@/lib/work-index";

const VIEWS: { id: WorkView; label: string }[] = [
  { id: "grid", label: "Grid" },
  { id: "index", label: "Index" },
];

export default function WorkViewSwitch({ view, onChange }: { view: WorkView; onChange: (view: WorkView) => void }) {
  return (
    <div role="group" aria-label="View" className="wi-switch needs-js">
      {VIEWS.map((v) => (
        <button key={v.id} type="button" className="wi-switch-btn" aria-pressed={view === v.id} onClick={() => view !== v.id && onChange(v.id)}>
          {v.label}
        </button>
      ))}
    </div>
  );
}
