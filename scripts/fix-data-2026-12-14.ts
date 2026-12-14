/**
 * 2026-12-14 の点検(観光・ミュージカル・美術館)で見つかった誤りを直す。
 *
 *   npx tsx scripts/fix-data-2026-12-14.ts           # 差分を表示するだけ
 *   npx tsx scripts/fix-data-2026-12-14.ts --apply   # 投入
 *
 * 冪等。今の値が想定した「直す前の値」と違う行は飛ばして知らせる
 * (並行セッションが先に直していた場合に上書きしないため)。
 * 新しい本文には ** を使っていない(太字の描画崩れの心配がない)。
 *
 * ------------------------------------------------------------------
 * 出典(すべて 2026-12-14 に確認)
 * ------------------------------------------------------------------
 * ハンプトン・コート宮殿: 料金と冬の時間
 *   https://www.hrp.org.uk/hampton-court-palace/visit/tickets-and-prices/
 *     Winter Palace(2026/11/28〜2027/1/3)込み: 大人£33(オフピーク)/£36(ピーク)、
 *     子ども(5〜15)£16.50/£18。2027/1/6〜10/31: 大人£30/£33、子ども£15/£16.50、5歳未満無料
 *   https://www.hrp.org.uk/hampton-court-palace/whats-on/winter-palace/winter-palace-faqs/
 *     標準 10:00〜16:30、12/9〜11・16〜17・19〜30 は19:30まで、
 *     休み 11/30・12/1・7・8・14・15・24〜26
 * ロンドン塔: 冬の時間(11〜2月 火〜土 9:00/日月 10:00〜16:30、最終入場15:30)
 *   https://www.visitlondon.com/things-to-do/place/22249-hm-tower-of-london (HRP の掲載)
 *   休み 12/24〜26・1/1 は lib/christmas/closures.ts と同じ(HRP)
 * ロンドン・アイ: 1月の点検休業は約2週間(2026年は1/5〜18)。2027年の 1/11〜24 は販売各社の掲載
 *   https://www.londoneye.com/visitor-information/opening-times/
 *   https://www.attractiontickets.com/en/london-attraction-tickets/lastminutecom-london-eye-admission-ticket/lastminutecom-london-eye
 * ロンドン博物館(スミスフィールド): 11/28 開館済み。無料、予約は推奨(必須ではない)、
 *   日〜木 10〜18時・金土 10〜23時、12/24〜26 休み
 *   https://www.londonmuseum.org.uk/smithfield/visit/
 * ウィンザー城: 子ども(5〜17)前売り£16
 *   https://www.rct.uk/visit/windsor-castle
 *   https://www.windsor.gov.uk/things-to-do/windsor-castle-p43983
 * バッキンガム宮殿 2027: 大人(25歳以上)£35・子ども(5〜17)£17.50(前売り)
 *   https://www.visitlondon.com/things-to-do/event/27250576-buckingham-palace-tour-summer-opening
 *   公式(RCT)は 2027 の料金表がまだ読めない。2026 の大人前売りは£33 で、DB の£32 はそれより前の値
 * バンケティング・ハウス: 2026年の一般公開日は 12/20 が最後、2027年夏の公開は 7/24〜9/5
 *   https://www.hrp.org.uk/banqueting-house/whats-on/open-days/
 * アプスリー・ハウス: 見出し£11.8 と館の情報£15.9 が食い違っていた。English Heritage は
 *   日付で料金が変わり、公式ページは予約の画面でしか金額を出さない。2026年秋の掲載では
 *   当日の標準料金が大人£14.50(オンラインは15%引き)なので、両方を£14.50に揃える。
 *   https://trustquest.co.uk/locations/apsley-house
 *   https://planetwhitley.com/apsley-house-london-ticket-prices-opening-hours-visitor-tips/
 * ファッション&テキスタイル美術館: 大人(26歳以上)は寄付なし£11.50。館の情報の£10.50 は
 *   18〜25歳の料金だった
 *   https://fashiontextilemuseum.org/ticket-information/
 * ヘイワード・ギャラリー: いまはナン・ゴールディン展(2026/11/24〜2027/3/7)で大人£19。
 *   子どもの料金は出ていないので空にする(£9 はカプーア展の12〜16歳の料金)
 *   https://www.southbankcentre.co.uk/whats-on/nan-goldin-you-never-did-anything-wrong/
 *   https://southbank.london/news/get-7-50-tickets-to-hayward-gallerys-nan-goldin-exhibition-this-winter
 * ナショナル・ポートレート・ギャラリー: 開館は10:30
 *   https://www.npg.org.uk/assets/uploads/files/visit_npg-access-guide-oct23.pdf
 *   https://www.artfund.org/explore/museums-and-galleries/national-portrait-gallery/visitor-information
 * 大英図書館: 建物は 月〜木 9:30〜20:00・金 9:30〜18:00・土 9:30〜17:00・日 11:00〜17:00
 *   https://www.bl.uk/visit
 * ジャパン・ハウス(金 20:02)とホワイトチャペル・ギャラリー(金 11:01)は打ち間違い
 *   https://www.whitechapelgallery.org/visit/
 * ウィリアム・モリス・ギャラリー: 2026/10/3 に再開済み(未来形のままだった)
 *   https://www.theartnewspaper.com/2026/09/30/william-morris-gallery-reopens-after-major-rehang-restoration
 * ミュージカル2作: 要約が予約の締切を千秋楽のように書いていた(lib/musicals/runs.ts の注記どおり)
 *   https://officiallondontheatre.com/show/one-day-the-musical-111474125/
 *   https://www.londontheatre.co.uk/show/47801-the-choir-of-man
 */

import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const APPLY = process.argv.includes("--apply");

let changed = 0;
let skipped = 0;

function show(label: string, before: unknown, after: unknown) {
  console.log(`\n● ${label}\n  - ${JSON.stringify(before)}\n  + ${JSON.stringify(after)}`);
}

function skip(label: string, actual: unknown, expected: unknown) {
  skipped++;
  console.log(
    `\n△ 飛ばした: ${label}\n  今の値:   ${JSON.stringify(actual)}\n  想定:     ${JSON.stringify(expected)}`,
  );
}

/* ------------------------------------------------------------------ */
/* 観光スポット                                                         */
/* ------------------------------------------------------------------ */

type AttractionField =
  | "priceAdult"
  | "priceChild"
  | "openingHours"
  | "closedNote";

const ATTRACTION_FIXES: {
  slug: string;
  field: AttractionField;
  from: string | null;
  to: string | null;
}[] = [
  {
    slug: "hampton-court-palace",
    field: "priceAdult",
    from: "£28.00",
    to: "£33〜(2027年1月3日まで)/£30〜(1月6日から)",
  },
  {
    slug: "hampton-court-palace",
    field: "priceChild",
    from: "£14.00",
    to: "£16.50〜(2027年1月3日まで)/£15〜(1月6日から。5〜15歳、5歳未満は無料)",
  },
  {
    slug: "hampton-court-palace",
    field: "openingHours",
    from: "10:00〜17:30 (最終入場16:30)",
    to: "夏 10:00〜17:30(最終入場16:30) / 冬 10:00〜16:30(最終入場は日によって変わる)",
  },
  {
    slug: "hampton-court-palace",
    field: "closedNote",
    from: null,
    to: "2027年1月3日までの冬の催し(Winter Palace)の期間は、休みの日と19:30まで開く日がある(公式の日程で確認)。12月24〜26日は休み",
  },
  {
    slug: "tower-of-london",
    field: "openingHours",
    from: "9:00〜17:30 (最終入場16:30)",
    to: "3〜10月 火〜土 9:00〜17:30・日月 10:00〜17:30 / 11〜2月 火〜土 9:00〜16:30・日月 10:00〜16:30(最終入場は閉館の1時間前)",
  },
  {
    slug: "tower-of-london",
    field: "closedNote",
    from: null,
    to: "12月24〜26日と1月1日は休み",
  },
  {
    slug: "london-eye",
    field: "closedNote",
    from: "毎年1月いっぱいは点検のため休業",
    to: "毎年1月に2週間ほど、点検のため休む(2026年は1月5〜18日。2027年は1月11〜24日と販売各社が案内)。12月25日も休み",
  },
  {
    slug: "london-museum-smithfield",
    field: "openingHours",
    from: "2026年11月28日開館。日〜木 10:00〜18:00 / 金土 10:00〜23:00",
    to: "日〜木 10:00〜18:00 / 金土 10:00〜23:00",
  },
  {
    slug: "london-museum-smithfield",
    field: "closedNote",
    from: null,
    to: "12月24〜26日は休み",
  },
  {
    slug: "windsor-castle",
    field: "priceChild",
    from: "£15.5〜",
    to: "£16〜",
  },
  {
    slug: "buckingham-palace",
    field: "priceAdult",
    from: "£32〜",
    to: "£35〜(2027年・前売り)",
  },
  {
    slug: "buckingham-palace",
    field: "priceChild",
    from: "£5〜£17",
    to: "£17.50(5〜17歳・前売り。5歳未満は無料)",
  },
  {
    slug: "banqueting-house-london",
    field: "closedNote",
    from: "通年公開ではない（夏季公開と、日を限った公開日だけ）",
    to: "通年公開ではない(夏季公開と、日を限った公開日だけ)。2026年の一般公開日は12月20日(日)が最後で、次は2027年夏の公開(7月24日〜9月5日)の予定",
  },
];

async function fixAttractions() {
  for (const fix of ATTRACTION_FIXES) {
    const row = await prisma.attraction.findUnique({
      where: { slug: fix.slug },
      select: { id: true, [fix.field]: true },
    });
    const label = `Attraction ${fix.slug}.${fix.field}`;
    if (!row) {
      skip(label, "(行が無い)", fix.from);
      continue;
    }
    const current = (row as Record<string, unknown>)[fix.field] ?? null;
    if (current === fix.to) continue;
    if (current !== fix.from) {
      skip(label, current, fix.from);
      continue;
    }
    show(label, current, fix.to);
    changed++;
    if (APPLY) {
      await prisma.attraction.update({ where: { slug: fix.slug }, data: { [fix.field]: fix.to } });
    }
  }
}

/* ------------------------------------------------------------------ */
/* 美術館: 料金                                                         */
/* ------------------------------------------------------------------ */

const MUSEUM_PRICE_FIXES: { slug: string; from: number; to: number }[] = [
  { slug: "apsley-house", from: 11.8, to: 14.5 },
  { slug: "hayward-gallery", from: 22, to: 19 },
];

const MUSEUM_INFO_FIXES: {
  slug: string;
  field: "admissionFeeAdult" | "admissionFeeChild";
  from: number | null;
  to: number | null;
}[] = [
  { slug: "apsley-house", field: "admissionFeeAdult", from: 15.9, to: 14.5 },
  { slug: "fashion-and-textile-museum", field: "admissionFeeAdult", from: 10.5, to: 11.5 },
  { slug: "hayward-gallery", field: "admissionFeeAdult", from: 22, to: 19 },
  { slug: "hayward-gallery", field: "admissionFeeChild", from: 9, to: null },
];

async function museumId(slug: string): Promise<string | null> {
  const row = await prisma.museum.findUnique({ where: { slug }, select: { id: true } });
  return row?.id ?? null;
}

async function fixMuseumPrices() {
  for (const fix of MUSEUM_PRICE_FIXES) {
    const row = await prisma.museum.findUnique({ where: { slug: fix.slug }, select: { price: true } });
    const label = `Museum ${fix.slug}.price`;
    if (!row) {
      skip(label, "(行が無い)", fix.from);
      continue;
    }
    if (row.price === fix.to) continue;
    if (row.price !== fix.from) {
      skip(label, row.price, fix.from);
      continue;
    }
    show(label, row.price, fix.to);
    changed++;
    if (APPLY) await prisma.museum.update({ where: { slug: fix.slug }, data: { price: fix.to } });
  }

  for (const fix of MUSEUM_INFO_FIXES) {
    const id = await museumId(fix.slug);
    const label = `MuseumInfo ${fix.slug}.${fix.field}`;
    const row = id ? await prisma.museumInfo.findUnique({ where: { museumId: id } }) : null;
    if (!row) {
      skip(label, "(行が無い)", fix.from);
      continue;
    }
    const current = row[fix.field];
    if (current === fix.to) continue;
    if (current !== fix.from) {
      skip(label, current, fix.from);
      continue;
    }
    show(label, current, fix.to);
    changed++;
    if (APPLY) await prisma.museumInfo.update({ where: { museumId: id! }, data: { [fix.field]: fix.to } });
  }
}

/* ------------------------------------------------------------------ */
/* 美術館: 開館時間                                                     */
/* ------------------------------------------------------------------ */

const ALL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const HOURS_FIXES: {
  slug: string;
  day: string;
  from: [string, string];
  to: [string, string];
}[] = [
  ...ALL_DAYS.map((day) => ({
    slug: "national-portrait-gallery",
    day,
    from: ["10:00", day === "Friday" || day === "Saturday" ? "21:00" : "18:00"] as [string, string],
    to: ["10:30", day === "Friday" || day === "Saturday" ? "21:00" : "18:00"] as [string, string],
  })),
  { slug: "japan-house-london", day: "Friday", from: ["10:00", "20:02"], to: ["10:00", "20:00"] },
  { slug: "whitechapel-gallery", day: "Friday", from: ["11:01", "18:00"], to: ["11:00", "18:00"] },
  { slug: "british-library", day: "Monday", from: ["11:00", "17:00"], to: ["09:30", "20:00"] },
  { slug: "british-library", day: "Saturday", from: ["11:00", "17:00"], to: ["09:30", "17:00"] },
];

async function fixHours() {
  for (const fix of HOURS_FIXES) {
    const id = await museumId(fix.slug);
    const label = `OpeningHours ${fix.slug} ${fix.day}`;
    const row = id
      ? await prisma.openingHours.findUnique({
          where: { museumId_dayOfWeek: { museumId: id, dayOfWeek: fix.day } },
        })
      : null;
    if (!row) {
      skip(label, "(行が無い)", fix.from);
      continue;
    }
    const current: [string | null, string | null] = [row.openTime, row.closeTime];
    if (current[0] === fix.to[0] && current[1] === fix.to[1]) continue;
    if (current[0] !== fix.from[0] || current[1] !== fix.from[1]) {
      skip(label, current, fix.from);
      continue;
    }
    show(label, current, fix.to);
    changed++;
    if (APPLY) {
      await prisma.openingHours.update({
        where: { id: row.id },
        data: { openTime: fix.to[0], closeTime: fix.to[1] },
      });
    }
  }
}

/* ------------------------------------------------------------------ */
/* 美術館: 本文                                                         */
/* ------------------------------------------------------------------ */

const VISIT_STEP_FIXES: {
  id: number;
  slug: string;
  fromTitle: string;
  title: string;
  body: string;
}[] = [
  {
    id: 166,
    slug: "london-museum-smithfield",
    fromTitle: "開館は2026年11月28日。時間は公式で確かめる",
    title: "入場は無料。券を先に取っておくと確実",
    body: "2026年11月28日に開館しました。開くのは日曜から木曜が10時から18時、金曜と土曜は23時までで、12月24〜26日は休みです。常設展示は無料で、予約なしでも入れる場合がありますが、公式は確実に入るために無料の入場券を先に取っておくよう勧めています。開館から間もない時期は特に混みます。",
  },
  {
    id: 203,
    slug: "william-morris-gallery",
    fromTitle: "2026年10月3日に再開。月曜は休み",
    title: "2026年10月に再開。月曜は休み",
    body: "2026年は改修のため建物が閉まっていましたが、10月3日に再開しました。開くのは火曜から日曜の10時から17時で、月曜は閉まります。入館は無料です。",
  },
  {
    id: 173,
    slug: "hayward-gallery",
    fromTitle: "チケットは先に取っておく",
    title: "チケットは先に取っておく",
    body: "企画展は有料で、料金は展覧会ごとに変わります。2026年11月24日から2027年3月7日までのナン・ゴールディン展は大人£19です(同じ年のアニッシュ・カプーア展は大人£22、12〜16歳£9、12歳未満は無料でした)。人気の展覧会は週末から埋まるので、日にちが決まったら先に買っておくのが確実です。",
  },
];

const MORRIS_DESC_OLD = "2026年は再び改修のために閉館し、**10月3日**に再開する。";
const MORRIS_DESC_NEW = "2026年は再び改修のために閉館し、**10月3日**に再開した。";

async function fixMuseumText() {
  for (const fix of VISIT_STEP_FIXES) {
    const row = await prisma.museumVisitStep.findUnique({
      where: { id: fix.id },
      include: { museum: { select: { slug: true } } },
    });
    const label = `MuseumVisitStep #${fix.id} (${fix.slug})`;
    if (!row || row.museum.slug !== fix.slug) {
      skip(label, row ? row.museum.slug : "(行が無い)", fix.slug);
      continue;
    }
    if (row.title === fix.title && row.body === fix.body) continue;
    if (row.title !== fix.fromTitle) {
      skip(label, row.title, fix.fromTitle);
      continue;
    }
    show(label, { title: row.title, body: row.body }, { title: fix.title, body: fix.body });
    changed++;
    if (APPLY) {
      await prisma.museumVisitStep.update({
        where: { id: fix.id },
        data: { title: fix.title, body: fix.body },
      });
    }
  }

  const morris = await prisma.museum.findUnique({
    where: { slug: "william-morris-gallery" },
    select: { description: true },
  });
  const label = "Museum william-morris-gallery.description";
  if (!morris?.description) {
    skip(label, "(本文が無い)", MORRIS_DESC_OLD);
  } else if (morris.description.includes(MORRIS_DESC_NEW)) {
    // 済み
  } else if (!morris.description.includes(MORRIS_DESC_OLD)) {
    skip(label, "(置き換え前の文が見つからない)", MORRIS_DESC_OLD);
  } else {
    show(label, MORRIS_DESC_OLD, MORRIS_DESC_NEW);
    changed++;
    if (APPLY) {
      await prisma.museum.update({
        where: { slug: "william-morris-gallery" },
        data: { description: morris.description.replace(MORRIS_DESC_OLD, MORRIS_DESC_NEW) },
      });
    }
  }
}

/* ------------------------------------------------------------------ */
/* ミュージカル                                                         */
/* ------------------------------------------------------------------ */

const MUSICAL_SUMMARY_FIXES: { slug: string; from: string; to: string }[] = [
  {
    slug: "one-day-the-musical",
    from: "2026年11月17日開幕、2027年3月14日まで。",
    to: "2026年11月17日に開幕し、予約は2027年3月14日の公演まで受け付けています。",
  },
  {
    slug: "the-choir-of-man",
    from: "で上演します(2027年2月14日までの予定)。",
    to: "で上演中です(券は2027年3月7日の公演まで販売中)。",
  },
];

async function fixMusicals() {
  for (const fix of MUSICAL_SUMMARY_FIXES) {
    const row = await prisma.musical.findUnique({ where: { slug: fix.slug }, select: { summary: true } });
    const label = `Musical ${fix.slug}.summary`;
    if (!row) {
      skip(label, "(行が無い)", fix.from);
      continue;
    }
    if (row.summary.includes(fix.to)) continue;
    if (!row.summary.includes(fix.from)) {
      skip(label, "(置き換え前の文が見つからない)", fix.from);
      continue;
    }
    show(label, fix.from, fix.to);
    changed++;
    if (APPLY) {
      await prisma.musical.update({
        where: { slug: fix.slug },
        data: { summary: row.summary.replace(fix.from, fix.to) },
      });
    }
  }
}

async function main() {
  await fixAttractions();
  await fixMuseumPrices();
  await fixHours();
  await fixMuseumText();
  await fixMusicals();
  console.log(
    `\n${APPLY ? "投入しました" : "差分のみ(--apply で投入)"}: 変更 ${changed} 件、飛ばした ${skipped} 件`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
