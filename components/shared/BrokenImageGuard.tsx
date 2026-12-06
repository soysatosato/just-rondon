"use client";

import { useEffect } from "react";

/**
 * 読み込めなかった画像を隠す。サイト全体に1つだけ置く(app/layout.tsx)。
 *
 * 画像の置き場(Supabase Storage)が転送量の上限で 402 を返すと、ミュージカル
 * 42作品・ブランド・美術館の作品など100ページ以上で画像が欠ける。ブラウザは
 * 欠けた画像に「壊れた画像」の印と代替文字を出し、写真の上に重ねた題名や
 * 札と重なって読めなくなる(2026-12 の UX 監査、/musicals で56枚)。
 * 写真の入れ物には暗い地の色を敷いてあるので、画像だけ消せば題名は読める。
 *
 * 画像ごとに onError を付けて回る代わりに、window の捕捉段階で error を
 * 受ける(画像の error は泡立たないが、捕捉段階なら window に届く)。
 * React が起きる前に失敗した画像は、起動時に一度だけ探して同じように隠す。
 * 場所を取ったまま見えなくする(visibility)ので、レイアウトは動かない。
 */
export default function BrokenImageGuard() {
  useEffect(() => {
    const hide = (img: HTMLImageElement) => {
      img.style.visibility = "hidden";
    };

    const onError = (event: Event) => {
      if (event.target instanceof HTMLImageElement) hide(event.target);
    };
    window.addEventListener("error", onError, true);

    // 起動前に失敗していた画像。SVG は大きさを持たないことがあり、
    // naturalWidth が 0 でも描けているので対象にしない。
    document.querySelectorAll("img").forEach((img) => {
      const src = img.currentSrc || img.src;
      if (!src || /\.svg(\?|$)/i.test(src)) return;
      if (img.complete && img.naturalWidth === 0) hide(img);
    });

    return () => window.removeEventListener("error", onError, true);
  }, []);

  return null;
}
