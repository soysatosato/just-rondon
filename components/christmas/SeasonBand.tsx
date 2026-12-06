import Link from "next/link";
import { TreePine } from "lucide-react";
import { londonDate } from "@/lib/publish-schedule";
import { SEASON_CHECKED, formatFullDate, seasonBandFor, seasonYear } from "@/lib/christmas";
import { cn } from "@/lib/utils";
import { attractionPagePath } from "@/lib/museum-attraction-pairs";

/**
 * 観光スポットと美術館のページに出す「この場所のクリスマス」の帯。
 *
 * 検索から来る読者の97%は詳細のページに着地する。そのページで、冬だけの
 * リンクや年末年始の休館をその場で知らせ、特集のハブへつなぐ。
 * 会期は lib/christmas のデータから出すので、特集と食い違わない。
 *
 * 出すのは10月からシーズンの終わりまで。出すものが無いページでは何も描かない。
 */
export default function SeasonBand({
  spot,
  museum,
  className,
}: {
  spot?: string;
  museum?: string;
  className?: string;
}) {
  const today = londonDate(new Date());
  const year = seasonYear(today);
  const band = seasonBandFor({ spot, museum }, today, year);
  if (!band) return null;
  // 催しそのもののページ(ウィンター・ワンダーランドなど)では、項目の行き先が
  // いま開いているページになる。自分へのリンクは張らず、文字だけにする。
  const selfPath = spot ? attractionPagePath(spot) : museum ? `/museums/${museum}` : null;

  return (
    <aside
      aria-label="この場所のクリスマス"
      className={cn(
        "rounded-2xl border border-red-200 bg-gradient-to-br from-red-50 via-white to-emerald-50 p-4 dark:border-red-900/50 dark:from-red-950/30 dark:via-neutral-950 dark:to-emerald-950/30 sm:p-5",
        className,
      )}
    >
      <p className="flex items-center gap-2 text-sm font-bold text-red-800 dark:text-red-300">
        <TreePine className="h-4 w-4" aria-hidden="true" />
        この場所のクリスマス({band.year}年)
      </p>

      <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-body">
        {band.entries.map((entry) => (
          <li key={entry.title}>
            <span className="mr-1.5 inline-block rounded-md bg-card px-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 dark:text-emerald-300 dark:ring-emerald-900">
              {entry.relation === "here" ? "ここで" : entry.relation === "nearby" ? "すぐ近くで" : "関連"}
            </span>
            {entry.href === selfPath ? (
              <span className="font-semibold">{entry.title}</span>
            ) : (
              <Link href={entry.href} className="font-semibold underline-offset-2 hover:underline">
                {entry.title}
              </Link>
            )}
            <span className="tabular-nums">: {entry.when}</span>
            {entry.note && (
              <span className="block text-xs text-muted-foreground">{entry.note}</span>
            )}
          </li>
        ))}
        {band.closures.map((closure) => (
          <li key={closure.name}>
            <span className="mr-1.5 inline-block rounded-md bg-card px-1.5 text-xs font-semibold text-red-800 ring-1 ring-red-200 dark:text-red-300 dark:ring-red-900">
              {closure.kind === "long" ? "休館中" : "年末年始"}
            </span>
            {closure.kind === "days" ? (
              <>
                <span className="font-semibold">{closure.name}</span>は{closure.text}が休み。
              </>
            ) : closure.kind === "long" ? (
              <>
                <span className="font-semibold">{closure.name}</span>は{closure.text}長期休館。
              </>
            ) : (
              <span className="font-semibold">{closure.name}</span>
            )}
            {closure.notes.map((note) => (
              <span key={note} className="block text-xs text-muted-foreground">
                {note}
              </span>
            ))}
          </li>
        ))}
      </ul>

      <p className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          <Link
            href="/events/christmas"
            className="text-sm font-semibold text-link underline underline-offset-2"
          >
            ロンドンのクリスマス特集へ
          </Link>
          {/* 25日は交通も美術館も止まる。予定を立てる人が次に知りたいこと。 */}
          <Link
            href="/events/christmas/christmas-day"
            className="text-sm font-semibold text-link underline underline-offset-2"
          >
            12月25日と年末年始
          </Link>
        </span>
        <span className="text-xs text-muted-foreground">
          {formatFullDate(SEASON_CHECKED)}時点の公式発表
        </span>
      </p>
    </aside>
  );
}
