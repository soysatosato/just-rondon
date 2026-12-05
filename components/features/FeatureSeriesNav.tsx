import Link from "next/link";
import { Snowflake, Sunrise } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFeature } from "@/lib/features";

/**
 * 特集の中のページを行き来する帯。並べるページは登録表(lib/features.js)の
 * tabs から取る。検索から来る読者の97%は詳細のページに着地するので、どの
 * ページに着いても特集のほかのページが見えるようにする。
 */
const STYLES = {
  christmas: {
    icon: Snowflake,
    box: "border-red-200 bg-gradient-to-r from-red-50 via-white to-emerald-50 dark:border-red-900/50 dark:from-red-950/30 dark:via-neutral-950 dark:to-emerald-950/30",
    heading: "text-red-800 dark:text-red-300",
    active: "bg-red-700 text-white",
    idle: "hover:ring-red-300",
  },
  "new-year": {
    icon: Sunrise,
    box: "border-amber-200 bg-gradient-to-r from-red-50 via-white to-amber-50 dark:border-amber-900/50 dark:from-red-950/30 dark:via-neutral-950 dark:to-amber-950/30",
    heading: "text-red-800 dark:text-red-300",
    active: "bg-red-800 text-white",
    idle: "hover:ring-amber-300",
  },
} as const;

export default function FeatureSeriesNav({
  feature: slug,
  current,
  className,
}: {
  /** 登録表の slug。 */
  feature: string;
  /** 登録表の tabs の key。 */
  current: string;
  className?: string;
}) {
  const feature = getFeature(slug);
  if (!feature) throw new Error(`登録表に無い特集です: ${slug}`);
  const style = STYLES[feature.theme];
  const Icon = style.icon;

  return (
    <nav
      aria-label={`${feature.title}特集`}
      className={cn("rounded-2xl border p-3", style.box, className)}
    >
      <p className={cn("flex items-center gap-1.5 px-1 text-xs font-bold", style.heading)}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {feature.title}特集
      </p>
      <ul className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {feature.tabs.map((tab) => {
          const active = tab.key === current;
          return (
            <li key={tab.key} className="shrink-0">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center rounded-full px-3.5 text-sm font-medium transition",
                  active
                    ? style.active
                    : cn(
                        "bg-white text-neutral-800 ring-1 ring-neutral-200 dark:bg-neutral-900 dark:text-neutral-200 dark:ring-neutral-700",
                        style.idle,
                      ),
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
