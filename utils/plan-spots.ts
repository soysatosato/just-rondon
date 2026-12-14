import type { Prisma } from "@prisma/client";

import db from "@/utils/db";
import type { PlanSpot } from "@/lib/plan";
import { MUSEUM_ATTRACTION_PAIRS } from "@/lib/museum-attraction-pairs";
import {
  museumClosedWeekdays,
  museumDurationText,
  museumOpeningHoursText,
  museumPriceText,
  museumStationText,
} from "@/lib/museums/spot-facts";
import { nearestFareZone } from "@/lib/transport/fare-zones";

/**
 * 旅行プラン(/plan)の1行が要る列と、それを PlanSpot に直す処理。
 *
 * 一覧(utils/actions/attractions.ts の fetchPlanSpots)と、一覧に無い slug を
 * あとから引く /api/plan/spots の両方がここを通す。片方だけ列を足すと、
 * 一覧から来た行と API から来た行で出る情報が食い違う。
 *
 * 運賃ゾーンは座標から最寄り駅を引いて決める。駅の表はサーバーにだけ置き、
 * ブラウザにはゾーンの値だけを渡す(lib/transport/fare-zones.ts)。
 */
export const PLAN_SPOT_SELECT = {
  slug: true,
  name: true,
  engName: true,
  image: true,
  address: true,
  lat: true,
  lng: true,
  category: true,
  area: true,
  priceAdult: true,
  durationText: true,
  openingHours: true,
  closedWeekdays: true,
  closedDaysCheckedAt: true,
  nearestStation: true,
  isFree: true,
  mustSee: true,
  recommendLevel: true,
  londonPass: true,
  londonPassNote: true,
} satisfies Prisma.AttractionSelect;

type PlanSpotRow = Prisma.AttractionGetPayload<{
  select: typeof PLAN_SPOT_SELECT;
}>;

export function toPlanSpot(row: PlanSpotRow): PlanSpot {
  const { closedDaysCheckedAt, ...rest } = row;
  return {
    kind: "attraction",
    ...rest,
    closedDaysChecked: closedDaysCheckedAt !== null,
    fareZone:
      row.address && row.address !== "-" ? nearestFareZone(row).zone : null,
  };
}

/* ------------------------------------------------------------------ *
 * 美術館の行しか無い館
 *
 * V&A やウォレス・コレクションなど、観光側(Attraction)に行が無い館も
 * プランに入れられるようにする。観光側に行を足すと料金・開館時間を
 * 2か所に持つことになるので、プランのほうが美術館の表も読む。
 * 観光側と対になる館(lib/museum-attraction-pairs.js)は観光側の行で
 * 出るので、ここでは除く。
 * ------------------------------------------------------------------ */

const PAIRED_MUSEUM_SLUGS = MUSEUM_ATTRACTION_PAIRS.map((p) => p.museumSlug);

export const PLAN_MUSEUM_SELECT = {
  slug: true,
  name: true,
  engName: true,
  image: true,
  address: true,
  lat: true,
  lng: true,
  area: true,
  price: true,
  recommendLevel: true,
  museumInfo: {
    select: {
      recommendedDuration: true,
      nearestStation: true,
      stationWalkingMinutes: true,
    },
  },
  openingHours: {
    select: { dayOfWeek: true, openTime: true, closeTime: true },
  },
} satisfies Prisma.MuseumSelect;

type PlanMuseumRow = Prisma.MuseumGetPayload<{
  select: typeof PLAN_MUSEUM_SELECT;
}>;

export function museumToPlanSpot(row: PlanMuseumRow): PlanSpot {
  const closed = museumClosedWeekdays(row.openingHours);
  return {
    kind: "museum",
    slug: row.slug,
    name: row.name,
    engName: row.engName,
    image: row.image,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    category: "museum",
    area: row.area,
    priceAdult: museumPriceText(row.price),
    durationText: museumDurationText(row.museumInfo?.recommendedDuration),
    openingHours: museumOpeningHoursText(row.openingHours),
    closedWeekdays: closed.days,
    closedDaysChecked: closed.checked,
    nearestStation: museumStationText(
      row.museumInfo?.nearestStation,
      row.museumInfo?.stationWalkingMinutes,
    ),
    isFree: row.price === 0,
    // 美術館の表には「必見」の印もロンドンパスの対象かの列も無い。
    // 推測で立てず、印の無い行として出す。
    mustSee: false,
    recommendLevel: row.recommendLevel,
    londonPass: false,
    londonPassNote: null,
    fareZone: row.address ? nearestFareZone(row).zone : null,
  };
}

/**
 * 美術館の行しか無い館を PlanSpot で返す。slugs を渡すとその館だけ。
 *
 * 観光側と同じ slug の館は除く(観光側の行が勝つ)。2026-12 時点で
 * 衝突は無いが、プランは slug だけを保存するので、同じ slug が
 * 2つの行を指すと読み戻すたびに別の館になりうる。
 */
export async function fetchMuseumPlanSpots(
  slugs?: string[],
): Promise<PlanSpot[]> {
  const rows = await db.museum.findMany({
    where: {
      slug: slugs
        ? { in: slugs.filter((s) => !PAIRED_MUSEUM_SLUGS.includes(s)) }
        : { notIn: PAIRED_MUSEUM_SLUGS },
    },
    select: PLAN_MUSEUM_SELECT,
  });
  if (rows.length === 0) return [];

  const clashes = await db.attraction.findMany({
    where: { slug: { in: rows.map((r) => r.slug) } },
    select: { slug: true },
  });
  const taken = new Set(clashes.map((c) => c.slug));
  return rows.filter((r) => !taken.has(r.slug)).map(museumToPlanSpot);
}
