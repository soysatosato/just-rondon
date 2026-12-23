import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarHeart, Mail, Sparkles } from "lucide-react";

import { buildPageMetadata, SITE_URL } from "@/lib/seo";
import { londonDate } from "@/lib/publish-schedule";
import { hubOgImage } from "@/lib/og-hubs";
import {
  daysBetween,
  formatDay,
  formatFullDate,
  seasonYear,
  type SeasonSource,
} from "@/lib/christmas";
import { closedOn, venueClosures } from "@/lib/christmas/closures";
import { TFL_FESTIVE, railNoticesOn } from "@/lib/christmas/days";
import { formatGuideDate, getEventGuide, pickEdition } from "@/lib/annual-events";
import { NEW_YEAR_CHECKED, nengaFor, printFor, ukPostFor } from "@/lib/new-year";
import { SIGHTSEEING_PUBLISHER } from "@/components/sightseeing/jsonld";
import AdSenseUnit from "@/components/ads/AdSenseUnit";
import { AD_SLOTS } from "@/lib/adsense";
import Breadcrumbs from "@/components/navigation/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbListJsonLd } from "@/components/navigation/tree";
import GuideSectionNav from "@/components/guides/GuideSectionNav";
import FeatureHero from "@/components/features/FeatureHero";
import FeatureSection from "@/components/features/FeatureSection";
import FeatureSeriesNav from "@/components/features/FeatureSeriesNav";
import HolidayTable from "@/components/christmas/HolidayTable";

/**
 * ロンドンのお正月(/events/new-year)。季節の特集の2本目(登録表は lib/features.js)。
 *
 * 読み手は、ロンドンで年を越す日本人(旅行者と在住者の両方)。日本の正月の
 * 用事(年賀状)と、ロンドンの年越し(花火・元日のパレード・交通・営業)を
 * 1か所にまとめる。年越し花火とパレードの中身は年中行事ガイドが、交通と
 * 営業はクリスマス特集のデータが持っているので、ここでは束ねるだけにする。
 * 同じ事実を2か所に書かない。
 *
 * どのシーズンを出すかは今日の日付で決まる(1月は前の年の12月の側)。
 * 年ごとの事実は lib/new-year が持つ。
 *
 * 1時間ごとに作り直す。「あと◯日」の札が日付で変わるため。
 */
export const revalidate = 60 * 60;

const PATH = "/events/new-year";
const TITLE = "ロンドンのお正月";

export async function generateMetadata(): Promise<Metadata> {
  const newYear = seasonYear(londonDate(new Date())) + 1;
  return buildPageMetadata({
    path: PATH,
    title: `ロンドンのお正月${newYear}｜日本へ年賀状・年越し花火・元日の過ごし方`,
    description:
      "ロンドンで年を越す人のための特集。日本へ年賀状を元日に届ける期限と出し方、テムズ川の年越し花火と元日のパレード、大晦日と元日の交通と、美術館・名所の営業をまとめました。",
    keywords: [
      "ロンドン お正月",
      "ロンドン 年末年始",
      "イギリス 年賀状",
      "ロンドン 元日",
      "ロンドン 大晦日",
      "ロンドン 年越し",
    ],
    images: [hubOgImage("new-year")],
    type: "article",
  });
}

function SourceLine({ sources, checkedAt }: { sources: SeasonSource[]; checkedAt: string }) {
  return (
    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
      出典:{" "}
      {sources.map((source, i) => (
        <span key={source.url}>
          {i > 0 && "、"}
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link underline underline-offset-2"
          >
            {source.label}
          </a>
        </span>
      ))}
      ({formatFullDate(checkedAt)}確認)
    </p>
  );
}

function Chip({ icon: Icon, children }: { icon: typeof Sparkles; children: React.ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white ring-1 ring-white/20 backdrop-blur-sm">
      <Icon className="h-4 w-4 text-amber-300" aria-hidden="true" />
      {children}
    </li>
  );
}

export default function NewYearPage() {
  const today = londonDate(new Date());
  const season = seasonYear(today);
  const newYear = season + 1;
  const newYearsEve = `${season}-12-31`;
  const newYearsDay = `${newYear}-01-01`;

  const nenga = nengaFor(season);
  const print = printFor(season);
  const ukPost = ukPostFor(season);
  // 元日に届ける手は、日がたつと減る。投函代行の締め切りと、投函の期限で言い方を変える。
  const howToPost =
    nenga && today > nenga.postBy
      ? "この期限は過ぎたので、これから出すなら松の内(1月7日まで)に届くようにするか、寒中見舞いにします。"
      : print && today >= print.orderBy
        ? `郵便局のプリントサービスの投函代行は、元日に届く分の注文を${formatDay(print.orderBy)}の13:00(日本時間)で締め切りました。いまから間に合わせるなら、日本の家族や友人に頼みます。`
        : "ネットの年賀状印刷の投函代行を使うか、日本の家族や友人に頼みます。";
  const nye = getEventGuide("new-years-eve-fireworks");
  const parade = getEventGuide("new-years-day-parade");
  const nyeEdition = nye ? pickEdition(nye, today).edition : null;
  const paradeEdition = parade ? pickEdition(parade, today).edition : null;

  const eveNotices = railNoticesOn(newYearsEve);
  const dayNotices = railNoticesOn(newYearsDay);
  // 元日に休む館(改修などの長期休館は除く)。
  const closedOnNewYearsDay = closedOn(newYearsDay, { longTerm: false });

  const daysToNewYear = today < newYearsDay ? daysBetween(today, newYearsDay) : null;
  const postByOpen = nenga && today <= nenga.postBy ? daysBetween(today, nenga.postBy) : null;

  const sections = [
    { id: "nengajo", navLabel: "日本へ年賀状" },
    { id: "eve", navLabel: "大晦日" },
    { id: "day", navLabel: "元日" },
    { id: "hours", navLabel: "大晦日と元日の営業" },
    { id: "basis", navLabel: "基準と出典" },
  ];
  const n = (id: string) => sections.findIndex((s) => s.id === id) + 1;

  const nengajoSources = [
    ...(nenga?.sources ?? []),
    ...(print ? [print.postingSource] : []),
    ...(ukPost ? [ukPost.daysSource] : []),
  ];

  // 出典は重ならないように集める。
  const sources = new Map<string, SeasonSource>();
  for (const source of nengajoSources) sources.set(source.url, source);
  for (const source of nyeEdition?.sources ?? []) sources.set(source.url, source);
  for (const source of paradeEdition?.sources ?? []) sources.set(source.url, source);
  sources.set(TFL_FESTIVE.url, TFL_FESTIVE);
  for (const notice of [...eveNotices, ...dayNotices]) {
    for (const source of notice.sources) sources.set(source.url, source);
  }
  for (const closure of venueClosures) sources.set(closure.source.url, closure.source);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}${PATH}#article`,
    headline: `ロンドンのお正月${newYear}`,
    description:
      "日本へ年賀状を送る期限と出し方、ロンドンの年越し花火と元日のパレード、大晦日と元日の交通と営業。",
    inLanguage: "ja",
    mainEntityOfPage: `${SITE_URL}${PATH}`,
    dateModified: `${NEW_YEAR_CHECKED}T12:00:00Z`,
    author: SIGHTSEEING_PUBLISHER,
    publisher: SIGHTSEEING_PUBLISHER,
  };

  return (
    <div
      data-page-main
      className="mx-auto max-w-4xl pb-10 pt-4 text-foreground sm:px-4"
    >
      <JsonLd data={breadcrumbListJsonLd({ path: PATH })} />
      <JsonLd data={articleJsonLd} />

      <Breadcrumbs path={PATH} className="mb-5" />

      <FeatureHero
        theme="new-year"
        eyebrow={`NEW YEAR IN LONDON ${newYear}`}
        title={TITLE}
        lead={
          <p>
            ロンドンで年を越す人のための特集です。日本へ年賀状を元日に届ける期限と出し方、テムズ川の年越し花火と元日のパレード、大晦日と元日の交通と営業をまとめました。
          </p>
        }
      >
        <ul className="mt-6 flex flex-wrap gap-2">
          {daysToNewYear !== null && (
            <Chip icon={CalendarHeart}>
              元日まで あと
              <span className="text-lg font-bold tabular-nums text-amber-300">{daysToNewYear}</span>日
            </Chip>
          )}
          {nenga && postByOpen !== null && (
            <Chip icon={Mail}>
              元日に届く年賀状の投函(日本国内)は{formatDay(nenga.postBy)}まで
            </Chip>
          )}
          {nyeEdition && today <= newYearsEve && (
            <Chip icon={Sparkles}>年越し花火 {formatDay(newYearsEve)} 24:00</Chip>
          )}
        </ul>
      </FeatureHero>

      <FeatureSeriesNav feature="new-year" current="hub" className="mt-4" />

      <div className="mt-10">
        <GuideSectionNav sections={sections} />

        <FeatureSection
          theme="new-year"
          n={n("nengajo")}
          id="nengajo"
          title="日本へ年賀状を送る"
          lead="元日に届けたいなら、日本の中で投函してもらうのが確実です。日本郵便が元日にそろえて配るのは、日本の郵便局やポストで受け付けた年賀状だけで、イギリスから出した年賀状は日本に着いた日に配達されます。"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-red-200 bg-gradient-to-br from-red-50 to-white p-5 dark:border-red-900/50 dark:from-red-950/20 dark:to-neutral-950">
              <p className="text-xs font-bold text-red-800 dark:text-red-300">元日に届く</p>
              <p className="mt-1 text-lg font-bold">日本で投函してもらう</p>
              {nenga ? (
                <p className="mt-2 text-sm leading-relaxed text-body">
                  {newYear}年用の年賀状は{formatDay(nenga.acceptFrom)}から受け付け、
                  <span className="font-semibold">{formatDay(nenga.postBy)}まで</span>
                  に出せば元日に届きます。{howToPost}
                </p>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-body">
                  ネットの年賀状印刷の投函代行を使うか、日本の家族や友人に頼みます。
                </p>
              )}
            </div>
            <div className="card-panel p-5">
              <p className="text-xs font-bold text-muted-foreground">着いた日に届く</p>
              <p className="mt-1 text-lg font-bold">イギリスから出す</p>
              <p className="mt-2 text-sm leading-relaxed text-body">
                Royal Mail の国際郵便(航空便)で出します。年内に着かせたいなら、Royal Mail がクリスマス向けに出している日本宛ての最終投函日を目安にします。
              </p>
              {ukPost && (
                <p className="mt-2 text-sm leading-relaxed text-body">
                  日本に着くまでの目安は{ukPost.days}です。{ukPost.arrivalNote}
                </p>
              )}
            </div>
          </div>
          <p className="mt-4">
            <Link
              href="/events/new-year/nengajo"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-red-800 px-6 text-sm font-semibold text-white transition hover:bg-red-900"
            >
              出し方・宛名の書き方・期限の早見
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </p>
          {nenga && <SourceLine sources={nengajoSources} checkedAt={nenga.checkedAt} />}
        </FeatureSection>

        <AdSenseUnit slot={AD_SLOTS.inArticle} className="my-10" />

        <FeatureSection
          theme="new-year"
          n={n("eve")}
          id="eve"
          title={`大晦日・${formatDay(newYearsEve)}`}
          lead="ロンドンの年越しは、テムズ川のロンドン・アイの周りで上がる花火です。有料のチケット制で、チケットが無いと川沿いの観覧エリアには入れません。"
        >
          {nye && nyeEdition && (
            <div className="card-panel p-5">
              <p className="text-lg font-bold">
                <Link href="/events/new-years-eve-fireworks" className="underline-offset-2 hover:underline">
                  {nye.title}
                </Link>
              </p>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                {nyeEdition.dates.map((d) => (
                  <div key={d.date}>
                    <dt className="text-xs font-semibold text-muted-foreground">日時</dt>
                    <dd className="mt-0.5 tabular-nums">
                      {formatGuideDate(d.date)}
                      {d.time ? `・${d.time}` : ""}
                    </dd>
                  </div>
                ))}
                {(nyeEdition.glance ?? []).map((g) => (
                  <div key={g.label}>
                    <dt className="text-xs font-semibold text-muted-foreground">{g.label}</dt>
                    <dd className="mt-0.5">
                      {g.value}
                      {g.sub ? `(${g.sub})` : ""}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm">
                <Link href="/events/new-years-eve-fireworks" className="text-link underline underline-offset-2">
                  観覧エリアの選び方・当日の流れ・帰り方
                </Link>
              </p>
              <SourceLine sources={nyeEdition.sources} checkedAt={nyeEdition.checkedAt} />
            </div>
          )}
          {eveNotices.length > 0 && (
            <div className="mt-4 rounded-2xl bg-muted p-5">
              <p className="text-sm font-bold">交通</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-body">
                {eveNotices.map((notice) => (
                  <li key={notice.text}>{notice.text}</li>
                ))}
              </ul>
            </div>
          )}
        </FeatureSection>

        <FeatureSection
          theme="new-year"
          n={n("day")}
          id="day"
          title={`元日・${formatDay(newYearsDay)}`}
          lead="元日の昼は、ピカデリーからホワイトホールまでのパレードがあります。沿道で見るのは無料です。英国の祝日なので、休む館や店があります。"
        >
          {parade && paradeEdition && (
            <div className="card-panel p-5">
              <p className="text-lg font-bold">
                <Link href="/events/new-years-day-parade" className="underline-offset-2 hover:underline">
                  {parade.title}
                </Link>
              </p>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                {paradeEdition.dates.map((d) => (
                  <div key={d.date}>
                    <dt className="text-xs font-semibold text-muted-foreground">日時</dt>
                    <dd className="mt-0.5 tabular-nums">
                      {formatGuideDate(d.date)}
                      {d.time ? `・${d.time}` : ""}
                    </dd>
                  </div>
                ))}
                {parade.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-xs font-semibold text-muted-foreground">{fact.label}</dt>
                    <dd className="mt-0.5">
                      {fact.value}
                      {fact.sub ? `(${fact.sub})` : ""}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm">
                <Link href="/events/new-years-day-parade" className="text-link underline underline-offset-2">
                  ルートと見る場所・当日の流れ
                </Link>
              </p>
              <SourceLine sources={paradeEdition.sources} checkedAt={paradeEdition.checkedAt} />
            </div>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {dayNotices.length > 0 && (
              <div className="rounded-2xl bg-muted p-5">
                <p className="text-sm font-bold">交通</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-body">
                  {dayNotices.map((notice) => (
                    <li key={notice.text}>{notice.text}</li>
                  ))}
                </ul>
              </div>
            )}
            {closedOnNewYearsDay.length > 0 && (
              <div className="rounded-2xl bg-muted p-5">
                <p className="text-sm font-bold">元日に休む所(下の表の中から)</p>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  {closedOnNewYearsDay.map((c) => c.name).join("、")}
                </p>
              </div>
            )}
          </div>
        </FeatureSection>

        <FeatureSection
          theme="new-year"
          n={n("hours")}
          id="hours"
          title="大晦日と元日の営業"
          lead={
            <>
              美術館・名所・店の、大晦日と元日の営業です。休みでない日を「開」にしたのは、公式サイトが「この日以外は毎日開く」と書いている館だけです。12月24日〜26日も含めた早見表は
              <Link href="/events/christmas/christmas-day#hours" className="mx-1 text-link underline underline-offset-2">
                12月25日と年末年始のページ
              </Link>
              にあります。
            </>
          }
        >
          <HolidayTable closures={venueClosures} dates={[newYearsEve, newYearsDay]} />
        </FeatureSection>

        <FeatureSection theme="new-year" n={n("basis")} id="basis" title="基準と出典">
          <div className="space-y-2 text-sm leading-relaxed text-body">
            <p>
              年賀状の受付と元日の配達は日本郵便の{newYear}年用の発表、イギリスから出すときの日数は Royal Mail の案内、年越し花火とパレードは主催者の発表、交通は TfL と National Rail の案内、営業は各館の公式サイトによります。予想の日程は入れず、確かめた日を各欄に書いています。
            </p>
            <p className="font-semibold">最終確認: {formatFullDate(NEW_YEAR_CHECKED)}</p>
          </div>
          <details className="mt-4 card-box p-4">
            <summary className="cursor-pointer text-sm font-semibold">出典の一覧({sources.size}件)</summary>
            <ul className="mt-3 space-y-1.5 text-sm">
              {[...sources.values()].map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link underline underline-offset-2"
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
          <ul className="mt-5 flex flex-wrap gap-2">
            {[
              { href: "/events/features", label: "季節の特集" },
              { href: "/events/christmas", label: "ロンドンのクリスマス特集" },
              { href: "/events/january", label: "1月のロンドン" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex h-9 items-center rounded-full px-3.5 text-sm ring-1 ring-neutral-300 transition hover:ring-red-300 dark:ring-neutral-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </FeatureSection>
      </div>

      <AdSenseUnit slot={AD_SLOTS.articleBottom} className="mt-12" />
    </div>
  );
}
