/**
 * 2026-11-23 の鮮度点検で見つかった、表示中の誤り2件を直す。
 *
 *   npx tsx scripts/fix-facts-2026-11-23.ts           # 差分を表示＋太字の描画チェック
 *   npx tsx scripts/fix-facts-2026-11-23.ts --apply   # 投入
 *
 * 冪等。置き換え前の文が見つからない行は飛ばして知らせる。
 *
 * ------------------------------------------------------------------
 * 1. ホーニマン博物館: 自然史の展示室が閉まっていることを書いていなかった
 * ------------------------------------------------------------------
 * 館の説明と見どころが「自然史の展示室の中央にセイウチの剥製」と、いま見られる
 * 書き方だった。展示室は2024年3月から改装(Nature + Love)で閉まっていて、
 * 2027年2月5日に「ネイチャー・ギャラリー」として開く。セイウチもそこに戻る。
 *   https://www.horniman.ac.uk/project/nature-love/
 *     「March 2024 – Natural History Gallery closes for refurbishment and redisplay」
 *     「5 February 2027 – Nature Gallery and Nature Discovery Den open」
 *     「keeping our famous walrus on open display」
 *   https://www.horniman.ac.uk/  「The Nature Gallery is closed for refurbishment.」
 *   https://www.horniman.ac.uk/event/walrus-returns/  「Friday 5 February 2027」
 *   https://www.horniman.ac.uk/plan-your-visit/ticket-information/
 *     「free to enter. There is a charge to visit the Aquarium, Butterfly House and our
 *      temporary exhibitions.」
 * あわせて豆知識の「1901年に寄贈、翌1902年に開館」を直す。今の建物は1901年に
 * 開き、同じ年に建物と収集品をロンドン州議会に寄贈している(館の説明の「1901年に
 * 今の建物が開いた」と食い違っていた)。
 *   https://en.wikipedia.org/wiki/Horniman_Museum
 *
 * ------------------------------------------------------------------
 * 2. The Choir of Man: 会場がマーブル・アーチの仮設劇場に移っていた
 * ------------------------------------------------------------------
 * DB はアーツ劇場(グレート・ニューポート・ストリート)・上演なしのままだった。
 * 2026-12-10 から、改修中のアーツ劇場の代わりにマーブル・アーチに建った仮設の
 * 劇場 The Arts at Marble Arch で上演する。上演時間も休憩込みの2時間5分に
 * 変わったので、本文の「90分」3か所を直す。
 *   https://officiallondontheatre.com/show/choir-of-man-tickets-111429032/
 *     「2 hours and 5 minutes, including interval」、10 Dec 2026 から、
 *     「currently scheduled to run until 14th February 2027」
 *   https://www.londontheatre.co.uk/show/47801-the-choir-of-man
 *     「Ages 10+」、券は 2027/3/7 まで販売(延長の可能性があるので終演日は書かない)
 *   https://www.londontheatredirect.com/news/the-choir-of-man-london-2026
 *   劇場: https://www.timeout.com/london/news/a-new-550-seat-theatre-is-set-to-open-next-to-londons-marble-arch-this-summer-012826
 *         (アーツ劇場の改修中の仮の会場、少なくとも2年)
 *         https://seatplan.com/london/news/arts-marble-arch-live/ (設計 Reed Watts)
 *   座標は郵便番号 W1H 7EJ の代表点(postcodes.io)。公演の案内が使う W1H 7DX は
 *   postcodes.io に無い。席数は 550〜594 と報道が割れているので入れない。
 * 開幕日は lib/musicals/runs.ts に opens として入れた(それまで「12/10開幕」と出る)。
 */

import "dotenv/config";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const APPLY = process.argv.includes("--apply");
const CHECKED = new Date("2026-11-23T12:00:00Z");

const renderMd = (md: string) =>
  renderToStaticMarkup(React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, md));

/* ------------------------------------------------------------------ */
/* ホーニマン                                                          */
/* ------------------------------------------------------------------ */

const HORNIMAN_DESC_OLD =
  "柱は3つある。世界各地の暮らしの道具を集めた人類学の展示、剥製や骨格を並べた自然史の展示、そして楽器のコレクション。自然史の展示室の中央には、ヴィクトリア朝に中身を詰めすぎて皮のしわが伸びきった**セイウチの剥製**が据えられていて、館の名物になっている。";
const HORNIMAN_DESC_NEW =
  "柱は3つある。世界各地の暮らしの道具を集めた人類学の展示、剥製や骨格を並べた自然史の展示、そして楽器のコレクション。このうち自然史の展示室は、**2024年3月から改装で閉まっている**。2027年2月5日に「ネイチャー・ギャラリー」として開き直し、ヴィクトリア朝に中身を詰めすぎて皮のしわが伸びきった**セイウチの剥製**も、館の名物としてその中央に戻ってくる。";

const WALRUS_OLD_LOCATION = "Natural History Gallery";
const WALRUS_NEW_LOCATION = "ネイチャー・ギャラリー(2027年2月5日に開室)";
const WALRUS_APPEND =
  "展示室は2024年3月から改装で閉まっていて、いまは見られません。2027年2月5日に開く新しいネイチャー・ギャラリーの中央に戻ります。";

const TRIVIA_OLD = "自宅が手狭になり、1901年に収集品ごと市民に寄贈。翌1902年に開館しています。";
const TRIVIA_NEW =
  "自宅が手狭になり、新しい建物を建てて1901年に開館。同じ年に、建物と敷地を収集品ごとロンドン州議会に寄贈しています。";
const TRIVIA2_OLD = "入場は無料（一部の企画展と水族館は有料）。";
const TRIVIA2_NEW = "入場は無料（企画展と水族館、バタフライ・ハウスは有料）。";

/* ------------------------------------------------------------------ */
/* The Choir of Man                                                    */
/* ------------------------------------------------------------------ */

const MARBLE_ARCH = {
  slug: "arts-at-marble-arch",
  name: "The Arts at Marble Arch",
  nameJa: "アーツ・アット・マーブル・アーチ",
  address: "Marble Arch, London W1H 7DX, UK",
  lat: 51.513682,
  lng: -0.159869,
  nearestStation: "Marble Arch (Central) 徒歩2分",
  capacity: null,
  operator: "アーツ劇場",
  intro: `オックスフォード・ストリートの西の端、マーブル・アーチの脇に2026年夏に建った**仮設の劇場**です。レスター・スクエア近くのアーツ劇場(グレート・ニューポート・ストリート)が改修で閉まっているあいだの代わりの会場で、少なくとも2年ほど使われる予定です。

券の販売では「The Arts at Marble Arch Powered by TodayTix」という名前で案内されることがあります。中心部の古い劇場とは違って、建物そのものは新しく簡素な造りです。`,
  seatingNotes: null,
  visitNotes: `- 最寄りはセントラル線のマーブル・アーチ駅で、出てすぐです。道の向かいがハイド・パークになります。
- オックスフォード・ストリートの西の端にあたるので、買い物のあとにそのまま入れます。
- 中心部の劇場街(コヴェント・ガーデンやソーホー)からは離れています。終演後に劇場街で食事をするなら、地下鉄かバスで移動します。`,
};

const CHOIR_TEXT_FIXES: { field: "storyHook" | "storyEnding"; old: string; new: string }[] = [
  {
    field: "storyHook",
    old: "賑やかに歌って踊る90分の合間に、その話が数回だけ挟まる。",
    new: "賑やかに歌って踊るひと晩の合間に、その話が数回だけ挟まる。",
  },
  {
    field: "storyEnding",
    old: "物語がないぶん、この90分で積み上がったのは",
    new: "物語がないぶん、この一晩で積み上がったのは",
  },
];
const CHOIR_APPEAL_OLD = "タップダンスまでが90分に詰め込まれています。";
const CHOIR_APPEAL_NEW = "タップダンスまでが、休憩をはさむ約2時間に詰め込まれています。";
const CHOIR_SUMMARY =
  "イギリスのパブ文化を舞台にした音楽と笑いのショー。観客も一緒に歌って踊ることができ、まるでパブにいるような一体感を味わえます。2026年12月10日から、マーブル・アーチの仮設劇場 The Arts at Marble Arch で上演します(2027年2月14日までの予定)。";

/* ------------------------------------------------------------------ */

function check(): string[] {
  const bad: string[] = [];
  for (const [name, md] of [
    ["ホーニマン description", HORNIMAN_DESC_NEW],
    ["劇場 intro", MARBLE_ARCH.intro],
    ["劇場 visitNotes", MARBLE_ARCH.visitNotes],
  ] as const) {
    md.split(/\n\n+/).forEach((p, i) => {
      if (p.includes("**") && renderMd(p).includes("**")) bad.push(`${name} 第${i + 1}段落`);
    });
  }
  for (const t of [WALRUS_APPEND, TRIVIA_NEW, TRIVIA2_NEW, CHOIR_APPEAL_NEW, CHOIR_SUMMARY]) {
    if (t.includes("**")) bad.push(`プレーンテキスト欄に **: ${t.slice(0, 20)}…`);
  }
  return bad;
}

async function fixHorniman() {
  const museum = await prisma.museum.findUnique({
    where: { slug: "horniman-museum" },
    select: { id: true, description: true },
  });
  if (!museum) throw new Error("horniman-museum が無い");

  const description = museum.description ?? "";
  if (description.includes(HORNIMAN_DESC_OLD)) {
    console.log("ホーニマン: 館の説明の第2段落を書き換え");
    if (APPLY) {
      await prisma.museum.update({
        where: { id: museum.id },
        data: { description: description.replace(HORNIMAN_DESC_OLD, HORNIMAN_DESC_NEW) },
      });
    }
  } else {
    console.log("ホーニマン: 館の説明は書き換え済み(または元の文が無い)");
  }

  const walrus = await prisma.highlight.findFirst({
    where: { museumId: museum.id, title: "詰めすぎのセイウチ" },
  });
  if (walrus && !walrus.body.includes(WALRUS_APPEND)) {
    console.log("ホーニマン: 見どころ「詰めすぎのセイウチ」に閉室中を追記");
    if (APPLY) {
      await prisma.highlight.update({
        where: { id: walrus.id },
        data: {
          body: `${walrus.body}${WALRUS_APPEND}`,
          location: walrus.location === WALRUS_OLD_LOCATION ? WALRUS_NEW_LOCATION : walrus.location,
        },
      });
    }
  } else {
    console.log("ホーニマン: 見どころは追記済み(または行が無い)");
  }

  const trivia = await prisma.trivia.findMany({ where: { museumId: museum.id } });
  for (const t of trivia) {
    let content = t.content;
    if (content.includes(TRIVIA_OLD)) content = content.replace(TRIVIA_OLD, TRIVIA_NEW);
    if (content.includes(TRIVIA2_OLD)) content = content.replace(TRIVIA2_OLD, TRIVIA2_NEW);
    if (content !== t.content) {
      console.log(`ホーニマン: 豆知識「${t.title}」を直す`);
      if (APPLY) await prisma.trivia.update({ where: { id: t.id }, data: { content } });
    }
  }
}

async function fixChoirOfMan() {
  const { slug, ...theatreData } = MARBLE_ARCH;
  const exists = await prisma.theatre.findUnique({ where: { slug }, select: { id: true } });
  console.log(`劇場 ${MARBLE_ARCH.name}: ${exists ? "更新" : "新規"}`);
  let theatreId = exists?.id;
  if (APPLY) {
    const t = await prisma.theatre.upsert({
      where: { slug },
      create: { slug, ...theatreData, lastVerifiedAt: CHECKED },
      update: { ...theatreData, lastVerifiedAt: CHECKED },
      select: { id: true },
    });
    theatreId = t.id;
  }

  const m = await prisma.musical.findUnique({ where: { slug: "the-choir-of-man" } });
  if (!m) throw new Error("the-choir-of-man が無い");
  const data: Record<string, unknown> = {
    theatreName: MARBLE_ARCH.name,
    address: MARBLE_ARCH.address,
    lat: MARBLE_ARCH.lat,
    lng: MARBLE_ARCH.lng,
    isOnShow: true,
    runtimeMinutes: 125,
    // 休憩があることは公式に書かれているが、長さは書かれていない。
    intervalMinutes: null,
    minAgeGuidance: 10,
    summary: CHOIR_SUMMARY,
    lastVerifiedAt: CHECKED,
    factsVerifiedAt: CHECKED,
  };
  if (theatreId) data.theatreId = theatreId;
  for (const f of CHOIR_TEXT_FIXES) {
    const cur = m[f.field] ?? "";
    if (cur.includes(f.old)) data[f.field] = cur.replace(f.old, f.new);
    else console.log(`  (${f.field} の「90分」は書き換え済み)`);
  }
  const appeals = JSON.stringify(m.appeals ?? []);
  if (appeals.includes(CHOIR_APPEAL_OLD)) {
    data.appeals = JSON.parse(appeals.replace(CHOIR_APPEAL_OLD, CHOIR_APPEAL_NEW));
  }
  console.log(
    `The Choir of Man: ${m.theatreName} → ${MARBLE_ARCH.name} / 上演中に / ` +
      `${m.runtimeMinutes}分 → 125分(休憩込み) / ${m.minAgeGuidance}歳 → 10歳 / ` +
      `本文の直し ${Object.keys(data).filter((k) => ["storyHook", "storyEnding", "appeals"].includes(k)).join("・") || "なし"}`,
  );
  if (APPLY) await prisma.musical.update({ where: { id: m.id }, data });
}

async function main() {
  const bad = check();
  if (bad.length) {
    bad.forEach((b) => console.error(`✗ ${b}`));
    process.exit(1);
  }
  console.log(APPLY ? "== 投入 ==" : "== ドライラン(--apply で投入) ==");
  await fixHorniman();
  await fixChoirOfMan();
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
