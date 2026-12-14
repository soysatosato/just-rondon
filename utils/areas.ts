import db from "./db";
import type { AreaSlug } from "@/components/sightseeing/areas/areas";
import { attractionPagePath } from "@/lib/museum-attraction-pairs";
import {
  museumDurationText,
  museumPriceText,
  museumStationText,
} from "@/lib/museums/spot-facts";

/**
 * エリアに属するスポットの取得。
 *
 * 記事側にスポット名を直書きせず、必ずここを通すこと。
 * スポットが増減しても記事が古くならないようにするための唯一の入口。
 *
 * 並び順は mustSee → recommendLevel の順。エリアページを開いた読者は
 * 「この辺で外せないのはどれか」を最初に知りたいので、
 * 名前順やDB順ではなく重要度で並べる。
 *
 * 観光スポット(Attraction.area)に加えて、美術館の行しか無い館
 * (Museum.area。V&A など)も同じ形で返す。観光側と対になる館は
 * Museum.area を持たない約束なので(schema.prisma の Museum.area)、
 * 同じ館が2回並ぶことはない。リンク先は表ごとに違うので href に持たせ、
 * 表示側で URL を組み立てないこと。
 */

export type AreaSpot = {
  slug: string;
  /** 詳細ページ。観光スポットは attractionPagePath、美術館は /museums/<slug>。 */
  href: string;
  name: string;
  engName: string | null;
  tagline: string | null;
  image: string;
  category: string;
  mustSee: boolean;
  isFree: boolean;
  priceAdult: string | null;
  durationText: string | null;
  nearestStation: string | null;
  recommendLevel: number | null;
};

const SPOT_SELECT = {
  slug: true,
  name: true,
  engName: true,
  tagline: true,
  image: true,
  category: true,
  mustSee: true,
  isFree: true,
  priceAdult: true,
  durationText: true,
  nearestStation: true,
  recommendLevel: true,
} as const;

const MUSEUM_SELECT = {
  slug: true,
  name: true,
  engName: true,
  tagline: true,
  image: true,
  price: true,
  recommendLevel: true,
  museumInfo: {
    select: {
      recommendedDuration: true,
      nearestStation: true,
      stationWalkingMinutes: true,
    },
  },
} as const;

type AttractionSpotRow = Omit<AreaSpot, "href">;

function fromAttraction(row: AttractionSpotRow): AreaSpot {
  return { ...row, href: attractionPagePath(row.slug) };
}

function fromMuseum(row: {
  slug: string;
  name: string;
  engName: string | null;
  tagline: string | null;
  image: string;
  price: number;
  recommendLevel: number | null;
  museumInfo: {
    recommendedDuration: number | null;
    nearestStation: string | null;
    stationWalkingMinutes: number | null;
  } | null;
}): AreaSpot {
  return {
    slug: row.slug,
    href: `/museums/${row.slug}`,
    name: row.name,
    engName: row.engName,
    tagline: row.tagline,
    image: row.image,
    category: "museum",
    // 美術館の表には「必見」の印が無い。推測で立てない。
    mustSee: false,
    isFree: row.price === 0,
    priceAdult: museumPriceText(row.price),
    durationText: museumDurationText(row.museumInfo?.recommendedDuration),
    nearestStation: museumStationText(
      row.museumInfo?.nearestStation,
      row.museumInfo?.stationWalkingMinutes,
    ),
    recommendLevel: row.recommendLevel,
  };
}

function byImportance(a: AreaSpot, b: AreaSpot): number {
  return (
    Number(b.mustSee) - Number(a.mustSee) ||
    (b.recommendLevel ?? 0) - (a.recommendLevel ?? 0) ||
    a.name.localeCompare(b.name, "ja")
  );
}

export async function getAreaSpots(area: AreaSlug): Promise<AreaSpot[]> {
  const [attractions, museums] = await Promise.all([
    db.attraction.findMany({
      where: { area, isPublished: true },
      select: SPOT_SELECT,
    }),
    db.museum.findMany({ where: { area }, select: MUSEUM_SELECT }),
  ]);
  return [...attractions.map(fromAttraction), ...museums.map(fromMuseum)].sort(
    byImportance,
  );
}

/**
 * 全エリアのスポット件数。ハブのカードに「12スポット」と出すため。
 *
 * エリアごとに数えるとその数だけクエリが走るので、表ごとに1回の
 * groupBy で済ませて足し合わせる。
 */
export async function getAreaSpotCounts(): Promise<Record<string, number>> {
  const [attractions, museums] = await Promise.all([
    db.attraction.groupBy({
      by: ["area"],
      where: { area: { not: null }, isPublished: true },
      _count: true,
    }),
    db.museum.groupBy({
      by: ["area"],
      where: { area: { not: null } },
      _count: true,
    }),
  ]);

  const counts: Record<string, number> = {};
  for (const row of [...attractions, ...museums]) {
    if (row.area) counts[row.area] = (counts[row.area] ?? 0) + row._count;
  }
  return counts;
}

/**
 * 回遊ルートのステップから参照されるスポットをまとめて引く。
 *
 * ステップごとに1件ずつ引くとN+1になるので、記事が使う slug を
 * 一度に渡して Map で返す。DB に無い slug は Map に入らないだけで
 * エラーにしない——ルートには「バラ・マーケット」のように
 * まだ未登録の場所が混ざるため。
 *
 * 観光側に無い slug は美術館の表も探す(美術館の行しか無い館)。
 * 同じ slug が両方にあれば観光側が勝つ。
 */
export async function getSpotsBySlugs(
  slugs: string[],
): Promise<Map<string, AreaSpot>> {
  if (slugs.length === 0) return new Map();

  const rows = await db.attraction.findMany({
    where: { slug: { in: slugs }, isPublished: true },
    select: SPOT_SELECT,
  });
  const map = new Map(rows.map((r) => [r.slug, fromAttraction(r)]));

  const rest = slugs.filter((s) => !map.has(s));
  if (rest.length > 0) {
    const museums = await db.museum.findMany({
      where: { slug: { in: rest } },
      select: MUSEUM_SELECT,
    });
    for (const m of museums) map.set(m.slug, fromMuseum(m));
  }
  return map;
}
