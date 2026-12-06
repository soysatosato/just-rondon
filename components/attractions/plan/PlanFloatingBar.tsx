"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarRange } from "lucide-react";

import { cn } from "@/lib/utils";

import { usePlanCount } from "./plan-store";
import { usePlanSyncStatus } from "./plan-sync";

/**
 * 画面下に貼りつく「プランを見る」。プランが空のときは何も出さない。
 *
 * 以前は観光スポット一覧の中だけに置いていた。スポット詳細ページから
 * 足した人には追加した先への入口が出ず、記事を読み進むうちに
 * プランを作っていること自体を忘れる。組みかけの旅程はサイトの
 * どこにいても持ち歩けるべきものなので、ルートレイアウトに移した。
 *
 * 件数を出しているのは、いま何ヶ所選んだかが「1日に詰め込みすぎたか」の
 * 最初の手がかりになるため。
 *
 * アカウントのプランと食い違っているときは印を付ける。どちらを残すかは
 * /plan でしか選べず、選ぶまでは直した分がアカウントへ送られない。
 * 詳細ページで足すだけの読者は /plan を開かないので、ここで知らせる。
 *
 * ページの中の「旅行プランに追加」(data-plan-inline の付いた所)が画面に
 * 入っている間は引っ込める。そこには押した直後から「プランを見る」が出る
 * うえ、スポットで足した直後にこのバーが現れて、そのボタンと「プランを
 * 見る」の上に重なっていた(2026-12 の UX 監査)。
 */

/** ここでは出さないページ。プラン画面自身。 */
const HIDDEN_PREFIXES = ["/plan"];

export default function PlanFloatingBar() {
  const count = usePlanCount();
  const needsChoice = usePlanSyncStatus().kind === "conflict";
  const pathname = usePathname();
  const hasPlan = count > 0;
  const inlineVisible = useInlinePlanControlVisible(pathname, hasPlan);

  if (!hasPlan) return null;
  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return null;

  return (
    <>
      {/*
        バーの高さぶんの余白をページの最後に足す。バーは画面の下に
        固定されているので、これが無いとページを最後まで送っても
        フッターの最後の行がバーの下に隠れたままになる。
      */}
      <div aria-hidden className="h-20 print:hidden" />
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 print:hidden">
        <Link
          href="/plan"
          // invisible はフォーカスの順番からも外す。
          aria-hidden={inlineVisible || undefined}
          className={cn(
            "pointer-events-auto inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 motion-reduce:transition-none",
            inlineVisible && "invisible translate-y-4 opacity-0",
          )}
        >
          <CalendarRange className="h-4 w-4" aria-hidden />
          旅行プランを見る
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs tabular-nums">
            {count}
          </span>
          {needsChoice && (
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-amber-950">
              要確認
            </span>
          )}
        </Link>
      </div>
    </>
  );
}

/**
 * ページの中の「プランに追加」が画面に入っているか。プランが空の間は
 * 見張らない(バー自体が出ない)。空から1件になったときに見張り直すのは、
 * 足した直後のその位置で重なっていたため。
 */
function useInlinePlanControlVisible(pathname: string, active: boolean): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(false);
    if (!active) return;
    const targets = document.querySelectorAll("[data-plan-inline]");
    if (targets.length === 0) return;

    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      setVisible(onScreen.size > 0);
    });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [pathname, active]);

  return visible;
}
