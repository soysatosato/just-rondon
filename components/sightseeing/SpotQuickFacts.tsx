import {
  buildSpotFactMap,
  SPOT_FACTS_ID,
  type SpotFact,
  type SpotFactKey,
  type SpotFactsInput,
} from "@/components/sightseeing/SpotKeyFacts";
import type { SpotKindProfile } from "@/lib/sightseeing/spot-kind";

/**
 * 題名のすぐ下に出す、早わかりの抜き出し(料金・所要時間・休み、催しなら会期)。
 *
 * 早わかりの欄は要約とタグの下にあり、スマホでは1.2〜1.8画面下だった
 * (2026-12 の UX 監査)。「◯◯ 所要時間」「料金」「営業時間」で来た読者の
 * 答えを1画面目に置くため、美術館のヒーローの札と同じ役目をここで持たせる。
 * 値は早わかりと同じ組み立て(buildSpotFactMap)から取り、書き方を割らない。
 *
 * 札は3枚まで。括弧の中の但し書きは落とし、全文は早わかりへのリンクで読ませる。
 */

/** 種類ごとに、札にする欄。読者がその種類の場所で最初に確かめることから。 */
const QUICK: Record<SpotKindProfile["kind"], SpotFactKey[]> = {
  attraction: ["price", "duration", "days", "hours"],
  experience: ["price", "duration", "days", "hours"],
  tour: ["price", "duration", "hours"],
  event: ["hours", "price", "duration"],
  ceremony: ["hours", "days", "price"],
  market: ["hours", "days", "price"],
  store: ["hours", "days", "price"],
  park: ["hours", "days", "price"],
  landmark: ["hours", "duration", "price"],
};

const MAX_CHIPS = 3;

/** 札の欄名。早わかりより短く(「所要時間」→「所要」)。 */
function chipLabel(f: SpotFact): string {
  if (f.key === "duration") return "所要";
  return f.label;
}

/**
 * 札に載せる短い値。括弧の中の但し書きを落とし、料金は大人の分だけ、
 * 休みが1つの曜日なら「日曜」と書く。全文は早わかりにある。
 */
function chipValue(f: SpotFact): string {
  let v = f.value.replace(/[（(][^）)]*[）)]/g, "").trim();
  if (f.key === "price" && v.includes("／")) v = v.split("／")[0].trim();
  if (f.key === "days" && /^[月火水木金土日]$/.test(v)) v = `${v}曜`;
  return v;
}

export default function SpotQuickFacts(props: SpotFactsInput) {
  const all = buildSpotFactMap(props);
  const kind = props.profile.kind;
  // 券を買って入る場所は、休みの曜日が分かれば足りる。長くなりがちな
  // 時間の欄は、休みの欄が無いときだけ札にする(全文は早わかりにある)。
  const dropHours =
    (kind === "attraction" || kind === "experience") && all.days !== null;
  const chips = QUICK[kind]
    .filter((key) => !(key === "hours" && dropHours))
    .map((key) => all[key])
    .filter((f): f is SpotFact => f !== null)
    .slice(0, MAX_CHIPS);

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <dl className="contents">
        {chips.map((f) => (
          <div
            key={f.key}
            className="inline-flex max-w-full items-baseline gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1 text-sm"
          >
            <dt className="shrink-0 text-xs text-muted-foreground">{chipLabel(f)}</dt>
            <dd className="min-w-0 font-semibold">{chipValue(f)}</dd>
          </div>
        ))}
      </dl>
      <a
        href={`#${SPOT_FACTS_ID}`}
        className="px-1 py-1 text-sm text-link underline underline-offset-2 hover:opacity-80"
      >
        詳しく
      </a>
    </div>
  );
}
