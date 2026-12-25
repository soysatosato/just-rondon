import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { buildPageMetadata, SITE_URL } from "@/lib/seo";
import { londonDate } from "@/lib/publish-schedule";
import { hubOgImage } from "@/lib/og-hubs";
import {
  SEASON_CHECKED,
  formatDay,
  formatFullDate,
  seasonYear,
  type SeasonSource,
} from "@/lib/christmas";
import { isClosedOn, venueClosures } from "@/lib/christmas/closures";
import {
  SPECIAL_DAYS,
  TFL_FESTIVE,
  railNoticesFor,
  railNoticesOn,
  tflFestivePublished,
} from "@/lib/christmas/days";
import { getMonthDays } from "@/lib/london-months/holidays";
import { getDusk } from "@/lib/london-months/sun";
import { SIGHTSEEING_PUBLISHER } from "@/components/sightseeing/jsonld";
import AdSenseUnit from "@/components/ads/AdSenseUnit";
import { AD_SLOTS } from "@/lib/adsense";
import Breadcrumbs from "@/components/navigation/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbListJsonLd } from "@/components/navigation/tree";
import GuideSectionNav from "@/components/guides/GuideSectionNav";
import ChristmasHero from "@/components/christmas/ChristmasHero";
import ChristmasSeriesNav from "@/components/christmas/ChristmasSeriesNav";
import XmasSection from "@/components/christmas/XmasSection";
import HolidayTable from "@/components/christmas/HolidayTable";

/**
 * 12月25日と年末年始のロンドン(/events/christmas/christmas-day)。
 *
 * クリスマス特集の子ページ。ハブの日めくり(12/24〜1/1)が「その日に何が
 * 起きるか」を1日ずつ書くのに対して、ここは館ごとの営業の早見表と、
 * 25日の動き方・過ごし方を詳しく書く。「ロンドン 12月25日」「年末年始 営業」で
 * 探して来る人の答えになるページ。
 *
 * 営業は lib/christmas/closures.ts、交通の事実は lib/christmas/days.ts が持つ。
 * TfL のその年の年末年始の運行は例年11月下旬〜12月上旬に出るので、それまでは
 * 前の年の案内をもとに「例年」と書く(出たかどうかは tflFestivePublished)。
 */
export const revalidate = 60 * 60;

const PATH = "/events/christmas/christmas-day";
const TITLE = "12月25日と年末年始のロンドン";

const SOURCES = {
  tfl: TFL_FESTIVE,
  travelWatch: {
    label: "London TravelWatch – Christmas and New Year travel(2025年)",
    url: "https://www.londontravelwatch.org.uk/news/christmas-and-new-year-travel-disruption/",
  },
  nationalRail: {
    label: "National Rail – Bank Holiday Information(Elizabeth line)",
    url: "https://www.nationalrail.co.uk/travel-information/bank-holiday-information-elizabeth-line/",
  },
  nationalRailChristmas: {
    label: "National Rail – Christmas and New Year travel",
    url: "https://www.nationalrail.co.uk/travel-information/christmas/",
  },
  heathrowExpress: {
    label: "National Rail – Bank Holiday Information(Heathrow Express)",
    url: "https://www.nationalrail.co.uk/travel-information/bank-holiday-information-heathrow-express",
  },
  taxiCard: {
    label: "TfL – Taxi fares from 25 April 2026(料金表)",
    url: "https://tfl.gov.uk/cdn/static/cms/documents/taxi-fare-card-2026.pdf",
  },
  taxiTariffs: {
    label: "TfL – Taxi tariffs",
    url: "https://tfl.gov.uk/modes/taxis-and-minicabs/taxi-fares/tariffs",
  },
  nationalExpress: {
    label: "National Express – Christmas",
    url: "https://www.nationalexpress.com/en/christmas",
  },
  stPauls: {
    label: "St Paul's Cathedral – Advent and Christmas",
    url: "https://www.stpauls.co.uk/christmas",
  },
  abbey: {
    label: "Westminster Abbey – Advent and Christmas",
    url: "https://www.westminster-abbey.org/worship-and-music/services-and-times/advent-and-christmas",
  },
  broadcast: {
    label: "The Royal Family – The Christmas Broadcast",
    url: "https://www.royal.uk/the-christmas-broadcast",
  },
  peterPan: {
    label: "Londonist – The Peter Pan Cup",
    url: "https://londonist.com/london/sport/peter-pan-cup",
  },
  royalMail: {
    label: "Royal Mail – Christmas last posting dates",
    url: "https://www.royalmail.com/christmas/last-posting-dates",
  },
  nhs111: { label: "NHS – NHS 111", url: "https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/when-to-use-111/" },
} satisfies Record<string, SeasonSource>;

export async function generateMetadata(): Promise<Metadata> {
  const year = seasonYear(londonDate(new Date()));
  return buildPageMetadata({
    path: PATH,
    title: `ロンドンの12月25日と年末年始${year}｜交通・美術館と店の営業・過ごし方`,
    description: `12月25日のロンドンは地下鉄もバスも鉄道も止まり、大型店は法律で休業します。美術館・名所・店など${venueClosures.length}か所の12/24〜1/1の営業を公式の案内で確かめた早見表、25日の動き方と空港との行き来、この日にできることをまとめました。`,
    keywords: [
      "ロンドン 12月25日",
      "ロンドン クリスマス 当日",
      "ロンドン 年末年始",
      "ロンドン 年末年始 営業",
      "ロンドン 美術館 年末年始",
      "ロンドン 12月26日",
      "ロンドン 1月1日",
    ],
    images: [hubOgImage("christmas-day")],
    type: "article",
  });
}

function Fact({
  title,
  children,
  sources,
}: {
  title: string;
  children: React.ReactNode;
  sources?: SeasonSource[];
}) {
  return (
    <li className="card-box p-4">
      <p className="text-sm font-bold text-foreground">{title}</p>
      <div className="mt-1 space-y-1.5 text-sm leading-relaxed text-body">
        {children}
      </div>
      {sources && sources.length > 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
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
        </p>
      )}
    </li>
  );
}

export default async function ChristmasDayPage() {
  const today = londonDate(new Date());
  const year = seasonYear(today);
  const christmas = `${year}-12-25`;
  const dates = [`${year}-12-24`, christmas, `${year}-12-26`, `${year}-12-31`, `${year + 1}-01-01`];

  const [{ days: december }, { days: january }] = await Promise.all([
    getMonthDays(year, 12),
    getMonthDays(year + 1, 1),
  ]);
  const bankHolidays = [...december, ...january].filter((d) => d.kind === "bank");

  const dusk = getDusk(year, 12, 25);
  const tflPublished = tflFestivePublished(year);
  // 25日の、その年だけの知らせ(長距離バスの発着など)。空港の欄に出すものは除く。
  const christmasNotices = railNoticesOn(christmas).filter((notice) => !notice.airport);
  const museumsClosed = venueClosures.filter(
    (c) => c.group === "museum" && isClosedOn(c, christmas),
  ).length;
  const closedOnChristmas = venueClosures.filter((c) => isClosedOn(c, christmas)).length;

  const sections = [
    { id: "hours", navLabel: "年末年始の営業" },
    { id: "transport", navLabel: "25日の動き方" },
    { id: "airport", navLabel: "空港との行き来" },
    { id: "things", navLabel: "25日にできること" },
    { id: "around", navLabel: "24・26・31・1日" },
    { id: "residents", navLabel: "在住者の年末" },
    { id: "basis", navLabel: "基準と出典" },
  ];
  const n = (id: string) => sections.findIndex((s) => s.id === id) + 1;

  const glance = [
    {
      label: "25日の交通",
      value: "ほぼすべて運休",
      sub: tflPublished ? `地下鉄・バス・鉄道(${year}年の案内)` : "地下鉄・バス・鉄道(例年)",
    },
    { label: "大型店", value: "25日は休業", sub: "法律で280㎡超の店は開けない" },
    { label: "美術館・博物館", value: `${museumsClosed}館が休館`, sub: "この表に載せた館のうち、25日" },
    { label: "タクシー", value: "£4の割増", sub: "24日20時〜27日6時の乗車" },
    { label: "25日の日の入り", value: dusk.sunset, sub: `暗くなるのは${dusk.civilDusk}ごろ` },
    { label: "国王のメッセージ", value: "15:00", sub: "テレビとラジオ、オンラインで" },
  ];

  const sources = new Map<string, SeasonSource>();
  for (const closure of venueClosures) sources.set(closure.source.url, closure.source);
  for (const source of Object.values(SOURCES)) sources.set(source.url, source);
  for (const day of SPECIAL_DAYS) {
    for (const note of [...day.transport, ...day.life]) {
      if (note.source) sources.set(note.source.url, note.source);
    }
  }
  // このページが扱うのは12月24日〜1月1日。ストライキなど、その外の日の知らせは
  // 出典にも入れない(ハブの滞在日の道具と「この1週間」に出る)。
  const railNotices = railNoticesFor(year).filter(
    (notice) => notice.to >= `${year}-12-24` && notice.from <= `${year + 1}-01-01`,
  );
  for (const notice of railNotices) {
    for (const source of notice.sources) sources.set(source.url, source);
  }
  const airportNotices = railNotices.filter((notice) => notice.airport);
  const airportSources = [
    SOURCES.heathrowExpress,
    SOURCES.nationalRail,
    SOURCES.tfl,
    ...airportNotices.flatMap((notice) => notice.sources),
  ].filter((source, i, all) => all.findIndex((s) => s.url === source.url) === i);
  const noticeWhen = (notice: { from: string; to: string }) =>
    notice.from === notice.to ? formatDay(notice.from) : `${formatDay(notice.from)}〜${formatDay(notice.to)}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}${PATH}#article`,
    headline: `ロンドンの12月25日と年末年始${year}`,
    description:
      "12月25日のロンドンの交通・営業・過ごし方と、美術館・名所・店の年末年始の営業の早見表。",
    inLanguage: "ja",
    mainEntityOfPage: `${SITE_URL}${PATH}`,
    dateModified: `${SEASON_CHECKED}T12:00:00Z`,
    author: SIGHTSEEING_PUBLISHER,
    publisher: SIGHTSEEING_PUBLISHER,
  };

  const around = SPECIAL_DAYS.filter((d) => d.monthDay !== "12-25");

  return (
    <div
      data-page-main
      className="mx-auto max-w-4xl pb-10 pt-4 text-foreground sm:px-4"
    >
      <JsonLd data={breadcrumbListJsonLd({ path: PATH })} />
      <JsonLd data={articleJsonLd} />

      <Breadcrumbs path={PATH} className="mb-5" />

      <ChristmasHero
        compact
        eyebrow={`CHRISTMAS DAY IN LONDON ${year}`}
        title={TITLE}
        lead={
          <p>
            12月25日は、ロンドンが1年でただ1日、ほぼ止まる日です。地下鉄もバスも鉄道も走らず、デパートは法律で開けず、美術館もほとんどが休みます。年末年始の営業の早見表と、この日の動き方・過ごし方をまとめました。
          </p>
        }
      >
        <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {glance.map((item) => (
            <div key={item.label} className="rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
              <dt className="text-xs font-semibold text-amber-300">{item.label}</dt>
              <dd className="mt-1 text-base font-bold leading-snug tabular-nums text-white">{item.value}</dd>
              <dd className="mt-0.5 text-xs leading-snug text-white/75">{item.sub}</dd>
            </div>
          ))}
        </dl>
      </ChristmasHero>

      <ChristmasSeriesNav current="days" className="mt-4" />

      {/*
        25日の答えの抜き出し。「25日にできること」は空港の欄の後ろで、スマホでは
        9画面目だった(2026-12 の UX 監査)。「25日に開いている所」で来た読者に、
        ほぼ閉まること・それでもできること・動き方を1画面で渡し、詳しい欄へ送る。
        中身は下の欄と同じ事実だけで、ここで新しいことは言わない。
      */}
      <section aria-labelledby="christmas-day-answer" className="mt-6 card-panel p-4 sm:p-5">
        <h2 id="christmas-day-answer" className="text-base font-bold text-foreground">
          25日に開いている所・できること
        </h2>
        <dl className="mt-3 space-y-3 text-sm leading-relaxed text-body">
          <div>
            <dt className="font-semibold text-foreground">開いている所</dt>
            <dd className="mt-0.5">
              美術館・名所・店はほぼ休みです(早見表の{venueClosures.length}か所のうち{closedOnChristmas}か所が休み)。大型店は法律で開けません。セント・ポール大聖堂とウェストミンスター寺院は、見学ではなく礼拝のために開きます。{" "}
              <a href="#hours" className="text-link underline underline-offset-2">
                営業の早見表
              </a>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">できること</dt>
            <dd className="mt-0.5">
              <ul className="space-y-0.5">
                <li>
                  <span className="font-semibold tabular-nums">9:00</span> ハイド・パークのサーペンタイン池で寒中水泳を見る(岸から無料)
                </li>
                <li>
                  <span className="font-semibold tabular-nums">11:00</span> セント・ポール大聖堂の礼拝(無料・予約なし)
                </li>
                <li>
                  <span className="font-semibold tabular-nums">15:00</span> 国王のクリスマス・メッセージ
                </li>
                <li>
                  <span className="font-semibold">夕方</span> 灯りの街を歩く(日の入り{dusk.sunset}ごろ)
                </li>
              </ul>
              <a href="#things" className="mt-1 inline-block text-link underline underline-offset-2">
                25日にできることを詳しく
              </a>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">動き方</dt>
            <dd className="mt-0.5">
              地下鉄・バス・鉄道は止まります。歩くか、タクシー(£4の割増)か、貸自転車です。{" "}
              <a href="#transport" className="text-link underline underline-offset-2">
                25日の動き方
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <div className="mt-10">
        <GuideSectionNav sections={sections} />

        <XmasSection
          n={n("hours")}
          id="hours"
          title="年末年始の営業の早見表"
          lead={`美術館・名所・店など${venueClosures.length}か所の、12月24日〜1月1日の営業です。休みでない日を「開」にしたのは、公式サイトが「この日以外は毎日開く」と書いている館だけです。見たい館は23日までか27日以降に入れてください。`}
        >
          <HolidayTable closures={venueClosures} dates={dates} />
        </XmasSection>

        <XmasSection
          n={n("transport")}
          id="transport"
          title="25日の動き方"
          lead="この日に使えるのは、歩くことと、タクシーと、貸自転車くらいです。宿は歩いて見どころに出られる場所にしておくと、この日の過ごし方がぐっと広がります。"
        >
          <ul className="space-y-3">
            <Fact
              title="地下鉄・バス・鉄道は止まる"
              sources={[SOURCES.tfl, SOURCES.travelWatch, SOURCES.nationalRailChristmas, SOURCES.nationalRail]}
            >
              <p>
                TfL の地下鉄・バス・エリザベス線・DLR・オーバーグラウンド・トラム・川のボートは、例年25日はすべて運休します。ナショナル・レールの鉄道も走りません。26日も鉄道はほとんどの路線が運休し、地下鉄とバスは本数を減らして動きます。
              </p>
              {christmasNotices.length > 0 && (
                <ul className="list-disc space-y-1 pl-5">
                  {christmasNotices.map((notice) => (
                    <li key={notice.text}>{notice.text}</li>
                  ))}
                </ul>
              )}
              <p>
                {tflPublished
                  ? `${year}年は TfL と鉄道の案内が出ています。空港との行き来は下の欄に、日ごとの運休は特集の日めくりにまとめました。`
                  : railNotices.length > 0
                    ? `鉄道は${year}年の案内が出ています。空港との行き来は下の欄に、日ごとの運休は特集の日めくりにまとめました。地下鉄とバスの${year}年の運行は TfL が例年11月下旬〜12月上旬に発表するので、それまでは前の年の案内をもとにした書き方です。`
                    : `${year}年の運行は例年11月下旬〜12月上旬に TfL が発表します。それまでは前の年の案内をもとにした書き方です。`}
              </p>
            </Fact>
            <Fact title="タクシーは割増になる" sources={[SOURCES.taxiCard, SOURCES.taxiTariffs]}>
              <p>
                ブラックキャブ(黒いタクシー)は、祝日の料金(タリフ3)に加えて、24日20:00〜27日6:00と、31日20:00〜1月2日6:00に乗ると£4の割増がかかります。配車アプリ(プライベート・ハイヤー)はこの割増の対象外で、各社が独自の料金をかけます。
              </p>
            </Fact>
            <Fact title="動いているもの" sources={[SOURCES.tfl]}>
              <p>
                貸自転車のサンタンデール・サイクルは、年末年始のあいだも使えます。中心部の見どころどうしは歩いて回れる距離に集まっているので、灯りを見て歩く順路は25日もそのまま使えます。
              </p>
              <p>
                <Link href="/sightseeing/christmas-lights" className="text-link underline underline-offset-2">
                  イルミネーションと歩く順路
                </Link>
              </p>
            </Fact>
          </ul>
        </XmasSection>

        <XmasSection
          n={n("airport")}
          id="airport"
          title="空港との行き来"
          lead="25日に着く便は、空港から宿までの足を先に決めてから取ってください。鉄道が止まるので、空港の案内に並んでも乗れる列車はありません。"
        >
          <ul className="space-y-3">
            <Fact title="ヒースローは鉄道が止まる" sources={airportSources}>
              <p>
                25日はヒースロー・エクスプレスもエリザベス線も走らず、地下鉄も止まるので、中心部との間を行き来する鉄道はありません。
              </p>
              {airportNotices.length > 0 && (
                <>
                  <p className="font-semibold text-foreground">{year}年は、25日の前後にも止まる区間があります</p>
                  <ul className="list-disc space-y-1 pl-5">
                    {airportNotices.map((notice) => (
                      <li key={`${notice.from}-${notice.text}`}>
                        <span className="font-semibold">{noticeWhen(notice)}</span>: {notice.text}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Fact>
            <Fact title="代わりの足" sources={[SOURCES.nationalExpress, SOURCES.taxiCard]}>
              <p>
                タクシーか、事前に予約する送迎になります。長距離バスのナショナル・エクスプレスは、例年クリスマス当日も一部の便を走らせるので、空港を通る便があるかを日付を入れて調べてください。ほかの空港(ガトウィック、スタンステッドなど)も、25日は鉄道が同じように止まります。
              </p>
            </Fact>
          </ul>
        </XmasSection>

        <AdSenseUnit slot={AD_SLOTS.inArticle} className="my-10" />

        <XmasSection
          n={n("things")}
          id="things"
          title="25日にできること"
          lead="店も美術館も閉まる日ですが、この日にしか見られないものもあります。"
        >
          <ol className="space-y-3">
            <Fact title="9:00 サーペンタインの寒中水泳を見る" sources={[SOURCES.peterPan]}>
              <p>
                ハイド・パークのサーペンタイン池では、例年25日の朝9時から、1864年から続く水泳クラブのレース「ピーター・パン・カップ」が開かれます。泳げるのはクラブの会員だけですが、岸から見るのは無料です。カップは『ピーター・パン』の作者J・M・バリーが1904年に贈ったものです。
              </p>
            </Fact>
            <Fact title="11:00 大聖堂の礼拝に加わる" sources={[SOURCES.stPauls, SOURCES.abbey]}>
              <p>
                セント・ポール大聖堂では、{year}年は25日の11:00から聖餐式、15:00から夕べの祈りがあり、どちらも無料・予約なしで加われます。前の晩の24日23:00からの深夜の聖餐式も同じです。観光の見学ではなく礼拝なので、終わるまで静かに過ごし、礼拝中の写真は控えてください。ウェストミンスター寺院もこの日は礼拝のためだけに開きます。
                {year === 2026 &&
                  "2026年は、10:30の聖餐式の券は配り終わっていて、券なしで加われるのは8:00の聖餐式と15:00の夕べの祈りです。"}
              </p>
            </Fact>
            <Fact title="15:00 国王のクリスマス・メッセージ" sources={[SOURCES.broadcast]}>
              <p>
                1932年に国王ジョージ5世が始めたクリスマスの放送は、例年25日の15:00に流れます。英国の家庭では、昼のごちそうのあとにテレビの前に集まる時間です。テレビとラジオのほか、王室のYouTubeでも見られます。
              </p>
            </Fact>
            <Fact title="夕方 灯りの街を歩く">
              <p>
                通りの灯りは25日もともっています。車の少ない中心部を歩けるのはこの日くらいです。日の入りは{dusk.sunset}ごろ、空が暗くなるのは{dusk.civilDusk}ごろです。
              </p>
            </Fact>
            <Fact title="食事は早めに予約する">
              <p>
                開いている店は少なく、ホテルやレストランは特別のコースを予約制で出すところが多くなります。日程が決まったら、25日の食事の場所から先に押さえてください。
              </p>
            </Fact>
          </ol>
        </XmasSection>

        <XmasSection
          n={n("around")}
          id="around"
          title="24日・26日・31日・1日"
          lead={
            <>
              25日の前後も、予定が崩れやすい日です。1日ずつの案内は
              <Link href="/events/christmas#days" className="mx-1 text-link underline underline-offset-2">
                特集の日めくり
              </Link>
              にあります。
            </>
          }
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {around.map((day) => {
              const date = day.monthDay.startsWith("01") ? `${year + 1}-${day.monthDay}` : `${year}-${day.monthDay}`;
              const closed = venueClosures.filter((c) => isClosedOn(c, date) && !c.closedFrom).length;
              return (
                <li key={day.monthDay} className="card-box p-4">
                  <p className="text-sm font-bold">
                    {formatDay(date)} {day.name}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-body">
                    {day.headline}。
                    {[...day.transport, ...railNoticesOn(date), ...day.life].map((note) => note.text).join("")}
                  </p>
                  {closed > 0 && (
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      早見表のうち{closed}か所が休み。
                    </p>
                  )}
                  {day.links && (
                    <p className="mt-1.5 flex flex-wrap gap-x-3 text-sm">
                      {day.links.map((link) => (
                        <Link key={link.href} href={link.href} className="text-link underline underline-offset-2">
                          {link.label}
                        </Link>
                      ))}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </XmasSection>

        <XmasSection
          n={n("residents")}
          id="residents"
          title="在住者の年末"
          lead="ロンドンで暮らしている人向けに、年末に済ませておくことです。"
        >
          <ul className="space-y-3">
            <Fact title="日本への郵便は早めに" sources={[SOURCES.royalMail]}>
              <p>
                クリスマスに届けるための最終投函日は、Royal Mail が国とサービスごとに出しています。国際便は国内より何日も早く締め切られるので、日本へのカードや荷物は12月の初めに確かめてください。
              </p>
              <p>
                年賀状を元日に届けたいなら、イギリスからではなく日本で投函してもらう必要があります。
                <Link href="/events/new-year/nengajo" className="mx-1 text-link underline underline-offset-2">
                  イギリスから日本へ年賀状を送る
                </Link>
              </p>
            </Fact>
            <Fact title="体調を崩したら" sources={[SOURCES.nhs111]}>
              <p>
                祝日はGPの診療所が閉まります。急ぎの相談は NHS 111(電話の111か、オンライン)が24時間受け付けています。命に関わるときは999です。
              </p>
            </Fact>
            <Fact title="祝日の日付">
              <ul className="list-disc space-y-1 pl-5 marker:text-red-500">
                {bankHolidays.map((day) => (
                  <li key={day.date}>
                    {formatDay(day.date)} {day.title}
                    {day.substitute ? "(振替休日)" : ""}
                  </li>
                ))}
              </ul>
              <p>銀行と役所は休みです。祝日の日付は gov.uk のデータから出しています。</p>
            </Fact>
          </ul>
        </XmasSection>

        <XmasSection n={n("basis")} id="basis" title="基準と出典">
          <div className="space-y-2 text-sm leading-relaxed text-body">
            <p>
              営業は各館の公式サイトに書かれていることだけを載せています。年末年始の扱いを公式に確かめられなかった館は、表に入れていません。年末の営業は12月にかけて出そろうので、出たものから足していきます。
            </p>
            <p>
              交通は TfL と National Rail の案内からです。
              {tflPublished
                ? `${year}年の運休と工事、時刻は、TfL と National Rail の${year}年の案内からです。毎年変わらない決まりは「例年」と書いています。`
                : railNotices.length > 0
                  ? `鉄道の運休と工事は${year}年の案内から、地下鉄とバスは${year}年の運行が発表されるまで、前の年の案内をもとに「例年」と書いています。`
                  : `${year}年の運行が発表されるまでは、前の年の案内をもとに「例年」と書いています。`}
            </p>
            <p className="font-semibold">最終確認: {formatFullDate(SEASON_CHECKED)}</p>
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
                    className="inline-flex items-center gap-1 text-link underline underline-offset-2"
                  >
                    {source.label}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </XmasSection>
      </div>

      <AdSenseUnit slot={AD_SLOTS.articleBottom} className="mt-12" />
    </div>
  );
}
