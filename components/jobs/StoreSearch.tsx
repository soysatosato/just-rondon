"use client";

import { useEffect, useRef, useState } from "react";
import type { StoreSearchResult } from "@/utils/actions/jobs";
import { useStoreSearch } from "./useStoreSearch";

/** 店舗欄の文言。英語版のアンケートは SURVEY_COPY.en.storeSearch を渡す。 */
export type StoreSearchCopy = {
  placeholder: string;
  selected: string;
  notListed: string;
  /** 候補が0件だったときの一言。後ろに notListed のボタンが続く。 */
  notFound: string;
  manualName: string;
  manualAddress: string;
  manualNote: string;
  backToList: string;
};

const DEFAULT_COPY: StoreSearchCopy = {
  placeholder: "店舗名を検索",
  selected: "選択中: ",
  notListed: "リストにない場合はこちら",
  notFound: "リストに見つかりません。",
  manualName: "店舗名（必須）",
  manualAddress: "住所（任意）",
  manualNote:
    "リスト未登録の店舗として送信されます。確認され次第マスタに反映されるため、それまでダッシュボードには表示されない場合があります。",
  backToList: "リストから検索する",
};

export type SelectedStore =
  | { mode: "matched"; store: StoreSearchResult }
  | { mode: "manual"; name: string; address: string };

type Props = {
  onSelect: (selection: SelectedStore | null) => void;
  /** 店舗ページやダッシュボードで店舗を選んでから来たとき、その店舗。 */
  initialStore?: StoreSearchResult;
  /** ダッシュボードで打ちかけた店名。検索欄に入れた状態で始める。 */
  initialQuery?: string;
  copy?: StoreSearchCopy;
};

export default function StoreSearch({
  onSelect,
  initialStore,
  initialQuery,
  copy = DEFAULT_COPY,
}: Props) {
  const [query, setQuery] = useState(
    initialStore?.name ?? initialQuery ?? "",
  );
  const [open, setOpen] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualAddress, setManualAddress] = useState("");
  const [selectedLabel, setSelectedLabel] = useState<string | null>(
    initialStore ? `${initialStore.name} / ${initialStore.address}` : null,
  );
  const containerRef = useRef<HTMLDivElement | null>(null);

  // 選んだあとは検索しない。選んだ店名で検索し直して候補が開き直すのを防ぐ。
  const { results, searchedFor } = useStoreSearch(
    query,
    !manualMode && selectedLabel === null,
  );
  /*
    候補が0件のとき。以前は何も出ず、「次へ」が灰色のまま止まって見えた
    (2026-12 の UX 監査)。手入力へ進む道を、入力欄のすぐ下で言う。
  */
  const noMatch =
    selectedLabel === null &&
    searchedFor !== null &&
    searchedFor === query.trim() &&
    results.length === 0;

  useEffect(() => {
    if (results.length > 0 && selectedLabel === null) setOpen(true);
  }, [results, selectedLabel]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function pickStore(store: StoreSearchResult) {
    setSelectedLabel(`${store.name} / ${store.address}`);
    setQuery(store.name);
    setOpen(false);
    onSelect({ mode: "matched", store });
  }

  function toggleManual() {
    const next = !manualMode;
    setManualMode(next);
    setOpen(false);
    setSelectedLabel(null);
    if (next) {
      // 候補に出なかった店名を、打ち直さずに手入力欄へ持ち越す。
      const name = manualName || query.trim();
      setManualName(name);
      onSelect(
        name.trim().length >= 2
          ? { mode: "manual", name, address: manualAddress }
          : null,
      );
    } else {
      onSelect(null);
      setQuery("");
    }
  }

  function updateManualName(v: string) {
    setManualName(v);
    onSelect(
      v.trim().length >= 2
        ? { mode: "manual", name: v, address: manualAddress }
        : null,
    );
  }

  function updateManualAddress(v: string) {
    setManualAddress(v);
    onSelect(
      manualName.trim().length >= 2
        ? { mode: "manual", name: manualName, address: v }
        : null,
    );
  }

  if (manualMode) {
    return (
      <div className="space-y-2">
        <input
          type="text"
          placeholder={copy.manualName}
          value={manualName}
          autoComplete="off"
          onChange={(e) => updateManualName(e.target.value)}
          className="w-full rounded-md border px-3 py-2 bg-background"
        />
        <input
          type="text"
          placeholder={copy.manualAddress}
          value={manualAddress}
          autoComplete="off"
          onChange={(e) => updateManualAddress(e.target.value)}
          className="w-full rounded-md border px-3 py-2 bg-background"
        />
        <p className="text-xs text-muted-foreground">
          {copy.manualNote}
        </p>
        <button
          type="button"
          onClick={toggleManual}
          className="text-xs text-muted-foreground underline"
        >
          {copy.backToList}
        </button>
      </div>
    );
  }

  return (
    <div className="relative space-y-1" ref={containerRef}>
      <input
        type="text"
        placeholder={copy.placeholder}
        value={query}
        autoComplete="off"
        onChange={(e) => {
          setQuery(e.target.value);
          setSelectedLabel(null);
          onSelect(null);
        }}
        onFocus={() => results.length > 0 && setOpen(true)}
        className="w-full rounded-md border px-3 py-2 bg-background"
      />

      {open && results.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full rounded-md border bg-popover shadow-lg max-h-64 overflow-auto">
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => pickStore(r)}
                className="w-full text-left px-3 py-2 text-sm hover:bg-muted"
              >
                <div className="font-medium">{r.name}</div>
                <div className="text-xs text-muted-foreground">
                  {r.address}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selectedLabel && (
        <p className="text-xs text-muted-foreground">{copy.selected}
          {selectedLabel}</p>
      )}

      {noMatch ? (
        <p role="status" className="text-sm text-foreground">
          {copy.notFound}{" "}
          <button
            type="button"
            onClick={toggleManual}
            className="font-medium text-link underline underline-offset-2"
          >
            {copy.notListed}
          </button>
        </p>
      ) : (
        <button
          type="button"
          onClick={toggleManual}
          className="text-xs text-muted-foreground underline"
        >
          {copy.notListed}
        </button>
      )}
    </div>
  );
}
