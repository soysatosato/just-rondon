// lib/features.js
//
// 季節の特集の登録表。特集を足すときは、ここに1件足して、ページを書く。
//
// 特集とは、季節をまたぐ複数のページを、日付で状態が変わるハブで束ねたもの。
// 1つの催しの実務を書く年中行事ガイド(lib/annual-events)や、その月の天気と
// 服装を書く月のガイド(lib/london-months)とは別物で、それらを部品として束ねる側。
//
// URL は年中行事ガイドと同じ形にそろえる。一覧は /events/features、
// 各特集のハブは /events/<slug>、特集だけのページは /events/<slug>/<子>。
// /events/<slug> は月のガイド(/events/december)と年中行事ガイドと名前を
// 共有するので、重なったらビルドで止める(assertNoFeatureSlugCollision)。
//
// ここを読むもの:
//   一覧のページ        app/(with-ads)/events/features/page.tsx
//   特集の中のタブ      components/features/FeatureSeriesNav.tsx
//   トップの季節の帯    components/home/SeasonFeatureBand.tsx(bandFrom〜bandTo)
//   今週のロンドン      app/(with-ads)/events/page.tsx(listFrom〜listTo)
//   メニュー            components/navbar/menu.ts
//   サイトマップ        next-sitemap.config.js(このファイルが CJS なのはそのため)
// パンくずの階層(components/navigation/tree.ts)は型で綴りを守っているので、
// 特集のハブはそちらにも手で足す。
//
// 期間は "MM-DD" で持ち、年をまたぐ(from が to より後)ことがある。
// 日付はロンドンの日付。

/**
 * @typedef {{ key: string; href: string; label: string }} FeatureTab
 *
 * @typedef {{
 *   slug: string;
 *   title: string;
 *   eyebrow: string;
 *   summary: string;
 *   usualPeriod: string;
 *   theme: "christmas" | "new-year";
 *   listFrom: string;
 *   listTo: string;
 *   bandFrom: string;
 *   bandTo: string;
 *   tabs: FeatureTab[];
 * }} Feature
 */

/** @type {Feature[]} */
const FEATURES = [
  {
    slug: "christmas",
    title: "ロンドンのクリスマス",
    eyebrow: "CHRISTMAS IN LONDON",
    summary:
      "灯りの点灯日、マーケットとリンクの会期、予約の要る催し、12月24日〜1月1日の交通と休館。滞在日を入れると、開いている所が分かります。",
    usualPeriod: "例年10月〜1月上旬",
    theme: "christmas",
    // 一覧で「いま開催中」に出す期間。灯りは十二夜(1月5日)まで。
    listFrom: "10-01",
    listTo: "01-06",
    // トップの帯。26日からは正月特集に譲る。
    bandFrom: "10-01",
    bandTo: "12-26",
    tabs: [
      { key: "hub", href: "/events/christmas", label: "特集トップ" },
      { key: "lights", href: "/sightseeing/christmas-lights", label: "イルミネーション" },
      { key: "markets", href: "/sightseeing/christmas-markets", label: "マーケット" },
      { key: "rinks", href: "/events/christmas#rinks", label: "スケートリンク" },
      { key: "shows", href: "/musicals/christmas-shows", label: "舞台" },
      { key: "days", href: "/events/christmas/christmas-day", label: "12月25日と年末年始" },
    ],
  },
  {
    slug: "new-year",
    title: "ロンドンのお正月",
    eyebrow: "NEW YEAR IN LONDON",
    summary:
      "日本へ年賀状を送る方法と期限、年越し花火と元日のパレード、大晦日と元日に開いている所。ロンドンで年を越す人のための特集です。",
    usualPeriod: "例年12月〜1月中旬",
    theme: "new-year",
    listFrom: "11-15",
    listTo: "01-15",
    bandFrom: "12-27",
    bandTo: "01-07",
    tabs: [
      { key: "hub", href: "/events/new-year", label: "特集トップ" },
      { key: "nengajo", href: "/events/new-year/nengajo", label: "日本へ年賀状" },
      { key: "fireworks", href: "/events/new-years-eve-fireworks", label: "年越し花火" },
      { key: "parade", href: "/events/new-years-day-parade", label: "元日のパレード" },
      { key: "hours", href: "/events/christmas/christmas-day#hours", label: "年末年始の営業" },
    ],
  },
];

/**
 * "MM-DD" の期間に、その日("YYYY-MM-DD")が入るか。年をまたぐ期間も扱う。
 *
 * @param {string} today
 * @param {string} from
 * @param {string} to
 * @returns {boolean}
 */
function inWindow(today, from, to) {
  const monthDay = today.slice(5);
  return from <= to
    ? monthDay >= from && monthDay <= to
    : monthDay >= from || monthDay <= to;
}

/**
 * @param {string} slug
 * @returns {Feature | null}
 */
function getFeature(slug) {
  return FEATURES.find((feature) => feature.slug === slug) || null;
}

/** @param {Feature} feature */
function featurePath(feature) {
  return `/events/${feature.slug}`;
}

/**
 * 一覧で「いま開催中」に出す特集。
 *
 * @param {string} today ロンドンの日付 "YYYY-MM-DD"
 * @returns {Feature[]}
 */
function currentFeatures(today) {
  return FEATURES.filter((feature) => inWindow(today, feature.listFrom, feature.listTo));
}

/**
 * トップの季節の帯に出す特集。期間が重ならないように登録してあるので、1件か0件。
 *
 * @param {string} today
 * @returns {Feature | null}
 */
function bandFeature(today) {
  return FEATURES.find((feature) => inWindow(today, feature.bandFrom, feature.bandTo)) || null;
}

/**
 * サイトマップに載せるパス。一覧、各ハブ、ハブの下の子ページ(#の無いもの)。
 * イルミネーションのように特集の外に住むページは、それぞれの区分が載せる。
 *
 * @returns {string[]}
 */
function featureSitemapPaths() {
  const paths = ["/events/features"];
  for (const feature of FEATURES) {
    const hub = featurePath(feature);
    paths.push(hub);
    for (const tab of feature.tabs) {
      if (tab.href.startsWith(`${hub}/`) && !tab.href.includes("#")) paths.push(tab.href);
    }
  }
  return paths;
}

/**
 * そのページを tabs に載せている特集とタブ。特集の外に住むページ(年中行事
 * ガイドなど)が、特集のタブの帯を出すかどうかを決めるのに使う。
 *
 * @param {string} href
 * @returns {{ feature: Feature; tab: FeatureTab } | null}
 */
function featureTabFor(href) {
  for (const feature of FEATURES) {
    const tab = feature.tabs.find((t) => t.href === href);
    if (tab) return { feature, tab };
  }
  return null;
}

/**
 * /events/<slug> を月のガイド・年中行事ガイドと共有しているので、名前が
 * 重なったら止める。重なると、固定のページの側が勝ち、もう一方が見えなくなる。
 *
 * @param {readonly string[]} otherSlugs
 */
function assertNoFeatureSlugCollision(otherSlugs) {
  const reserved = new Set(["features", "guides", "calendar", "week", "archive", ...otherSlugs]);
  for (const feature of FEATURES) {
    if (reserved.has(feature.slug)) {
      throw new Error(`特集の slug が /events の別のページと重なっています: ${feature.slug}`);
    }
  }
}

module.exports = {
  FEATURES,
  getFeature,
  featurePath,
  currentFeatures,
  bandFeature,
  featureSitemapPaths,
  featureTabFor,
  assertNoFeatureSlugCollision,
  inWindow,
};
