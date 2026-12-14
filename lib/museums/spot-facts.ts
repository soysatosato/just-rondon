/**
 * 美術館の行(Museum + MuseumInfo + OpeningHours)を、観光スポットと同じ
 * 「料金・所要時間・開館時間・休みの曜日・最寄駅」の文字列に直す。
 *
 * 美術館の行しか無い館(V&A、ウォレス・コレクションなど43館)も、旅行プラン
 * (utils/plan-spots.ts)とエリアガイド(utils/areas.ts)に出す。どちらも
 * 観光スポット(Attraction)の文字列の列を前提に作られているので、美術館の
 * 構造化された値をここで同じ形にそろえる。観光側に行を足して同じ事実を
 * 2か所に持つ代わりに、読む側で変換する(lib/museum-attraction-pairs.js)。
 *
 * 出力は観光側のパーサーが読める形に限る。
 * - 料金は parsePriceGbp が読む "£14.5〜" / "無料"
 * - 所要時間は parseDurationMinutes が読む "2時間" / "1時間半" / "75分"
 *   (「1時間15分」は書かない。パーサーは数値の最大を取るので60分と読まれる)
 */

/** 0=月 〜 6=日。lib/plan/dates.ts の weekdayIndex と同じ並び。 */
const DAY_INDEX: Record<string, number> = {
  Monday: 0,
  Tuesday: 1,
  Wednesday: 2,
  Thursday: 3,
  Friday: 4,
  Saturday: 5,
  Sunday: 6,
};

const DAY_LABELS = ["月", "火", "水", "木", "金", "土", "日"] as const;

export type MuseumHoursRow = {
  dayOfWeek: string;
  openTime: string | null;
  closeTime: string | null;
};

/** 一覧(MuseumBrowser)と同じ書き方。0 は「無料」。 */
export function museumPriceText(price: number): string {
  return price === 0 ? "無料" : `£${price}〜`;
}

/** 分 → "2時間" / "1時間半" / "45分" / "75分"。null は null。 */
export function museumDurationText(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null;
  if (minutes < 60) return `${minutes}分`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) return `${hours}時間`;
  if (rest === 30) return `${hours}時間半`;
  return `${minutes}分`;
}

/** "Farringdon 徒歩4分"。駅が無ければ null。 */
export function museumStationText(
  station: string | null | undefined,
  walkMinutes: number | null | undefined,
): string | null {
  if (!station) return null;
  return walkMinutes ? `${station} 徒歩${walkMinutes}分` : station;
}

/**
 * 休みの曜日。開館時刻が空の曜日を休みとみなす。
 *
 * 7曜日ぶんの行がそろっていないときは、行の無い曜日が休みなのか未入力
 * なのか分からないので、確かめていない扱いにする(checked: false)。
 * 2026-12 時点で全65館が7行を持っている。
 */
export function museumClosedWeekdays(rows: MuseumHoursRow[]): {
  days: number[];
  checked: boolean;
} {
  const known = rows.filter((r) => r.dayOfWeek in DAY_INDEX);
  const days = known
    .filter((r) => !r.openTime || !r.closeTime)
    .map((r) => DAY_INDEX[r.dayOfWeek])
    .sort((a, b) => a - b);
  const checked = new Set(known.map((r) => r.dayOfWeek)).size === 7;
  return { days, checked };
}

/**
 * 開館時刻の文字列。曜日の休みはここに書かない(Attraction.openingHours と
 * 同じ約束。休みは closedWeekdays が持つ)。
 *
 * いちばん多い時間帯を本体にし、ほかの曜日を括弧で添える。
 *   "10:00〜18:00(金・土は21:00まで)"
 *   "10:00〜17:00(日は12:00〜16:00)"
 */
export function museumOpeningHoursText(rows: MuseumHoursRow[]): string | null {
  const open = rows
    .filter((r) => r.dayOfWeek in DAY_INDEX && r.openTime && r.closeTime)
    .map((r) => ({
      day: DAY_INDEX[r.dayOfWeek],
      open: r.openTime as string,
      close: r.closeTime as string,
    }))
    .sort((a, b) => a.day - b.day);
  if (open.length === 0) return null;

  const counts = new Map<string, number>();
  for (const r of open) {
    const key = `${r.open}〜${r.close}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  // 同数なら週の早い曜日の時間帯を本体にする(並びが毎回同じになるように)。
  let base = `${open[0].open}〜${open[0].close}`;
  for (const [key, n] of counts) {
    if (n > (counts.get(base) ?? 0)) base = key;
  }
  const [baseOpen] = base.split("〜");

  const exceptions = new Map<string, number[]>();
  for (const r of open) {
    if (`${r.open}〜${r.close}` === base) continue;
    const text = r.open === baseOpen ? `${r.close}まで` : `${r.open}〜${r.close}`;
    exceptions.set(text, [...(exceptions.get(text) ?? []), r.day]);
  }
  if (exceptions.size === 0) return base;

  const notes = [...exceptions].map(
    ([text, days]) => `${days.map((d) => DAY_LABELS[d]).join("・")}は${text}`,
  );
  return `${base}(${notes.join("、")})`;
}
