import { fitTitle, truncateDescription, TITLE_MAX_LENGTH } from "@/lib/seo";
import { timeRouteForAttraction, timeRouteLabels } from "@/lib/time-routes";
import { spotKindProfile, type SpotKind } from "@/lib/sightseeing/spot-kind";

/**
 * 観光スポット詳細(/sightseeing/[slug])のタイトルと description を組み立てる。
 *
 * ここを本文とは別に持つ理由:
 * DB の summary は「〜は、〜に位置する〜です。」という百科事典型の紹介文で、
 * 読み物としては正しい一方、検索結果のスニペットとしては弱い。実際に
 * 検索されているのは「所要時間」「料金」「行き方」といった具体的な疑問で、
 * Attraction はそれらを durationText / priceAdult / nearestStation として
 * 構造化して持っている(145件中 durationText 120件・priceAdult 136件)。
 * 本文を書き換えずに、その事実だけをスニペット側へ寄せる。
 */

/** truncateDescription の既定値と揃える。日本語の検索結果はおおむねここで切られる。 */
const DESCRIPTION_MAX_LENGTH = 120;

/**
 * 事実の後ろに本文を続けるとき、これ未満しか残らないなら本文を諦める。
 * 半端に切られた数文字が続くくらいなら、事実だけで終わらせたほうが読める。
 */
const MIN_BODY_LENGTH = 20;

type AttractionMetaInput = {
  slug?: string;
  name: string;
  /** 渡されたときだけ、スポットの種類に合わせた語尾にする(spot-kind.ts)。 */
  category?: string;
  summary?: string | null;
  tagline?: string | null;
  durationText?: string | null;
  priceAdult?: string | null;
  nearestStation?: string | null;
  openingHours?: string | null;
  closedWeekdays?: number[];
  isFree?: boolean;
};

/**
 * 種類ごとのタイトルの語尾。長い順。null の種類は所要時間を軸にした既定の
 * 語尾(下の TITLE_SUFFIXES / durationSuffixes)を使う。
 *
 * 2026-11 に分けた理由(Search Console 2026-08-05〜11-01):
 * - マーケット・店は「営業時間」で探される。「レドンホールマーケット 営業時間」
 *   49表示、「キングスクロス駅 ハリーポッター 時間」54表示。
 *   所要時間「30分」を題に入れても、この問いには答えていない。
 * - 外から見る名所は「場所」「どこ」で探される。「アビーロード 場所 地図」
 *   「ハイドパーク どこ」。中に入らない場所の「所要時間5〜10分」は情報が薄い。
 * 券を買って入る場所・体験・ツアーは従来どおり。「ロンドン塔 所要時間」
 * 「ロンドンアイ 所要時間」はこの語尾で5〜10位に出ている。
 */
const KIND_TITLE_SUFFIXES: Partial<Record<SpotKind, string[]>> = {
  market: [
    "の営業時間・定休日・見どころ・行き方",
    "の営業時間・見どころ・行き方",
    "の営業時間と見どころ",
    "の営業時間",
    "とは",
  ],
  store: [
    "の営業時間・見どころ・行き方",
    "の営業時間と見どころ",
    "の営業時間",
    "とは",
  ],
  park: [
    "とは？見どころ・開園時間・行き方",
    "の見どころ・開園時間・行き方",
    "の見どころと開園時間",
    "の見どころ",
    "とは",
  ],
  landmark: [
    "とは？場所・見どころ・行き方",
    "の場所・見どころ・行き方",
    "の場所と見どころ",
    "の見どころ",
    "とは",
  ],
  event: [
    "の日程・チケット・行き方",
    "の日程とチケット",
    "の日程",
    "とは",
  ],
};

/** 0=月 〜 6=日。 */
const WEEKDAY_LABELS = ["月", "火", "水", "木", "金", "土", "日"];

/**
 * タイトルのサフィックス候補。長い順に渡し、収まるいちばん長いものが選ばれる。
 *
 * 旧実装は全145ページが実質3種類の語尾しか持たず、しかもその末尾
 * 「｜ロンドン観光ガイド」が全ページ共通だった。34文字しかない表示領域の
 * 9文字を、どのページでも同じで検索語にもならない文字列が占めていたことになる。
 *
 * 「とは？」を先頭に置くのは、実際に「クラレンスハウスとは」のような
 * クエリで表示されているため。疑問形は名前だけのクエリで来た人に対して
 * 「このページが答えを持っている」ことを示せる。
 */
const TITLE_SUFFIXES = [
  "とは？見どころ・所要時間・行き方",
  "とは？見どころと所要時間",
  "の見どころ・所要時間",
  "の見どころ",
  // 名前が長いスポット向けの最後の砦。これも入らなければ名前だけになる。
  "とは",
];

/**
 * 所要時間を持つスポット向けのサフィックス。
 *
 * 「30分」「2〜3時間」のような実データをタイトルに入れると、
 * 同じ語尾が並ぶ検索結果の中で唯一そのページだけが持つ情報になる。
 * durationText は原文の幅(「3時間〜」等)をそのまま保持しているので、
 * 数値へ丸めずに文字列のまま差し込む。
 */
function durationSuffixes(durationText: string) {
  return [
    `とは？所要時間${durationText}・見どころ・行き方`,
    `とは？所要時間${durationText}と見どころ`,
    `の所要時間${durationText}・見どころ`,
    `の所要時間${durationText}`,
  ];
}

/**
 * 手で書いたタイトルと description。ページに汎用の語尾では表せない
 * 固有の中身があるスポットだけに使う。
 *
 * 衛兵交代式は「衛兵交代 時間」「バッキンガム宮殿 衛兵交代 時間」で
 * 8〜11位に出ていながら、3か月でクリックが0だった(2026-10 時点)。
 * 検索した人が知りたいのは「何時に、どの日にやるか」で、ページ冒頭に
 * 今日から7日分の実施予定を出すようにしたので、それをタイトルで約束する。
 */
const META_OVERRIDES: Record<string, { title: string; description: string }> = {
  "changing-the-guard-buckingham-palace": {
    title: "衛兵交代式の時間と今週の実施日｜バッキンガム宮殿",
    description:
      "バッキンガム宮殿の衛兵交代式は11:00開始。毎日ではなく、実施日は公式の日程で決まります。今日から7日間の実施予定を公式カレンダーから1時間ごとに更新。観覧無料・所要45分、よく見える場所と着くべき時刻も。",
  },
};

/**
 * 時間別の回り方を題で約束するスポット(Attraction の slug)。
 *
 * 2026-12-06 の SEO 監査で変えた。これらは「◯◯ 所要時間」で6〜10位に
 * 出ていながら、90日(9/5〜12/3)で約410表示・9クリック(2.2%)だった。
 * 以前の題「大英博物館とは？所要時間2時間・見どころ・行き方」は答えの
 * 数字を題に書いてしまい、検索結果だけで用が済む。ページには持ち時間ごとの
 * 順路(lib/time-routes)があるので、数字ではなくそれを題で示す。
 *
 * 判定は 2027-01-04 の時点の28日で、同じ検索語群のクリック率が5%以上
 * (平均順位が今と±1位のとき)。平均順位が2位以上落ちたら、この一覧から
 * 外して元の題(durationSuffixes)に戻す。
 * 時間別の回り方を持つほかの4か所は、所要時間の検索が少ないので入れていない。
 */
const TIME_ROUTE_TITLE_SLUGS = new Set([
  "british-museum-london",
  "national-gallery-london",
  "natural-history-museum",
  "tate-modern",
  "science-museum",
  "tower-of-london",
]);

function timeRouteTitle(attraction: AttractionMetaInput): string | null {
  if (!attraction.slug || !TIME_ROUTE_TITLE_SLUGS.has(attraction.slug)) {
    return null;
  }
  const guide = timeRouteForAttraction(attraction.slug);
  if (!guide) return null;
  const labels = timeRouteLabels(guide);
  const title = fitTitle(attraction.name, [
    `の所要時間と回り方｜${labels}の順路`,
    `の所要時間と回り方｜${labels}`,
    "の所要時間と回り方",
  ]);
  // 1つも収まらなければ名前だけが返る。その場合は通常の題に任せる。
  return title === attraction.name ? null : title;
}

export function attractionTitle(attraction: AttractionMetaInput): string {
  const override = attraction.slug && META_OVERRIDES[attraction.slug];
  if (override) return override.title;

  const withRoutes = timeRouteTitle(attraction);
  if (withRoutes) return withRoutes;

  if (attraction.slug && attraction.category !== undefined) {
    const { kind } = spotKindProfile({
      slug: attraction.slug,
      category: attraction.category,
    });
    const suffixes = KIND_TITLE_SUFFIXES[kind];
    if (suffixes) return fitTitle(attraction.name, suffixes);
  }

  const duration = attraction.durationText?.trim();

  // 所要時間があればそれを優先する。収まらなければ通常のサフィックスへ落ちる。
  if (duration) {
    const withDuration = fitTitle(attraction.name, durationSuffixes(duration));
    // fitTitle は収まらないとき名前だけを返す。その場合は通常版を試す。
    if (withDuration !== attraction.name) return withDuration;
  }

  return fitTitle(attraction.name, TITLE_SUFFIXES);
}

/**
 * 事実を先頭に寄せた description を作る。
 *
 * 冒頭に「所要時間○○/料金○○/最寄り○○」を置き、そのあとに本文の summary を
 * 続ける。スニペットは先頭から表示されるため、読者が探している数字が
 * 最初の一目に入る。事実が1つも無いスポットでは、従来どおり summary だけを出す。
 */
export function attractionDescription(attraction: AttractionMetaInput): string {
  const override = attraction.slug && META_OVERRIDES[attraction.slug];
  if (override) return override.description;

  const kindFacts = kindDescriptionFacts(attraction);
  const facts: string[] = kindFacts ?? [];

  if (!kindFacts && attraction.durationText?.trim()) {
    facts.push(`所要時間${attraction.durationText.trim()}`);
  }

  // isFree のスポットは priceAdult も "無料" が入っているので二重に出さない。
  if (!kindFacts && attraction.priceAdult?.trim()) {
    facts.push(
      attraction.isFree ? "入場無料" : `料金${attraction.priceAdult.trim()}`
    );
  }

  if (!kindFacts && attraction.nearestStation?.trim()) {
    facts.push(attraction.nearestStation.trim());
  }

  // 時間別の回り方があるスポットは、その1文の答え(「名画に絞れば1時間、
  // …半日です。」)を本文の頭に置く。「◯◯ 所要時間」で来た人が探している
  // のは目安の数字だけでなく、持ち時間ごとに何が見られるかなので、
  // スニペットの段階でそれに答える。
  const timeRoute = attraction.slug
    ? timeRouteForAttraction(attraction.slug)
    : null;
  const summary = (attraction.summary ?? attraction.tagline ?? "").trim();
  const body = timeRoute ? `${timeRoute.answer}${summary}` : summary;

  if (facts.length === 0) {
    return truncateDescription(
      body || "ロンドン観光に役立つスポット情報を紹介します。"
    );
  }

  const head = `${facts.join("・")}。`;

  if (!body) return head;

  // 事実と本文を繋げてから truncateDescription に渡してはいけない。
  // あの関数は上限を超えると最後の「。」まで戻すので、事実部分の句点が
  // 唯一の句点になり、本文が丸ごと落ちて事実だけのスニペットになる。
  // 先に本文側だけを残り字数へ収め、そのあとで事実を前置きする。
  // truncateDescription は句点が見つからないとき末尾に「…」を足すので、
  // 戻り値が maxLength + 1 文字になり得る。その1文字ぶんを先に引いておく。
  const remaining = DESCRIPTION_MAX_LENGTH - head.length - 1;

  // 本文を入れる余地が無いほど事実が長い場合は、事実だけで返す。
  if (remaining < MIN_BODY_LENGTH) return head;

  return `${head}${truncateDescription(body, remaining)}`;
}

/**
 * 種類ごとに、スニペットの先頭へ寄せる事実を選ぶ。null は既定
 * (所要時間・料金・最寄駅)。
 *
 * マーケットと店は「いつ開いているか」、公園は開園時間と入園無料、
 * 外から見る名所は最寄駅を先に置く。検索されている問いの答えを
 * 一目目に入れるため(KIND_TITLE_SUFFIXES の注記)。
 */
function kindDescriptionFacts(attraction: AttractionMetaInput): string[] | null {
  if (!attraction.slug || attraction.category === undefined) return null;
  const profile = spotKindProfile({
    slug: attraction.slug,
    category: attraction.category,
  });
  const hours = attraction.openingHours?.trim();
  const station = attraction.nearestStation?.trim();
  const closed = attraction.closedWeekdays ?? [];
  const facts: string[] = [];

  switch (profile.kind) {
    case "market":
    case "store": {
      // 「営業時間は通路は常時開放…」のように、原文の書き出しによっては
      // 「は」が重なるので、欄名と値はコロンで区切る。
      if (hours) facts.push(`${profile.hoursLabel}：${hours}`);
      if (closed.length >= 4) {
        const open = WEEKDAY_LABELS.filter((_, i) => !closed.includes(i));
        facts.push(`開くのは${open.join("・")}曜だけ`);
      } else if (closed.length > 0) {
        facts.push(`${closed.map((d) => WEEKDAY_LABELS[d]).join("・")}曜は休み`);
      }
      if (station) facts.push(station);
      return facts;
    }
    case "park": {
      if (hours) facts.push(`開園${hours}`);
      if (attraction.isFree) facts.push("入園無料");
      if (station) facts.push(station);
      return facts;
    }
    case "landmark": {
      if (station) facts.push(station);
      if (attraction.durationText?.trim()) {
        facts.push(`見学の目安${attraction.durationText.trim()}`);
      }
      return facts;
    }
    default:
      return null;
  }
}

export { TITLE_MAX_LENGTH };
