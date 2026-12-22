"use client";

import { useState } from "react";
import { sources } from "../content";

export function SourcesList() {
  const [all, setAll] = useState(false);
  const shown = all ? sources : sources.slice(0, 6);
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="ui-eyebrow m-0">Sources ({sources.length})</p>
        <button
          type="button"
          aria-expanded={all}
          aria-controls="sources-list"
          onClick={() => setAll((v) => !v)}
          className="ui-btn ui-btn-sm ui-btn-secondary min-h-10"
        >
          {all ? "Show fewer" : "Show all"}
        </button>
      </div>
      <ul id="sources-list" className="m-0 list-none p-0">
        {shown.map((s) => (
          <li key={s} className="border-b border-grey-200 py-3 text-[14px] leading-normal text-grey-700">
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
