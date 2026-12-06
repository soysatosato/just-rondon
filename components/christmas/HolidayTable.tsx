import Link from "next/link";
import {
  CLOSURE_GROUPS,
  holidayCell,
  type HolidayCell,
} from "@/lib/christmas/closures";
import { formatDay, weekdayOf } from "@/lib/christmas/season";
import type { VenueClosure } from "@/lib/christmas/types";
import { cn } from "@/lib/utils";
import { attractionPagePath } from "@/lib/museum-attraction-pairs";

/**
 * 年末年始の営業の早見表。館ごとに 12/24・25・26・31・1/1 を並べる。
 *
 * マスに書くのは公式の案内にあることだけ。休みでない日を「開」にするのは、
 * 公式が「◯日以外は毎日開く」と書いている館だけで、それ以外は「—」
 * (記載なし)。書かれていない日を開館と言い切らないため。
 *
 * スマホでは表だけを横にスクロールさせ、館の名前の列は左に留める。
 * 名前の列はスマホで細くする。13rem のままだと 390px の画面で 25日の列が
 * 右端で切れ、この表でいちばん見たい列が横に送らないと読めなかった。
 */

function hrefFor(closure: VenueClosure): string | null {
  const spot = closure.places.find((p) => p.spot)?.spot;
  if (spot) return attractionPagePath(spot);
  const museum = closure.places.find((p) => p.museum)?.museum;
  return museum ? `/museums/${museum}` : null;
}

function Cell({ cell }: { cell: HolidayCell }) {
  switch (cell.kind) {
    case "closed":
      return (
        <span className="inline-flex min-w-[2.5rem] justify-center rounded-md bg-red-100 px-1.5 py-0.5 text-xs font-bold text-red-800 dark:bg-red-900/40 dark:text-red-300">
          {cell.longTerm ? "休館中" : "休"}
        </span>
      );
    case "short":
      return (
        <span className="inline-block rounded-md bg-amber-100 px-1.5 py-0.5 text-xs font-semibold leading-snug text-warning-foreground dark:bg-amber-900/40">
          {cell.text}
        </span>
      );
    case "worship":
      return (
        <span className="inline-block rounded-md bg-sky-100 px-1.5 py-0.5 text-xs font-semibold text-sky-900 dark:bg-sky-900/40 dark:text-sky-200">
          礼拝のみ
        </span>
      );
    case "open":
      return (
        <span className="inline-flex min-w-[2.5rem] justify-center rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
          開
        </span>
      );
    case "unknown":
      return (
        <span className="text-xs text-muted-foreground" aria-label="記載なし">
          —
        </span>
      );
  }
}

export default function HolidayTable({
  closures,
  dates,
}: {
  closures: VenueClosure[];
  /** 列に出す日("YYYY-MM-DD")。 */
  dates: string[];
}) {
  return (
    <div>
      <div className="overflow-x-auto card-panel">
        <table className="w-full min-w-[33rem] border-collapse text-left text-sm sm:min-w-[40rem]">
          <thead className="bg-neutral-50 text-xs text-body dark:bg-neutral-800/60">
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 bg-muted px-3 py-2.5 font-semibold"
              >
                館・場所
              </th>
              {dates.map((date) => {
                const christmas = date.endsWith("-12-25");
                return (
                  <th
                    key={date}
                    scope="col"
                    className={cn(
                      "px-2 py-2.5 text-center font-semibold tabular-nums",
                      christmas && "bg-red-50 text-danger-foreground dark:bg-red-950/40",
                    )}
                  >
                    {Number(date.slice(5, 7))}/{Number(date.slice(8))}
                    <span className="block text-xs font-normal">({weekdayOf(date)})</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          {CLOSURE_GROUPS.map((group) => {
            const rows = closures.filter((c) => c.group === group.key);
            if (rows.length === 0) return null;
            return (
              <tbody key={group.key} className="divide-y divide-border">
                <tr className="bg-background">
                  <th
                    scope="colgroup"
                    colSpan={dates.length + 1}
                    className="sticky left-0 bg-background px-3 pb-1.5 pt-4 text-xs font-bold text-red-800 dark:text-red-300"
                  >
                    {group.label}
                  </th>
                </tr>
                {rows.map((closure) => {
                  const href = hrefFor(closure);
                  const notes = closure.notes ?? [];
                  return (
                    <tr key={closure.id} className="align-top">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 w-[8.5rem] max-w-[8.5rem] bg-background px-3 py-2.5 font-medium sm:w-[13rem] sm:max-w-[13rem]"
                      >
                        {href ? (
                          <Link href={href} className="text-link underline-offset-2 hover:underline">
                            {closure.name}
                          </Link>
                        ) : (
                          closure.name
                        )}
                        {notes.map((note) => (
                          <span
                            key={note}
                            className="mt-0.5 block text-xs font-normal leading-snug text-muted-foreground"
                          >
                            {note}
                          </span>
                        ))}
                      </th>
                      {dates.map((date) => (
                        <td
                          key={date}
                          className={cn(
                            "px-2 py-2.5 text-center",
                            date.endsWith("-12-25") && "bg-red-50/60 dark:bg-red-950/20",
                          )}
                        >
                          <Cell cell={holidayCell(closure, date)} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-body">
        <li className="flex items-center gap-1.5">
          <Cell cell={{ kind: "open" }} />公式が「この日以外は毎日開く」と書いている
        </li>
        <li className="flex items-center gap-1.5">
          <Cell cell={{ kind: "closed", longTerm: false }} />休み
        </li>
        <li className="flex items-center gap-1.5">
          <Cell cell={{ kind: "short", text: "時間" }} />短縮・特別な時間
        </li>
        <li className="flex items-center gap-1.5">
          <Cell cell={{ kind: "worship" }} />観光の見学はできない
        </li>
        <li className="flex items-center gap-1.5">
          <Cell cell={{ kind: "unknown" }} />公式の案内に記載なし
        </li>
      </ul>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {formatDay(dates[0])}〜{formatDay(dates[dates.length - 1])}の分です。出典は館ごとにページの末尾にまとめています。
      </p>
    </div>
  );
}
