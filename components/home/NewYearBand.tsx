import Link from "next/link";

import { cn } from "@/lib/utils";
import { formatShortDay, seasonYear, weekdayOf } from "@/lib/christmas";
import { nengaFor } from "@/lib/new-year";
import styles from "@/components/features/features.module.css";

/**
 * トップの季節の帯の、お正月特集の版(12月27日〜1月7日。登録表 lib/features.js)。
 *
 * クリスマスの帯と同じく写真は使わず、特集の見出しと同じ夜明けの空にする。
 * 右の「これからの日付」は、今日より後のものを近い順に3つまで。
 */
export default function NewYearBand({ today }: { today: string }) {
  const season = seasonYear(today);
  const newYear = season + 1;
  const nenga = nengaFor(season);

  const dates = [
    ...(nenga ? [{ date: nenga.postBy, label: "日本で元日に届く年賀状の投函の目安" }] : []),
    { date: `${season}-12-31`, label: "年越し花火(24:00)" },
    { date: `${newYear}-01-01`, label: "元日のパレード" },
    { date: `${newYear}-01-07`, label: "松の内の終わり。この後は寒中見舞いに" },
  ]
    .filter((d) => d.date >= today)
    .slice(0, 3);

  return (
    <div
      className={cn(styles.dawn, "relative isolate overflow-hidden rounded-2xl text-white ring-1 ring-black/5")}
    >
      <div aria-hidden="true" className={cn(styles.seigaiha, "pointer-events-none absolute inset-0 -z-10")} />

      <div className="relative grid gap-6 px-5 pb-7 pt-10 sm:px-8 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end lg:gap-10">
        <div className="min-w-0">
          <p className="text-xs font-bold text-amber-300">特集</p>
          <h2 className="mt-1.5 text-2xl font-bold leading-tight sm:text-3xl">ロンドンのお正月 {newYear}</h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-white/85">
            年越し花火と元日のパレード、大晦日と元日に開いている所、日本へ年賀状を送る期限をまとめています。
          </p>
          <Link
            href="/events/new-year"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-slate-900 transition hover:bg-amber-50"
          >
            特集を見る →
          </Link>
        </div>

        {dates.length > 0 && (
          <div className="min-w-0">
            <p className="text-xs font-bold text-white/70">これからの日付</p>
            <ul className="mt-2 divide-y divide-white/15 border-y border-white/15">
              {dates.map((d) => (
                <li key={d.date} className="flex items-baseline gap-3 py-2.5 text-sm">
                  <span className="w-[5.5em] shrink-0 font-bold tabular-nums text-amber-300">
                    {formatShortDay(d.date)}({weekdayOf(d.date)})
                  </span>
                  <span className="min-w-0">{d.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
