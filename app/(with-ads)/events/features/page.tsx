import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { buildPageMetadata } from "@/lib/seo";
import { hubOgImage } from "@/lib/og-hubs";
import { londonDate } from "@/lib/publish-schedule";
import { FEATURES, featurePath, inWindow } from "@/lib/features";
import Breadcrumbs from "@/components/navigation/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbListJsonLd } from "@/components/navigation/tree";
import { cn } from "@/lib/utils";

/**
 * 季節の特集の一覧(/events/features)。中身は登録表(lib/features.js)から作る。
 *
 * 期間中の特集を上に、ほかは季節外として下に並べる。季節外の特集も外さない。
 * 翌年の同じ時期に検索から来た人の受け皿になり、どの季節に何をまとめて
 * いるかが一目で分かるようにするため。
 */

// 「いま開催中」の切り替えは日単位。
export const revalidate = 60 * 60 * 24;

export const metadata = buildPageMetadata({
  path: "/events/features",
  title: "ロンドンの季節の特集｜クリスマス・お正月",
  description:
    "ロンドンのクリスマスとお正月を、日付で引ける特集にまとめています。灯りの点灯日やマーケットの会期、12月25日の交通と休館、日本へ年賀状を送る期限、年越し花火と元日のパレード。",
  keywords: ["ロンドン 特集", "ロンドン クリスマス", "ロンドン お正月", "ロンドン 年末年始"],
  images: [hubOgImage("features")],
});

const THEME_ACCENT = {
  christmas: {
    eyebrow: "text-red-700 dark:text-red-400",
    hover: "hover:border-red-400",
    bar: "bg-gradient-to-b from-red-600 to-emerald-700",
  },
  "new-year": {
    eyebrow: "text-red-800 dark:text-red-300",
    hover: "hover:border-amber-400",
    bar: "bg-gradient-to-b from-red-700 to-amber-500",
  },
} as const;

export default function FeaturesPage() {
  const today = londonDate(new Date());
  const current = FEATURES.filter((f) => inWindow(today, f.listFrom, f.listTo));
  const others = FEATURES.filter((f) => !current.includes(f));

  const groups = [
    { key: "current", heading: "いま開催中の特集", features: current },
    { key: "others", heading: "季節外の特集", features: others },
  ].filter((group) => group.features.length > 0);

  return (
    <div
      data-page-main
      className="mx-auto max-w-3xl pb-8 pt-4 text-neutral-900 dark:text-neutral-100 sm:px-4 sm:pb-10"
    >
      <JsonLd data={breadcrumbListJsonLd({ path: "/events/features" })} />

      <Breadcrumbs path="/events/features" className="mb-6" />

      <header>
        <h1 className="text-2xl font-bold leading-tight md:text-4xl">季節の特集</h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
          季節ごとに、いくつものページにまたがる情報を1つの特集に束ねています。会期や期限は公式の発表を確かめたものだけを載せ、日付が近づくと「いま何が開いているか」が変わるように作っています。
        </p>
      </header>

      {groups.map((group) => (
        <section key={group.key} className="mt-10">
          <h2 className="text-sm font-bold text-neutral-600 dark:text-neutral-400">{group.heading}</h2>
          <ul className="mt-3 space-y-3">
            {group.features.map((feature) => {
              const accent = THEME_ACCENT[feature.theme];
              const hub = featurePath(feature);
              const pages = feature.tabs.filter((tab) => tab.key !== "hub");
              return (
                <li
                  key={feature.slug}
                  className={cn(
                    "relative overflow-hidden rounded-xl border border-neutral-200 transition dark:border-neutral-700",
                    accent.hover,
                  )}
                >
                  <span aria-hidden="true" className={cn("absolute inset-y-0 left-0 w-1.5", accent.bar)} />
                  <div className="p-5 pl-6">
                    <p className={cn("text-xs font-semibold tracking-[0.15em]", accent.eyebrow)}>
                      {feature.eyebrow}・{feature.usualPeriod}
                    </p>
                    <h3 className="mt-1 text-lg font-bold">
                      <Link href={hub} className="group inline-flex items-center gap-2 hover:underline">
                        {feature.title}
                        <ArrowRight className="h-4 w-4 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                      {feature.summary}
                    </p>
                    {pages.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                        {pages.map((tab) => (
                          <li key={tab.key}>
                            <Link href={tab.href} className="text-link underline underline-offset-2">
                              {tab.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <p className="mt-10 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
        1つの行事に行くための実務(チケット・見る場所・交通規制)は
        <Link href="/events/guides" className="mx-1 text-link underline underline-offset-2">
          年中行事ガイド
        </Link>
        に、月ごとの天気と行事は
        <Link href="/events/calendar" className="mx-1 text-link underline underline-offset-2">
          年間イベントカレンダー
        </Link>
        にまとめています。
      </p>
    </div>
  );
}
