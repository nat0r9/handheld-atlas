"use client";

import { useState } from "react";

const batch = 12;

export function useCatalogWindow(filters: string[]) {
  const key = JSON.stringify(filters);
  const [window, setWindow] = useState({ key, end: batch });
  const limit = window.key === key ? window.end : batch;
  function showMore() {
    setWindow({ key, end: limit + batch });
  }
  return { limit, showMore };
}

type Entry = { slug: string } & ({ name: string } | { title: string });

export function CatalogMore({ remaining, section, showMore }: {
  remaining: Entry[];
  section: "guides" | "news" | "handhelds";
  showMore: () => void;
}) {
  if (!remaining.length) return null;
  return (
    <div className="atlas-more">
      <button type="button" className="atlas-button-secondary" onClick={showMore}>
        Show {Math.min(batch, remaining.length)} more ↓
      </button>
      <details>
        <summary>Browse remaining titles ({remaining.length})</summary>
        <ul>{remaining.map(item => (
          <li key={item.slug}>
            <a href={"/" + section + "/" + item.slug}>{"name" in item ? item.name : item.title}</a>
          </li>
        ))}</ul>
      </details>
    </div>
  );
}
