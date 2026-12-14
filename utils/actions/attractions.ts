import "server-only";

import db from "../db";
import { unstable_cache } from "next/cache";
import {
  KM_PER_LAT_DEG,
  KM_PER_LNG_DEG_LONDON,
  distanceKm,
} from "@/lib/sightseeing/geo";
import { publishedWhere } from "@/lib/publish-schedule";
import {
  PLAN_SPOT_SELECT,
  fetchMuseumPlanSpots,
  toPlanSpot,
} from "@/utils/plan-spots";
import { MUSEUM_ATTRACTION_PAIRS } from "@/lib/museum-attraction-pairs";

const getTotalCount = unstable_cache(
  async () => db.attraction.count({ where: { isPublished: true } }),
  ["attraction-total-count"],
  { revalidate: 60 * 60 * 24 }, // 24時間
);

export const fetchAttractions = async ({
  page = 1,
  limit = 10,
}: {
  page?: number;
  limit?: number;
} = {}) => {
  // 総件数
  const total = await getTotalCount();

  // ページごとの取得
  const attractions = await db.attraction.findMany({
    where: { isPublished: true },
    skip: (page - 1) * limit,
    take: limit,
    orderBy: [{ recommendLevel: "desc" }, { name: "asc" }],
  });

  return { attractions, total };
};

/**
 * 詳細ページの generateStaticParams 用。条件は fetchAttractionDetails と揃える。
 *
 * 美術館と対になる館は外す。ページの本体は /museums 側にあり、観光側の URL は
 * next.config.mjs で転送している。ここに残すと、転送されて誰も見ないページを
 * 事前に描き、sitemap にも旧 URL が載る(next-sitemap は事前生成したページを拾う)。
 */
export const fetchAttractionSlugs = async () => {
  return db.attraction.findMany({
    where: {
      isPublished: true,
      slug: { notIn: MUSEUM_ATTRACTION_PAIRS.map((p) => p.attractionSlug) },
    },
    select: { slug: true },
  });
};

export const fetchAttractionDetails = async (slug: string) => {
  const attraction = await db.attraction.findFirst({
    // 非公開(終了した期間限定の催し等)は詳細ページも出さない。
    where: { slug, isPublished: true },
    include: {
      // 読み物本文。AttractionSection の後継。
      stories: { orderBy: { displayOrder: "asc" } },
      // 入っているスポットにだけ「着いてからの歩き方」を出す。
      visitFlow: { orderBy: { displayOrder: "asc" } },
    },
  });
  return attraction;
};

/**
 * ロンドンパスの対象スポット。/sightseeing/passes の一覧に使う。
 *
 * 料金は返さない。Attraction.priceAdult は「大人£33、18〜24歳£21.50」の
 * ような散文で、記事側が使っている検証済みの数値
 * (lib/sightseeing/budget.ts の ADMISSIONS)と食い違う行がある。
 * 同じページに2つの値段を出すと、どちらを信じればいいか分からなくなる。
 * 一覧の役目は「対象かどうか」で、金額は各詳細ページに任せる。
 */
export const fetchLondonPassAttractions = async () => {
  return db.attraction.findMany({
    where: { isPublished: true, londonPass: true },
    select: {
      slug: true,
      name: true,
      category: true,
      londonPassNote: true,
    },
    orderBy: { name: "asc" },
  });
};

/**
 * このスポットが出てくるコラム。スポット詳細の末尾に出す。
 *
 * コラム側の fetchContentAttractions と同じ ContentAttraction を逆から引く。
 * Content にはコラム以外(british-english 等)も入っているので category で絞る。
 * 新しい順。
 */
export const fetchAttractionColumns = async (attractionId: string) => {
  const links = await db.contentAttraction.findMany({
    where: {
      attractionId,
      content: { category: "column", ...publishedWhere() },
    },
    orderBy: { content: { publishedAt: "desc" } },
    select: {
      content: {
        select: {
          id: true,
          slug: true,
          title: true,
          summary: true,
          image: true,
          seriesName: true,
        },
      },
    },
  });
  return links.map((l) => l.content);
};

function hashToUint32(input: string): number {
  let h = 2166136261; // FNV-1a 32-bit seed-ish
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const fetchRandomAttractionsByCategory = async (
  category: string,
  excludeSlug: string,
  limit = 3,
) => {
  const day = new Date().toISOString().slice(0, 10);
  const pivot = hashToUint32(`${day}|${category}`).toString(36);

  return db.attraction.findMany({
    where: {
      category,
      isPublished: true,
      slug: { not: excludeSlug, gte: pivot },
    },
    orderBy: { slug: "asc" },
    take: limit,
  });
};

/**
 * 同じ区分のほかのスポットを、閲覧の多い順に固定で返す。
 *
 * 観光スポットのページの末尾「ほかの◯◯のスポット」に使う。以前は
 * fetchRandomAttractionsByCategory で日替わりに2件出していたが、
 * 読むたびに違うものが出て、選ばれた理由を読者に説明できなかった。
 * 近隣の枠に出したものは呼び出し側で excludeSlugs に入れて外す。
 */
export const fetchPopularAttractionsByCategory = async (
  category: string,
  excludeSlugs: string[],
  limit = 6,
) => {
  return db.attraction.findMany({
    where: {
      category,
      isPublished: true,
      slug: { notIn: excludeSlugs },
    },
    select: { slug: true, name: true },
    orderBy: [{ views: "desc" }, { recommendLevel: "desc" }, { slug: "asc" }],
    take: limit,
  });
};

/**
 * 徒歩圏の近隣スポット。カテゴリー違いでも拾うのが狙いで、
 * 「ロンドン塔の次はタワーブリッジ」のような実際の回り方に沿った導線を作る。
 *
 * 距離は緯度経度から算出するだけで、area は触らない(area は手動付与の運用)。
 * Prisma で距離順に並べる手段がないため、緯度経度で粗く矩形に絞ってから
 * アプリ側で並べ替える。135件規模なので取得コストは問題にならない。
 */
const NEARBY_MAX_KM = 2.5;

/**
 * 「近くで一緒に回れる」に馴染まないスポット。
 *
 * 観光パスや市内を巡回するバスツアーは Attraction として登録されているが、
 * 特定の場所を指さないため、緯度経度が便宜的な一点でしかない。距離順に出すと
 * 「大英博物館の近く = ロンドンパス」のような無意味な案内になる。
 * スタジアムツアーのように実在の場所を持つ tour は除外しない。
 */
const NEARBY_EXCLUDED_SLUGS = new Set([
  "the-london-pass",
  "merlin-london-attractions-pass",
  "golden-pass-london",
  "hop-on-hop-off-bus-tour-london",
  "the-ghost-bus-tours",
  "the-total-london-experience-tour",
]);

export const fetchNearbyAttractions = async (
  origin: { lat: number; lng: number },
  excludeSlug: string,
  limit = 4,
) => {
  const latPad = NEARBY_MAX_KM / KM_PER_LAT_DEG;
  const lngPad = NEARBY_MAX_KM / KM_PER_LNG_DEG_LONDON;

  const candidates = await db.attraction.findMany({
    where: {
      isPublished: true,
      slug: { not: excludeSlug },
      lat: { gte: origin.lat - latPad, lte: origin.lat + latPad },
      lng: { gte: origin.lng - lngPad, lte: origin.lng + lngPad },
    },
    select: {
      slug: true,
      name: true,
      image: true,
      category: true,
      lat: true,
      lng: true,
      durationText: true,
      recommendLevel: true,
    },
  });

  // 中心部のスポットは徒歩圏に20件以上ある。純粋な距離順だと、数十m近いだけの
  // 小さなスポットが有名どころを押し出してしまうので、おすすめ度で少し補正する。
  // recommendLevel 1 につき 150m ぶん近いものとして扱う程度の弱い重み。
  const RECOMMEND_BONUS_KM = 0.15;

  return candidates
    .map((spot) => {
      const km = distanceKm(spot, origin);
      return {
        ...spot,
        distanceKm: km,
        // 表示は実距離、並べ替えだけスコアを使う。
        score: km - (spot.recommendLevel ?? 0) * RECOMMEND_BONUS_KM,
      };
    })
    .filter(
      (spot) =>
        spot.distanceKm <= NEARBY_MAX_KM &&
        !NEARBY_EXCLUDED_SLUGS.has(spot.slug),
    )
    .sort((a, b) => a.score - b.score)
    .slice(0, limit);
};

/**
 * 指定した slug のスポットを、渡された順序のまま返す。
 *
 * モデルコース記事の末尾に「この記事で紹介したスポット」を出すために使う。
 * 記事側の並び(本文の登場順)が意味を持つので、DB の返却順ではなく
 * 引数の順に並べ直す。該当しない slug は黙って捨てる。
 */
export const fetchAttractionsBySlugs = async (slugs: string[]) => {
  if (slugs.length === 0) return [];

  const found = await db.attraction.findMany({
    where: { slug: { in: slugs }, isPublished: true },
    select: {
      slug: true,
      name: true,
      image: true,
      durationText: true,
      priceAdult: true,
      isFree: true,
    },
  });

  const bySlug = new Map(found.map((spot) => [spot.slug, spot]));
  return slugs
    .map((slug) => bySlug.get(slug))
    .filter((spot): spot is NonNullable<typeof spot> => Boolean(spot));
};

/**
 * 入場無料のスポットをカテゴリー別にまとめる。/sightseeing/free 用。
 *
 * /sightseeing/all にも free フィルターはあるが、あちらは組み合わせ爆発を
 * 避けるため noindex にしてある。「ロンドン 観光 無料」で検索した人が
 * 着地できる静的なURLが無かったので、専用ページを用意している。
 */
export const fetchFreeAttractionsByCategory = unstable_cache(
  async () => {
    const free = await db.attraction.findMany({
      where: { isFree: true, isPublished: true },
      select: {
        slug: true,
        name: true,
        image: true,
        category: true,
        summary: true,
        tagline: true,
        durationText: true,
        nearestStation: true,
        recommendLevel: true,
      },
      orderBy: [{ recommendLevel: "desc" }, { name: "asc" }],
    });

    const groups = new Map<string, typeof free>();
    for (const spot of free) {
      const key = spot.category || "other";
      groups.set(key, [...(groups.get(key) ?? []), spot]);
    }

    // 件数の多いカテゴリーから見せる。同数ならカテゴリー名で安定させる。
    return [...groups.entries()]
      .map(([category, spots]) => ({ category, spots }))
      .sort(
        (a, b) =>
          b.spots.length - a.spots.length ||
          a.category.localeCompare(b.category),
      );
  },
  ["free-attractions-by-category"],
  { revalidate: 60 * 60 * 24 },
);

/**
 * /sightseeing/must-see の一覧。
 *
 * 一覧に出すのは写真・名前・要約と、料金/所要時間/最寄駅だけ。
 * select を書かずに行を丸ごと引くと markdown 本文まで読むことになるので、
 * 使う列だけを挙げる(fetchHomeRails / fetchSightseeingHub と同じ方針)。
 */
export const fetchMustSeeAttractions = unstable_cache(
  async () =>
    db.attraction.findMany({
      where: { mustSee: true, isPublished: true },
      select: {
        slug: true,
        name: true,
        engName: true,
        tagline: true,
        summary: true,
        image: true,
        priceAdult: true,
        durationText: true,
        nearestStation: true,
      },
      orderBy: { createdAt: "asc" },
    }),
  ["must-see-attractions"],
  { revalidate: 60 * 60 * 24 * 7 },
);

/**
 * /sightseeing/all 用。公開中の全件を一度に返す。
 *
 * 以前はここで page / limit / filters を受けてサーバー側で絞り、10件ずつ
 * 返していた。ただし総件数は
 *   page === 1 && Object.keys(filters).length === 0
 * のときしか取っておらず、呼び出し側は常に6キーのオブジェクトを渡すので
 * この条件は成立しない。totalCount は必ず 0 になり、Pagination が
 * totalPages 0 で何も描画せず、144件中10件までしか辿れなくなっていた。
 *
 * 絞り込みも並べ替えもクライアント側に移したので、ページ送りごと不要になった。
 * 144件ぶんカードに出す列だけを引く(本文は stories 側にあり、ここでは触らない)。
 */
export async function fetchAllAttractions() {
  return db.attraction.findMany({
    where: { isPublished: true },
    orderBy: [{ recommendLevel: "desc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      engName: true,
      slug: true,
      tagline: true,
      summary: true,
      image: true,
      category: true,
      area: true,
      recommendLevel: true,
      mustSee: true,
      isForKids: true,
      isFree: true,
      priceAdult: true,
      durationText: true,
      nearestStation: true,
      views: true,
      londonPass: true,
      londonPassNote: true,
    },
  });
}

/**
 * /plan 用。公開中の全件を、プランの計算に要る列だけ返す。
 *
 * fetchAllAttractions と分けているのは緯度経度と開館時間のため。
 * 一覧(/sightseeing/all)はカードに出さないので引いていないが、
 * プランはスポット間の距離と「その日に開いているか」を出すので要る。
 * 逆に tagline / summary はプランでは使わないので引かない。
 *
 * 寿命は詳細ページ(1時間)と揃えてある。以前は24時間で、公開を切り替えた
 * 翌日まで古い一覧が出ていた(2026-10-20 に伏せた催しが翌日も候補に残り、
 * 押すと404)。新しく載せたスポットのほうは、詳細ページから先に足せるのに
 * /plan の一覧には無い時間ができる。一覧に無い slug は /plan が
 * /api/plan/spots から引き直すので、ここが古くてもプランからは消えない。
 * 列と PlanSpot への直し方は utils/plan-spots.ts に置いてある。
 *
 * 美術館の行しか無い館(V&A など)も足して返す。並びは観光側と同じ
 * 「おすすめ度 → 名前」で、2つの表をまとめてから並べ直す。
 */
export const fetchPlanSpots = unstable_cache(
  async () => {
    const [rows, museums] = await Promise.all([
      db.attraction.findMany({
        where: { isPublished: true },
        select: PLAN_SPOT_SELECT,
      }),
      fetchMuseumPlanSpots(),
    ]);
    return [...rows.map(toPlanSpot), ...museums].sort(
      (a, b) =>
        (b.recommendLevel ?? 0) - (a.recommendLevel ?? 0) ||
        a.name.localeCompare(b.name, "ja"),
    );
  },
  ["plan-spots-v4"],
  { revalidate: 60 * 60, tags: ["plan-spots"] },
);
