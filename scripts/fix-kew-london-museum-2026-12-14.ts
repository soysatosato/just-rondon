/**
 * 2026-12-14 の追加候補の調査で見つかった、古くなった本文を直す。
 *
 *   npx tsx scripts/fix-kew-london-museum-2026-12-14.ts           # 差分を表示するだけ
 *   npx tsx scripts/fix-kew-london-museum-2026-12-14.ts --apply   # 投入
 *
 * 冪等。直す前の文が見つからない行は飛ばして知らせる(並行セッションが先に
 * 直していた場合に上書きしないため)。同じ日の scripts/fix-data-2026-12-14.ts が
 * ロンドン・ミュージアムの開館時間・休み・入場の案内を直しているので、ここでは
 * その残り(開く前の言い回し、駅からの分数、夜の催し)だけを扱う。
 *
 * ------------------------------------------------------------------
 * 出典(すべて 2026-12-14 に確認)
 * ------------------------------------------------------------------
 * キュー・ガーデンのパーム・ハウス: 2027年2月に植物の運び出しのため閉まり、夏に
 *   空の状態で公開したあと、2027年秋から改修で全面的に閉まる。工事は3〜4年の見込み、
 *   費用は£6,600万。空の状態の公開の日程は追って発表。
 *   https://www.ianvisits.co.uk/articles/kew-gardens-to-offer-rare-visits-inside-its-emptied-palm-house-93064/
 *   https://www.itv.com/news/london/2026-10-06/kew-gardens-in-public-fundraising-plea-to-save-historic-palm-house
 *   kew.org は WebFetch に403を返すので読めていない。12月24・25日の休園は
 *   lib/christmas/closures.ts と同じ(kew.org の開園時間のページ)。
 * ロンドン・ミュージアム(スミスフィールド): 11/28 開館済み。日〜木 10〜18時・金土 10〜23時。
 *   ファリンドン駅から徒歩6分(バービカン6分、セント・ポール9分)。
 *   https://www.londonmuseum.org.uk/smithfield/visit/
 */

import "dotenv/config";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const APPLY = process.argv.includes("--apply");

let changed = 0;
let skipped = 0;

const renderMd = (md: string): string =>
  renderToStaticMarkup(React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, md));

/** 置き換え。from が無く to が既にあれば済み、どちらも無ければ飛ばす。 */
function replaceOnce(label: string, text: string | null, from: string, to: string): string | null {
  if (text == null) {
    skipped++;
    console.log(`\n△ 飛ばした: ${label}(本文が無い)`);
    return null;
  }
  // to が from を含む(文を足すだけの)置き換えもあるので、to があれば済みとみなす
  if (text.includes(to)) return null;
  if (!text.includes(from)) {
    skipped++;
    console.log(`\n△ 飛ばした: ${label}\n  見つからない: ${JSON.stringify(from)}`);
    return null;
  }
  console.log(`\n● ${label}\n  - ${JSON.stringify(from)}\n  + ${JSON.stringify(to)}`);
  return text.replace(from, to);
}

function assertBold(label: string, md: string) {
  if (md.includes("**") && renderMd(md).includes("**")) {
    throw new Error(`太字が描画されない: ${label}`);
  }
}

/* ------------------------------------------------------------------ */
/* キュー・ガーデン                                                      */
/* ------------------------------------------------------------------ */

const KEW = "kew-gardens-london";

const KEW_CLOSED_NOTE = "12月24・25日は休園。パーム・ハウスは2027年2月から改修で閉まる";

const KEW_STORY_FIXES: { id: number; from: string; to: string }[] = [
  {
    // practical「とにかく広い」: 雨の日の逃げ場にパーム・ハウスを数えていた
    id: 2671,
    from: "雨の日でも**パーム・ハウス、テンペレート・ハウス、プリンセス・オブ・ウェールズ温室**があるので、屋内だけで数時間過ごせます。",
    to: "雨の日は、**テンペレート・ハウスとプリンセス・オブ・ウェールズ温室**で屋内だけで数時間過ごせます。パーム・ハウスは2027年2月から改修で閉まるので、行く日によっては当てにできません。",
  },
  {
    // context「温室は、船を作る技術で建てられた」: パーム・ハウスの段落の後ろに、改修の予定を足す
    id: 2669,
    from: "中に入って見上げると、肋骨のような梁の並びが分かります。",
    to: "中に入って見上げると、肋骨のような梁の並びが分かります。\n\nそのパーム・ハウスは、2027年2月に植物を運び出すために閉まります。夏に中が空になった状態で一時的に公開したあと、秋から改修に入り、工事は3〜4年かかる見込みです。費用は£6,600万とされています。",
  },
];

const KEW_STEP_FIXES: { id: number; fromTitle: string; title: string; from: string; to: string }[] = [
  {
    id: 817,
    fromTitle: "パーム・ハウス",
    title: "パーム・ハウス(2027年2月から閉まる)",
    from: "内部は熱帯雨林の環境なので、眼鏡は確実に曇ります。",
    to: "内部は熱帯雨林の環境なので、眼鏡は確実に曇ります。2027年2月からは改修で閉まり、夏に中が空の状態で一時的に公開したあと、秋から3〜4年の工事に入ります。",
  },
  {
    id: 821,
    fromTitle: "季節で完全に別の場所になる",
    title: "季節で完全に別の場所になる",
    from: "屋外の見どころが少ない冬でも、パーム・ハウスとテンペレート・ハウスがあるので成立します。",
    to: "屋外の見どころが少ない冬でも、テンペレート・ハウスなどの温室があるので成立します(パーム・ハウスは2027年2月から改修で閉まります)。",
  },
];

async function fixKew() {
  const kew = await prisma.attraction.findUnique({
    where: { slug: KEW },
    select: { id: true, closedNote: true },
  });
  if (!kew) throw new Error(`${KEW} が無い`);

  if (kew.closedNote !== KEW_CLOSED_NOTE) {
    if (kew.closedNote !== null) {
      skipped++;
      console.log(`\n△ 飛ばした: ${KEW}.closedNote(今の値 ${JSON.stringify(kew.closedNote)})`);
    } else {
      console.log(`\n● ${KEW}.closedNote\n  - null\n  + ${JSON.stringify(KEW_CLOSED_NOTE)}`);
      changed++;
      if (APPLY) await prisma.attraction.update({ where: { id: kew.id }, data: { closedNote: KEW_CLOSED_NOTE } });
    }
  }

  for (const fix of KEW_STORY_FIXES) {
    const row = await prisma.attractionStory.findUnique({ where: { id: fix.id } });
    if (row && row.attractionId !== kew.id) throw new Error(`AttractionStory #${fix.id} が ${KEW} のものではない`);
    const next = replaceOnce(`AttractionStory #${fix.id} (${KEW} ${row?.kind})`, row?.body ?? null, fix.from, fix.to);
    if (next == null) continue;
    assertBold(`AttractionStory #${fix.id}`, next);
    changed++;
    if (APPLY) await prisma.attractionStory.update({ where: { id: fix.id }, data: { body: next } });
  }

  for (const fix of KEW_STEP_FIXES) {
    const row = await prisma.attractionVisitStep.findUnique({ where: { id: fix.id } });
    if (!row) {
      skipped++;
      console.log(`\n△ 飛ばした: AttractionVisitStep #${fix.id}(行が無い)`);
      continue;
    }
    if (row.attractionId !== kew.id) throw new Error(`AttractionVisitStep #${fix.id} が ${KEW} のものではない`);
    if (row.title !== fix.fromTitle && row.title !== fix.title) {
      skipped++;
      console.log(`\n△ 飛ばした: AttractionVisitStep #${fix.id}(見出しが ${JSON.stringify(row.title)})`);
      continue;
    }
    const next = replaceOnce(`AttractionVisitStep #${fix.id} (${KEW})`, row?.body ?? null, fix.from, fix.to);
    if (next == null && row?.title === fix.title) continue;
    if (row && row.title !== fix.title) console.log(`  見出し: ${row.title} → ${fix.title}`);
    assertBold(`AttractionVisitStep #${fix.id}`, next ?? row?.body ?? "");
    changed++;
    if (APPLY) {
      await prisma.attractionVisitStep.update({
        where: { id: fix.id },
        data: { title: fix.title, ...(next != null ? { body: next } : {}) },
      });
    }
  }
}

/* ------------------------------------------------------------------ */
/* ロンドン・ミュージアム(スミスフィールド)                              */
/* ------------------------------------------------------------------ */

const LM = "london-museum-smithfield";

async function fixLondonMuseum() {
  const attraction = await prisma.attraction.findUnique({
    where: { slug: LM },
    select: { id: true, summary: true, nearestStation: true },
  });
  const museum = await prisma.museum.findUnique({
    where: { slug: LM },
    select: { id: true, description: true, museumInfo: { select: { id: true, stationWalkingMinutes: true } } },
  });
  if (!attraction || !museum) throw new Error(`${LM} が無い`);

  // 観光スポット側
  const summary = replaceOnce(
    `Attraction ${LM}.summary`,
    attraction.summary,
    "改装して2026年11月28日に開く、",
    "改装して2026年11月28日に開いた、",
  );
  const station = replaceOnce(
    `Attraction ${LM}.nearestStation`,
    attraction.nearestStation,
    "Farringdon 徒歩4分",
    "Farringdon 徒歩6分",
  );
  if (summary != null || station != null) {
    changed++;
    if (APPLY) {
      await prisma.attraction.update({
        where: { id: attraction.id },
        data: { ...(summary != null ? { summary } : {}), ...(station != null ? { nearestStation: station } : {}) },
      });
    }
  }

  const trivia = await prisma.attractionStory.findUnique({ where: { id: 2885 } });
  if (trivia && trivia.attractionId !== attraction.id) throw new Error("AttractionStory #2885 が別のスポットのもの");
  let triviaBody = trivia?.body ?? null;
  const t1 = replaceOnce(
    `AttractionStory #2885 (${LM} trivia)`,
    triviaBody,
    "アンナ・パヴロワの「瀕死の白鳥」の衣装が並ぶ予定",
    "アンナ・パヴロワの「瀕死の白鳥」の衣装が並ぶ",
  );
  if (t1 != null) triviaBody = t1;
  const t2 = replaceOnce(
    `AttractionStory #2885 (${LM} trivia)`,
    triviaBody,
    "- 金曜と土曜は閉館後にDJの入る時間帯が用意される",
    "- 金曜と土曜は23時まで開いている",
  );
  if (t2 != null) triviaBody = t2;
  if (t1 != null || t2 != null) {
    assertBold("AttractionStory #2885", triviaBody!);
    changed++;
    if (APPLY) await prisma.attractionStory.update({ where: { id: 2885 }, data: { body: triviaBody! } });
  }

  // 美術館側
  const description = replaceOnce(
    `Museum ${LM}.description`,
    museum.description,
    "スミスフィールドの旧市場に移って開く。",
    "スミスフィールドの旧市場に移って開いた。",
  );
  if (description != null) {
    assertBold(`Museum ${LM}.description`, description);
    changed++;
    if (APPLY) await prisma.museum.update({ where: { id: museum.id }, data: { description } });
  }

  if (museum.museumInfo && museum.museumInfo.stationWalkingMinutes !== 6) {
    if (museum.museumInfo.stationWalkingMinutes !== 4) {
      skipped++;
      console.log(`\n△ 飛ばした: MuseumInfo ${LM}.stationWalkingMinutes(今の値 ${museum.museumInfo.stationWalkingMinutes})`);
    } else {
      console.log(`\n● MuseumInfo ${LM}.stationWalkingMinutes\n  - 4\n  + 6`);
      changed++;
      if (APPLY) {
        await prisma.museumInfo.update({ where: { id: museum.museumInfo.id }, data: { stationWalkingMinutes: 6 } });
      }
    }
  }

  const triv = await prisma.trivia.findMany({ where: { museumId: museum.id, content: { contains: "計画の前半" } } });
  for (const row of triv) {
    const next = replaceOnce(
      `Trivia ${row.id} (${row.title})`,
      row.content,
      "2026年に開くのは計画の前半です。",
      "2026年に開いたのは計画の前半です。",
    );
    if (next == null) continue;
    changed++;
    if (APPLY) await prisma.trivia.update({ where: { id: row.id }, data: { content: next } });
  }

  const step = await prisma.museumVisitStep.findUnique({ where: { id: 170 } });
  const STEP_OLD_TITLE = "金曜と土曜は夜の催しがある";
  const STEP_TITLE = "金曜と土曜は23時まで開いている";
  const STEP_BODY =
    "金曜と土曜は23時まで開いています。昼に展示を見て、夜にもう一度寄るという使い方ができる博物館です。夜の催しの中身は公式の予定表で確かめてください。";
  if (!step || step.museumId !== museum.id) {
    skipped++;
    console.log(`\n△ 飛ばした: MuseumVisitStep #170(行が無いか別の館)`);
  } else if (step.title === STEP_TITLE && step.body === STEP_BODY) {
    // 済み
  } else if (step.title !== STEP_OLD_TITLE) {
    skipped++;
    console.log(`\n△ 飛ばした: MuseumVisitStep #170(見出しが ${JSON.stringify(step.title)})`);
  } else {
    console.log(
      `\n● MuseumVisitStep #170 (${LM})\n  - ${JSON.stringify({ title: step.title, body: step.body })}\n  + ${JSON.stringify({ title: STEP_TITLE, body: STEP_BODY })}`,
    );
    changed++;
    if (APPLY) await prisma.museumVisitStep.update({ where: { id: 170 }, data: { title: STEP_TITLE, body: STEP_BODY } });
  }
}

async function main() {
  await fixKew();
  await fixLondonMuseum();
  console.log(`\n${APPLY ? "投入しました" : "差分のみ(--apply で投入)"}: 変更 ${changed} 件、飛ばした ${skipped} 件`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
