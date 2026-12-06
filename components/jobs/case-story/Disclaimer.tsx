import { t } from "./ui";
import type { Locale } from "./types";

export default function Disclaimer({
  locale = "ja",
}: {
  locale?: Locale;
}) {
  const strings = t(locale);

  return (
    <aside className="mt-10 rounded-xl border border-warning-border bg-warning-surface p-4 text-xs leading-relaxed text-warning-foreground">
      <p className="font-semibold">{strings.disclaimerHeading}</p>
      {strings.disclaimerBody.map((paragraph) => (
        <p key={paragraph} className="mt-2">
          {paragraph}
        </p>
      ))}
    </aside>
  );
}
