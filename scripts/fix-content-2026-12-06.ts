/**
 * 2026-12-06 のコンテンツ監査(CON)で見つかった、表示中の誤り・ページ間の食い違い・
 * 宣伝調の言い回しを直す。
 *
 *   npx tsx scripts/fix-content-2026-12-06.ts           # 差分を表示＋太字の描画チェック
 *   npx tsx scripts/fix-content-2026-12-06.ts --apply   # 投入
 *
 * 冪等。置き換え前の文が見つからない行は飛ばして知らせる。
 *
 * ------------------------------------------------------------------
 * 1. 誤り
 * ------------------------------------------------------------------
 * ファントム・ピーク: 要約が「2026年12月4日に…開業します」のままで、知らせの帯は
 *   12/4 を過ぎて消えていた。公式は 12/6 時点で「Coming Soon」「will open on 12th
 *   February」。年は書かれていないが、10/30 の点検で公式 FAQ が 2027年2月12日と
 *   明記していた。料金は公式 FAQ の幅(日によって変わる、別に手数料5%)。
 *     https://www.phantompeak.com/stratford/
 *     https://www.phantompeak.com/tickets-prices/find-tickets/
 *       「between £39.90 and £65.10 for an adult or £29.40-£53.55 for those under 18」
 *
 * ケンジントン宮殿: 冬(11〜2月)は 10:00〜16:00。料金は時期で3段階。
 *   クイーンズ・ステート・アパートメントは2027年春まで閉鎖、キングズ・ギャラリーも
 *   屋根の修理で閉鎖。HRP は 403 なので公式ページの検索結果の写しで確かめた。
 *   大人£16・子ども£8(2026/11/25〜2027/1/3)、大人£13(1/6〜3/24)、大人£24.70
 *   (3/25〜11/7)。£16 は同じ期間の団体料金£14.80・£7.40(7.5%引き)とも計算が合う。
 *     https://www.hrp.org.uk/kensington-palace/visit/tickets-and-prices/
 *     https://www.hrp.org.uk/kensington-palace/visit/opening-and-closing-times/
 *
 * タワー・ブリッジ: £15.80/£7.90 は9月1日までの夏の料金。いまは大人£18.00、
 *   子ども(5〜15歳)£9.00、前売りは10%引き。
 *     https://www.towerbridge.org.uk/whats-on/entry-to-tower-bridge
 *
 * トッテナムのスタジアムツアー: 営業時間「7:00〜24:00」はツアーの時間ではない
 *   (Visit London の誤った掲載と同じ値)。公式は 403 で今の時間が読めないので、
 *   数字を書かない形にする。
 *
 * プラネタリウムの物語: 「11月2日からは…休館に入る」が未来形のまま。改修全体の
 *   完了(2028年春)と中庭の再開(2027年夏・券は1月発売)を足す。
 *     https://www.rmg.co.uk/royal-observatory/transformation
 *
 * 科学博物館: 休館メモ「2026年11月11日(水)は終日休館」は過ぎたので外す。
 *
 * ------------------------------------------------------------------
 * 2. ページ間の食い違い
 * ------------------------------------------------------------------
 * Event の4件を、クリスマス特集(lib/christmas、11/30 に公式で確認)と年中行事
 *   ガイドの値に揃える。サウスバンクの最終日は 1/3(South Bank London の案内)。
 *     https://southbank.london/whats-on/winter-market
 * ウィンター・ワンダーランドのスポットの営業時間に、12月の 11:00 開場の日を足す
 *   (lib/christmas/markets.ts の notes と同じ)。
 * チャーチル戦時執務室の子ども料金: 2026/9/2〜2027/3/31 は大人£34・子ども£17。
 *     https://www.iwm.org.uk/visits/churchill-war-rooms/booking
 *
 * ------------------------------------------------------------------
 * 3. 宣伝調の言い回し
 * ------------------------------------------------------------------
 * ミュージカル8作の要約・ひとこと、パディントンのタグライン、スポットの物語4件、
 * Event のキューの蘭の祭典。事実の言い方に置き換え、裏の取れない評判
 * (「リピーター率が高い」など)は外す。
 *   レ・ミゼラブルの英語版の初演は 1985年10月(バービカン)。
 *   クレイヴン・コテージのジョニー・ヘインズ・スタンドとコテージは1905年
 *   (アーチボルド・リーチ、ともに指定建造物)。ヴィクトリア朝ではない。
 */

import "dotenv/config";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const APPLY = process.argv.includes("--apply");

const renderMd = (md: string) =>
  renderToStaticMarkup(React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, md));

/* ------------------------------------------------------------------ */
/* 観光スポットの欄(プレーンテキスト。** は使わない)                   */
/* ------------------------------------------------------------------ */

type AttractionField =
  | "summary"
  | "tagline"
  | "openingHours"
  | "priceAdult"
  | "priceChild"
  | "closedNote";

/** 欄ごとの「置き換え」。old が null なら値をまるごと new にする(今の値を表示)。 */
const ATTRACTION_FIXES: {
  slug: string;
  field: AttractionField;
  old: string | null;
  new: string | null;
}[] = [
  {
    slug: "phantom-peak",
    field: "summary",
    old: "2026年12月4日に、ウェストフィールド・ストラットフォード・シティの新しい会場で開業します(公式)。",
    new: "ウェストフィールド・ストラットフォード・シティの新しい会場で、2027年2月12日に開業する予定です(公式)。",
  },
  { slug: "phantom-peak", field: "priceAdult", old: null, new: "£39.90〜£65.10(日によって変わる)" },
  { slug: "phantom-peak", field: "priceChild", old: null, new: "£29.40〜£53.55(18歳未満)" },
  {
    slug: "phantom-peak",
    field: "closedNote",
    old: null,
    new: "新会場は2027年2月12日に開業する予定で、それまでは入れない(公式)",
  },
  {
    slug: "kensington-palace",
    field: "openingHours",
    old: null,
    new: "3〜10月 10:00〜18:00 / 11〜2月 10:00〜16:00(最終入場は閉館の1時間前)",
  },
  {
    slug: "kensington-palace",
    field: "priceAdult",
    old: null,
    new: "£16(2027年1月3日まで)/£13(1月6日〜3月24日)/£24.70(3月25日から)",
  },
  {
    slug: "kensington-palace",
    field: "priceChild",
    old: null,
    new: "£8(2027年1月3日まで。それ以降は時期で変わる)",
  },
  { slug: "london-tower-bridge", field: "priceAdult", old: null, new: "£18(前売りは10%引き)" },
  { slug: "london-tower-bridge", field: "priceChild", old: null, new: "£9(5〜15歳。前売りは10%引き)" },
  {
    slug: "tottenham-hotspur-stadium-tour",
    field: "openingHours",
    old: null,
    new: "ツアーの時間は日によって変わる(試合と催しの日は休止。公式で確認)",
  },
  { slug: "science-museum", field: "closedNote", old: null, new: null },
  {
    slug: "hyde-park-winter-wonderland",
    field: "openingHours",
    old: null,
    new: "2026年11月19日〜2027年1月3日 10:00〜22:00(最終入場21:30。12月7〜11日・14〜18日・28日〜1月1日は11:00開場、25日は休み)",
  },
  { slug: "churchill-war-rooms", field: "priceChild", old: null, new: "£17〜" },
  {
    slug: "paddington-bear-experience",
    field: "tagline",
    old: null,
    new: "パディントンの物語の場面を歩いてめぐる体験施設",
  },
];

/* ------------------------------------------------------------------ */
/* 観光スポットの物語・行く前に(マークダウン)                           */
/* ------------------------------------------------------------------ */

/**
 * wholeBody: 本文まるごとの置き換え。元の本文は行末に改行用の半角スペース2つを
 * 持つが、このファイルでは消えるので、行末の空白を除いて突き合わせる。
 */
const STORY_FIXES: { id: number; old: string; new: string; wholeBody?: boolean }[] = [
  {
    id: 2799,
    old: "休館が発表された当時は2028年春の再開見込みと伝えられたが、2026年10月時点の公式の休館案内に再開の日付は出ていない。2026年11月2日からは、王立天文台の敷地全体も同じ改修で休館に入る。",
    new: "休館が発表された当時は2028年春の再開見込みと伝えられた。改修全体は2028年春に終わる予定だが、プラネタリウムの再開日は公式にはまだ出ていない(2026年12月時点)。2026年11月2日からは、王立天文台の敷地全体も同じ改修で休館している。",
  },
  {
    id: 2799,
    old: "本初子午線の標示がある天文台の中庭は、2026年11月2日から天文台と一緒に休館に入る。",
    new: "本初子午線の標示がある天文台の中庭も、2026年11月2日から休館している(2027年夏に再開の予定で、券は2027年1月発売)。",
  },
  {
    id: 2481,
    old: `- モノポリーは1935年に一般販売され、現在では100以上の国で愛される
  世界的ボードゲーム。
- Lifesized版は“ゲームの世界へ入る”をテーマに開発され、
  エスケープルーム設計や俳優演出を融合した新感覚のアトラクション。
- ボードは実際のモノポリーのルールを踏襲しているため、
  初心者でもスムーズに参加可能。
- ボードごとにチャレンジが全く異なるため、
  リピーター率が高いことでも知られる。

ロンドンの中心で、家族や友人と戦略・体力・運を競う、
唯一無二の没入型エンターテインメントです。`,
    new: `- モノポリーは1935年に一般販売が始まったボードゲームで、100以上の国で売られている。
- Lifesized版は「ゲームの世界に入る」をテーマに、脱出ゲームの仕掛けと俳優の演技を組み合わせたアトラクション。
- ボードは実際のモノポリーのルールに沿っているので、初めてでも参加しやすい。
- ボードごとにチャレンジの内容が違う。

家族や友人とチームを組み、戦略・体力・運を競う体験型の施設です。`,
    wholeBody: true,
  },
  {
    id: 2406,
    old: "テムズ川沿いに位置し、**英国らしいヴィクトリア様式の風情を残す唯一無二のスタジアム**です。",
    new: "テムズ川沿いに位置し、**1905年に建てられたスタンド(ジョニー・ヘインズ・スタンド)と、角に建つ「コテージ」がいまも使われている**スタジアムです。",
  },
  {
    id: 2515,
    old: "インスタ映え必至のエネルギッシュなプレイ空間。",
    new: "光るボールで埋まった大きなプール。",
  },
  {
    id: 2490,
    old: "ニューヨークをテーマにした贅沢な料理が",
    new: "ニューヨークをテーマにした料理が",
  },
];

const VISIT_STEP_FIX = {
  slug: "kensington-palace",
  oldTitle: "2026年は見られない区画がある",
  newTitle: "2027年春まで見られない区画がある",
  newBody:
    "クイーンズ・ステート・アパートメント(メアリー2世の部屋)は大規模な改修で閉まっていて、2027年春に再開する予定です。キングズ・ギャラリーも屋根の修理のため閉まっています。それまでは、キングズ・ステート・アパートメントの残りの部屋とヴィクトリア女王関連の展示が中心になります。",
};

/* ------------------------------------------------------------------ */
/* ミュージカル(プレーンテキスト)                                     */
/* ------------------------------------------------------------------ */

type MusicalField = "summary" | "tagline" | "blurb";

const MUSICAL_FIXES: { slug: string; field: MusicalField; old: string; new: string }[] = [
  {
    slug: "les-miserables",
    field: "summary",
    old: "愛と友情、赦しと希望を描いた壮大な舞台で、誰もが心動かされる感動作です。",
    new: "愛と友情、赦しと希望を描いた物語で、英語版は1985年にロンドンで初演されました。",
  },
  {
    slug: "the-book-of-mormon",
    field: "summary",
    old: "世界中で大ヒットしたブラックユーモア満載のミュージカル。",
    new: "『サウスパーク』の制作者らが手がけた、ブラックユーモアの効いたミュージカル。",
  },
  {
    slug: "my-neighbour-totoro",
    field: "blurb",
    old: "森の不思議な生き物と姉妹の心温まる冒険を体験しよう！",
    new: "森の不思議な生き物と姉妹の物語を、大きな人形を使って舞台にした作品。",
  },
  {
    slug: "titanique",
    field: "tagline",
    old: "あの映画が爆笑パロディに！",
    new: "映画『タイタニック』のパロディ・ミュージカル",
  },
  {
    slug: "titanique",
    field: "summary",
    old: "セリーヌ・ディオンの曲や豪華な演出を使い、観客を爆笑の渦に巻き込むエンターテイメント。原作ファンも楽しめるギャグ満載の舞台です。",
    new: "セリーヌ・ディオン(を演じる俳優)が語り手になり、映画『タイタニック』の筋を彼女の曲に乗せて笑いに変えるパロディです。映画を見ていると笑いどころが増えます。",
  },
  {
    slug: "titanique",
    field: "blurb",
    old: "映画の悲劇がここでは大笑いに！笑いと音楽の両方を楽しめる、ユニークな舞台体験。",
    new: "映画の悲劇を、セリーヌ・ディオンの歌で笑いに変えたパロディ。",
  },
  {
    slug: "come-alive",
    field: "blurb",
    old: "目を奪う演出と圧倒的パフォーマンスで、感動と興奮のショー体験。",
    new: "映画『グレイテスト・ショーマン』の歌で見せる、大きなテントの中のサーカス・ショー。",
  },
  {
    slug: "witness-for-the-prosecution",
    field: "blurb",
    old: "法廷で繰り広げられる緊迫のミステリー。驚きの結末に注目！",
    new: "カウンティ・ホール(旧ロンドン議会の庁舎)の議場を法廷に見立てた、アガサ・クリスティ原作の法廷劇。",
  },
  {
    slug: "the-choir-of-man",
    field: "tagline",
    old: "パブ×ミュージカルの融合！",
    new: "パブを舞台に9人の男たちが歌うショー",
  },
];

/* ------------------------------------------------------------------ */
/* Event                                                               */
/* ------------------------------------------------------------------ */

const EVENT_FIXES: {
  titleStartsWith: string;
  priceInfo?: string;
  endDate?: string;
  description?: { old: string; new: string };
}[] = [
  { titleStartsWith: "Southbank Centre Winter Market", endDate: "2027-01-03T00:00:00.000Z" },
  {
    titleStartsWith: "Christmas at Kew",
    priceInfo: "大人 £29.50〜£37 / 子ども(4〜15歳) £20〜£24(予約手数料£1込み。4歳未満無料)",
  },
  {
    titleStartsWith: "Hyde Park Winter Wonderland",
    priceInfo: "入場 £1〜£8.25(時間帯で変わる。予約手数料込み。アトラクションは別料金)",
  },
  {
    titleStartsWith: "New Year's Eve Fireworks",
    priceInfo: "£20〜£55(ロンドン在住者は割引。観覧エリアは事前予約制)",
  },
  {
    titleStartsWith: "Kew Gardens Orchid Festival",
    description: {
      old: "厳寒期の屋内で南国の華やかさを堪能できる人気イベント。",
      new: "冬のさなかに、温室の中で熱帯の蘭を見られる催し。",
    },
  },
];

/* ------------------------------------------------------------------ */

function check(): string[] {
  const bad: string[] = [];
  for (const f of STORY_FIXES) {
    f.new.split(/\n\n+/).forEach((p, i) => {
      if (p.includes("**") && renderMd(p).includes("**")) bad.push(`物語 ${f.id} 第${i + 1}段落`);
    });
  }
  const plain = [
    ...ATTRACTION_FIXES.map((f) => f.new ?? ""),
    ...MUSICAL_FIXES.map((f) => f.new),
    ...EVENT_FIXES.flatMap((f) => [f.priceInfo ?? "", f.description?.new ?? ""]),
    VISIT_STEP_FIX.newTitle,
    VISIT_STEP_FIX.newBody,
  ];
  for (const t of plain) if (t.includes("**")) bad.push(`プレーンテキスト欄に **: ${t.slice(0, 20)}…`);
  return bad;
}

async function fixAttractions() {
  for (const f of ATTRACTION_FIXES) {
    const a = await prisma.attraction.findUnique({ where: { slug: f.slug } });
    if (!a) throw new Error(`${f.slug} が無い`);
    const cur = a[f.field];
    let next: string | null;
    if (f.old === null) {
      next = f.new;
    } else if (cur?.includes(f.old)) {
      next = cur.replace(f.old, f.new ?? "");
    } else {
      console.log(`  ${f.slug}.${f.field}: 置き換え前の文が無い(直し済み?)`);
      continue;
    }
    if (cur === next) {
      console.log(`  ${f.slug}.${f.field}: 変更なし`);
      continue;
    }
    console.log(`${f.slug}.${f.field}\n  - ${cur}\n  + ${next}`);
    if (APPLY) await prisma.attraction.update({ where: { id: a.id }, data: { [f.field]: next } });
  }
}

async function fixStories() {
  for (const f of STORY_FIXES) {
    const s = await prisma.attractionStory.findUnique({ where: { id: f.id } });
    if (!s) throw new Error(`物語 ${f.id} が無い`);
    const trimEol = (t: string) => t.replace(/[ \t]+$/gm, "").trim();
    const matched = f.wholeBody ? trimEol(s.body) === trimEol(f.old) : s.body.includes(f.old);
    if (!matched) {
      console.log(`  物語 ${f.id}: 置き換え前の文が無い(直し済み?)`);
      continue;
    }
    console.log(`物語 ${f.id}: 「${f.old.slice(0, 30).replace(/\s+/g, " ")}…」を置き換え`);
    if (APPLY) {
      await prisma.attractionStory.update({
        where: { id: f.id },
        data: { body: f.wholeBody ? f.new : s.body.replace(f.old, f.new) },
      });
    }
  }
  const a = await prisma.attraction.findUnique({ where: { slug: VISIT_STEP_FIX.slug }, select: { id: true } });
  if (!a) throw new Error(`${VISIT_STEP_FIX.slug} が無い`);
  const step = await prisma.attractionVisitStep.findFirst({
    where: { attractionId: a.id, title: VISIT_STEP_FIX.oldTitle },
  });
  if (!step) {
    console.log("  ケンジントン宮殿の行く前に: 直し済み(または行が無い)");
    return;
  }
  console.log(`ケンジントン宮殿の行く前に「${step.title}」→「${VISIT_STEP_FIX.newTitle}」`);
  if (APPLY) {
    await prisma.attractionVisitStep.update({
      where: { id: step.id },
      data: { title: VISIT_STEP_FIX.newTitle, body: VISIT_STEP_FIX.newBody },
    });
  }
}

async function fixMusicals() {
  for (const f of MUSICAL_FIXES) {
    const m = await prisma.musical.findUnique({ where: { slug: f.slug } });
    if (!m) throw new Error(`${f.slug} が無い`);
    const cur = m[f.field] ?? "";
    if (!cur.includes(f.old)) {
      console.log(`  ${f.slug}.${f.field}: 置き換え前の文が無い(直し済み?)`);
      continue;
    }
    console.log(`${f.slug}.${f.field}\n  - ${f.old}\n  + ${f.new}`);
    if (APPLY) {
      await prisma.musical.update({ where: { id: m.id }, data: { [f.field]: cur.replace(f.old, f.new) } });
    }
  }
}

async function fixEvents() {
  for (const f of EVENT_FIXES) {
    const rows = await prisma.event.findMany({ where: { title: { startsWith: f.titleStartsWith } } });
    if (rows.length !== 1) throw new Error(`Event「${f.titleStartsWith}」が ${rows.length} 件`);
    const e = rows[0];
    const data: Record<string, unknown> = {};
    if (f.priceInfo && e.priceInfo !== f.priceInfo) {
      console.log(`Event ${f.titleStartsWith} priceInfo\n  - ${e.priceInfo}\n  + ${f.priceInfo}`);
      data.priceInfo = f.priceInfo;
    }
    if (f.endDate && e.endDate.toISOString() !== f.endDate) {
      console.log(`Event ${f.titleStartsWith} endDate ${e.endDate.toISOString()} → ${f.endDate}`);
      data.endDate = new Date(f.endDate);
    }
    if (f.description) {
      if (e.description.includes(f.description.old)) {
        console.log(`Event ${f.titleStartsWith} description: 「${f.description.old}」を置き換え`);
        data.description = e.description.replace(f.description.old, f.description.new);
      } else {
        console.log(`  Event ${f.titleStartsWith} description: 置き換え前の文が無い(直し済み?)`);
      }
    }
    if (Object.keys(data).length === 0) {
      console.log(`  Event ${f.titleStartsWith}: 変更なし`);
      continue;
    }
    if (APPLY) await prisma.event.update({ where: { id: e.id }, data });
  }
}

async function main() {
  const bad = check();
  if (bad.length) {
    console.error("太字の描画チェックで失敗:\n" + bad.join("\n"));
    process.exit(1);
  }
  console.log(APPLY ? "=== 投入 ===" : "=== dry run(--apply で投入) ===");
  await fixAttractions();
  await fixStories();
  await fixMusicals();
  await fixEvents();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
