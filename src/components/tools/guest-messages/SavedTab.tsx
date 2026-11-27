"use client";

import { useState } from "react";
import { channels, searchSaved, tones, type Content, type SavedMessage } from "@/lib/tools/guest-messages";

/** "My saved messages": the host's own versions, on this device only. */
export function SavedTab({ content, saved, onUse, onUpdate, onDelete, onDuplicate }: { content: Content; saved: SavedMessage[]; onUse: (m: SavedMessage) => void; onUpdate: (m: SavedMessage) => void; onDelete: (id: string) => void; onDuplicate: (m: SavedMessage) => void }) {
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<SavedMessage | null>(null);
  const list = searchSaved(saved, q, content);
  if (!saved.length)
    return (
      <p className="m-0 text-[15px] text-ink-copy" data-saved-empty>
        No saved messages yet. Adjust a message, then choose <b>Save as my version</b>: it stays on this device, and its {"{placeholders}"} fill in for the next guest.
      </p>
    );
  return (
    <div className="grid gap-4" data-saved>
      <label className="grid max-w-[420px] gap-1.5 text-sm font-bold">
        Search my saved messages
        <input type="search" className="field min-h-12" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <ul className="m-0 grid list-none gap-3 p-0">
        {list.map((m) => {
          const s = content.situations.find((x) => x.id === m.situation);
          const isEditing = editing?.id === m.id;
          return (
            <li key={m.id} className="grid gap-2 rounded-[16px] border border-line bg-white p-4" data-saved-item={m.name}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <b className="text-[16px]">{m.name}</b>
                <span className="text-[13px] text-muted">
                  {s?.label ?? m.situation} · {channels.find((c) => c.id === m.channel)?.label ?? m.channel} · {tones.find((t) => t.id === m.tone)?.label ?? m.tone}
                </span>
              </div>
              {isEditing ? (
                <div className="grid gap-2">
                  <label className="grid gap-1.5 text-sm font-bold">
                    Name
                    <input className="field min-h-12" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                  </label>
                  <label className="grid gap-1.5 text-sm font-bold">
                    Message ({"{placeholders}"} fill in when you use it)
                    <textarea rows={6} className="field p-3 text-sm" value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                  </label>
                </div>
              ) : (
                <p className="m-0 rounded-[12px] bg-cream p-3 text-sm whitespace-pre-wrap">{m.text}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-coral min-h-11 px-4"
                      onClick={() => {
                        onUpdate({ ...editing, name: editing.name.trim() || m.name });
                        setEditing(null);
                      }}
                    >
                      Save changes
                    </button>
                    <button type="button" className="btn btn-outline min-h-11 px-4" onClick={() => setEditing(null)}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn btn-coral min-h-11 px-4" onClick={() => onUse(m)} data-use-saved>
                      Use
                    </button>
                    <button type="button" className="btn btn-outline min-h-11 px-4" onClick={() => setEditing(m)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-outline min-h-11 px-4" onClick={() => onDuplicate(m)}>
                      Duplicate
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline min-h-11 px-4"
                      onClick={() => {
                        if (window.confirm(`Delete “${m.name}” from this device?`)) onDelete(m.id);
                      }}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {!list.length && <p className="m-0 text-sm text-muted">No saved message matches “{q}”.</p>}
    </div>
  );
}
