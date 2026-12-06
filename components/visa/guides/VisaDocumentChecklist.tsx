"use client";

import { useEffect, useState } from "react";
import type { VisaDocumentChecklistData } from "./types";

/** 章ナビとページ冒頭のリンクから飛ぶ先。 */
export const VISA_DOCUMENTS_ID = "documents";

/**
 * 提出書類のチェックリスト。ビザ記事の章ナビの直後に置く。
 *
 * 書類は本文の2〜3章に分かれていて、まとまった一覧がなかった(2026-12 の
 * UX 監査)。ETA のページの「申請前チェックリスト」(EtaChecklist)と同じく
 * 押して印を付けられるようにし、印は記事ごとに localStorage に残す。書類は
 * 数週間かけて集めるので、日をまたいで開き直したときに続きから見られる。
 *
 * 各行から、詳しく書いた章へ飛べる。
 */
export default function VisaDocumentChecklist({
  slug,
  data,
  sectionLabels,
}: {
  slug: string;
  data: VisaDocumentChecklistData;
  /** 章の id → 章ナビの短い名前。行の飛び先の文言に使う。 */
  sectionLabels: Record<string, string>;
}) {
  const storageKey = `visa-documents-${slug}`;
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  // サーバー描画とずれるので、読み込むまでは件数を0として出す。
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setChecked(JSON.parse(saved));
    } catch {
      // プライベートモードや保存拒否。印が残らないだけで実害はない。
    }
    setLoaded(true);
  }, [storageKey]);

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // 同上。
      }
      return next;
    });
  };

  const all = data.groups.flatMap((g) => g.items);
  const done = loaded ? all.filter((i) => checked[i.id]).length : 0;

  return (
    <section
      id={VISA_DOCUMENTS_ID}
      aria-labelledby="visa-documents-heading"
      className="scroll-mt-24 card-panel p-4 sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="visa-documents-heading" className="heading-box">
          提出書類のチェックリスト
        </h2>
        <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
          {done} / {all.length}
        </span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        本文の章に分かれて書いてある書類を、ここにまとめました。揃えたものを押すと印が付き、この端末に残ります。
      </p>

      <div className="mt-4 space-y-4">
        {data.groups.map((group) => (
          <div key={group.title || "items"}>
            {group.title && (
              <p className="text-xs font-bold text-muted-foreground">{group.title}</p>
            )}
            <ul className={group.title ? "mt-1.5 space-y-1" : "space-y-1"}>
              {group.items.map((item) => {
                const on = loaded && (checked[item.id] ?? false);
                return (
                  <li key={item.id} className="flex items-start gap-1">
                    <button
                      type="button"
                      onClick={() => toggle(item.id)}
                      aria-pressed={on}
                      className="flex min-w-0 flex-1 items-start gap-3 rounded-md px-2 py-2 text-left transition hover:bg-muted"
                    >
                      <span
                        aria-hidden
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                          on
                            ? "border-emerald-500 bg-emerald-700 text-white"
                            : "border-neutral-300 dark:border-neutral-600"
                        }`}
                      >
                        {on && (
                          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
                            <path
                              d="M3.5 8.5l3 3 6-7"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-sm leading-snug ${
                            on ? "text-muted-foreground line-through" : "font-medium text-foreground"
                          }`}
                        >
                          {item.label}
                        </span>
                        {item.note && (
                          <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                            {item.note}
                          </span>
                        )}
                      </span>
                    </button>
                    <a
                      href={`#${item.section}`}
                      className="shrink-0 whitespace-nowrap px-1 py-2 text-xs text-link underline underline-offset-2 hover:opacity-80"
                    >
                      {sectionLabels[item.section] ?? "詳しく"}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {data.footnote && (
        <p className="mt-4 border-t border-border/60 pt-3 text-xs leading-relaxed text-muted-foreground">
          {data.footnote}
        </p>
      )}
    </section>
  );
}
