"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";

import { MAX_SPOTS } from "@/lib/plan";
import { cn } from "@/lib/utils";
import { addToPlan, removeFromPlan, usePlanDay } from "./plan-store";
import { trackPlan } from "./track";

/**
 * 「旅行プランに追加」ボタン。一覧のカードと、スポット詳細ページに出る。
 *
 * 追加後にラベルを「追加済み」で止めず何日目かまで出すのは、
 * 行き先が最終日に決まるため。詳細ページから足した人には、その場で
 * どの日に入ったかが見えていないと、プラン画面を開いて初めて
 * 意図しない日に入っていたことに気づく。
 *
 * 押すと外れるトグルにしてある。「追加済み」を押して何も起きないより、
 * 取り消せるほうが迷わない。
 *
 * プランが上限(40ヶ所)のときは足せない。以前は押しても黙って何も
 * 起きなかったので、上限に達していることをボタンの中で数秒だけ言う。
 */
export default function AddToPlanButton({
  slug,
  name,
  variant = "card",
  className,
}: {
  slug: string;
  name: string;
  /**
   * card: 一覧のカード内。スマホでは1行の横長カードの右下に置くので
   * 「＋追加」「✓2日目」の短い形、sm 以上はカード幅いっぱいの長い形。
   * detail: スポット詳細ページの本文幅。
   */
  variant?: "card" | "detail";
  className?: string;
}) {
  const day = usePlanDay(slug);
  const added = day > 0;
  const [full, setFull] = useState(false);

  useEffect(() => {
    if (!full) return;
    const timer = window.setTimeout(() => setFull(false), 3000);
    return () => window.clearTimeout(timer);
  }, [full]);

  const source = variant === "detail" ? "detail" : "card";

  const handleClick = () => {
    if (added) {
      removeFromPlan(slug);
      trackPlan("remove", { source, spot: slug });
      return;
    }
    if (addToPlan(slug)) {
      trackPlan("add", { source, spot: slug });
    } else {
      setFull(true);
    }
  };

  const label = full
    ? `上限の${MAX_SPOTS}ヶ所です`
    : added
      ? `プラン${day}日目に追加済み`
      : "旅行プランに追加";

  return (
    <div
      // 画面下の「旅行プランを見る」(PlanFloatingBar)は、これが画面に
      // 入っている間は引っ込む。ここに「プランを見る」があるので。
      data-plan-inline={variant === "detail" ? "" : undefined}
      className={cn(
        variant === "detail" && "flex flex-wrap items-center gap-3",
        className,
      )}
    >
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={added}
        aria-label={added ? `${name}をプランから外す` : `${name}をプランに追加`}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-full border font-semibold transition",
          variant === "card"
            ? "px-3 py-1.5 text-xs sm:w-full"
            : "px-5 py-2.5 text-sm",
          added
            ? "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700"
            : "border-border bg-background text-foreground hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400",
        )}
      >
        {added ? (
          <Check className="h-4 w-4 shrink-0" aria-hidden />
        ) : (
          <Plus className="h-4 w-4 shrink-0" aria-hidden />
        )}
        {variant === "card" ? (
          <>
            <span className="sm:hidden">
              {full ? "上限" : added ? `${day}日目` : "追加"}
            </span>
            <span className="hidden truncate sm:inline">{label}</span>
          </>
        ) : (
          <span className="truncate">{label}</span>
        )}
      </button>

      {/* 上限に達したことは読み上げにも伝える。ボタンの名前は変わらないので。 */}
      <span className="sr-only" aria-live="polite">
        {full ? `プランが上限の${MAX_SPOTS}ヶ所に達しているので、追加できませんでした` : ""}
      </span>

      {variant === "detail" && (added || full) && (
        <Link
          href="/plan"
          className="text-sm font-medium text-indigo-600 underline underline-offset-4 hover:text-indigo-700 dark:text-indigo-400"
        >
          プランを見る
        </Link>
      )}
    </div>
  );
}
