import { CalendarX, MoveRight, OctagonAlert } from "lucide-react";
import { londonDate } from "@/lib/publish-schedule";
import { spotNoticeFor, type SpotNoticeTone } from "@/lib/sightseeing/notices";
import { formatCheckedAt } from "@/lib/time-routes";

/**
 * 名前の下に出す「いま行けるか」の知らせ(閉館の予定・移転・休止)。
 * 中身は lib/sightseeing/notices.ts。該当の無いスポットでは何も描かない。
 *
 * ページは1時間ごとに描き直す(ISR)ので、until の判定はその時点の
 * ロンドンの日付で行う(SeasonBand と同じ)。
 */

const TONE: Record<
  SpotNoticeTone,
  { icon: typeof OctagonAlert; className: string; label: string }
> = {
  closed: {
    icon: OctagonAlert,
    label: "休止・休館",
    className:
      "border-danger-border bg-danger-surface text-danger-foreground",
  },
  closing: {
    icon: CalendarX,
    label: "閉館の予定",
    className:
      "border-warning-border bg-warning-surface text-warning-foreground",
  },
  moving: {
    icon: MoveRight,
    label: "移転",
    className:
      "border-info-border bg-info-surface text-info-foreground",
  },
};

export default function SpotNoticeBanner({ slug }: { slug: string }) {
  const notice = spotNoticeFor(slug, londonDate(new Date()));
  if (!notice) return null;
  const tone = TONE[notice.tone];
  const Icon = tone.icon;

  return (
    <aside
      aria-label={tone.label}
      className={`flex gap-3 rounded-2xl border p-4 ${tone.className}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="min-w-0 space-y-1">
        <p className="text-base font-bold leading-snug">{notice.title}</p>
        <p className="text-sm leading-relaxed">{notice.body}</p>
        <p className="text-xs leading-relaxed opacity-80">
          {formatCheckedAt(notice.checkedAt)}に確認(
          {notice.sources.map((source, i) => (
            <span key={source.url}>
              {i > 0 && "、"}
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2"
              >
                {source.label}
              </a>
            </span>
          ))}
          )
        </p>
      </div>
    </aside>
  );
}
