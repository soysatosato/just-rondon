import { cn } from "@/lib/utils";
import LightString from "@/components/christmas/LightString";
import christmasStyles from "@/components/christmas/christmas.module.css";
import styles from "./features.module.css";

export type FeatureTheme = "christmas" | "new-year";

/**
 * 季節の特集の見出しの帯。特集ごとに色と飾りだけを変える。
 *
 *   christmas  冬の夜空に雪と電球のガーランド(以前の ChristmasHero のまま)
 *   new-year   夜明け前の空に初日の出の朱と金、青海波
 *
 * 写真は使わない。最初の画面に大きな写真を置くと、低速の回線では
 * それが読み込まれるまで見出しが出ない(トップは監査で18秒かかった)。
 * 背景はCSSの重ね塗り、飾りはSVGなので、文字と一緒にすぐ描ける。
 *
 * 背景はライトでもダークでも同じ色にする。白い文字の読みやすさは
 * どちらでも変わらない。
 */
export default function FeatureHero({
  theme,
  eyebrow,
  title,
  lead,
  children,
  compact = false,
}: {
  theme: FeatureTheme;
  /** 英語の小見出し。「CHRISTMAS IN LONDON 2026」。 */
  eyebrow: string;
  title: string;
  lead: React.ReactNode;
  /** 状態の札など、リード文の下に置くもの。 */
  children?: React.ReactNode;
  /** 子ページ用の低い帯。 */
  compact?: boolean;
}) {
  const christmas = theme === "christmas";
  return (
    <header
      className={cn(
        christmas ? christmasStyles.night : styles.dawn,
        "relative isolate overflow-hidden rounded-3xl text-white shadow-lg ring-1 ring-black/5",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          christmas ? christmasStyles.snow : styles.seigaiha,
          "pointer-events-none absolute inset-0 -z-10",
          christmas ? "opacity-70" : "opacity-100",
        )}
      />
      {christmas ? (
        <LightString className="pointer-events-none absolute inset-x-0 top-0 w-full" />
      ) : (
        <Sunrise />
      )}

      <div
        className={cn(
          "relative px-5 sm:px-8",
          compact ? "pb-6 pt-14 sm:pt-16" : "pb-7 pt-16 sm:pb-9 sm:pt-20",
        )}
      >
        <p className="text-xs font-semibold tracking-[0.2em] text-amber-300">{eyebrow}</p>
        <h1
          className={cn(
            "mt-2 font-bold leading-tight",
            compact ? "text-2xl sm:text-4xl" : "text-3xl sm:text-5xl",
          )}
        >
          {title}
        </h1>
        <div className="mt-3 max-w-2xl text-base leading-relaxed text-white/85">{lead}</div>
        {children}
      </div>
    </header>
  );
}

/**
 * 初日の出。右上に、金の縁を引いた朱の円を半分だけ出す。文字と重ならないよう
 * スマホでは小さくする。
 */
function Sunrise() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 sm:-right-8 sm:-top-10 sm:h-56 sm:w-56"
    >
      <circle cx="100" cy="100" r="74" fill="#dc2626" opacity="0.9" />
      <circle cx="100" cy="100" r="84" fill="none" stroke="#fbbf24" strokeWidth="3" opacity="0.75" />
      <circle cx="100" cy="100" r="96" fill="none" stroke="#fbbf24" strokeWidth="1.5" opacity="0.35" />
    </svg>
  );
}
