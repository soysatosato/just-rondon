import MarkdownBody from "@/components/jobs/MarkdownBody";
import type { GuideCalloutData } from "./types";

/**
 * 注意・補足・小ワザを本文から視覚的に分離する。
 *
 * blockquote で代用しない理由: blockquote だと「12月25日は地下鉄が
 * 全面運休」のような事故に直結する警告と、単なる引用が同じ見た目になる。
 */
const TONE_STYLES: Record<
  GuideCalloutData["tone"],
  { wrapper: string; label: string; text: string }
> = {
  info: {
    wrapper:
      "border-info-border bg-info-surface",
    label: "text-link",
    text: "補足",
  },
  warn: {
    wrapper:
      "border-danger-border bg-danger-surface",
    label: "text-red-700 dark:text-red-300",
    text: "注意",
  },
  tip: {
    wrapper:
      "border-success-border bg-success-surface",
    label: "text-emerald-700 dark:text-emerald-300",
    text: "ヒント",
  },
};

export default function GuideCallout({
  tone,
  title,
  body,
}: GuideCalloutData) {
  const style = TONE_STYLES[tone];

  return (
    <div className={`mt-5 rounded-xl border p-4 ${style.wrapper}`}>
      <p className={`text-xs font-bold tracking-wide ${style.label}`}>
        {style.text}
      </p>
      <p className="mt-1 text-sm font-semibold text-foreground">
        {title}
      </p>
      <div className="text-sm text-body">
        <MarkdownBody size="compact">{body}</MarkdownBody>
      </div>
    </div>
  );
}
