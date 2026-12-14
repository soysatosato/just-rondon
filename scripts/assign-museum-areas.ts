/**
 * Museum.area を埋める(美術館の行しか無い館だけ)。
 *
 * 2026-12-14 に、V&A やウォレス・コレクションのように観光側(Attraction)に
 * 行が無い43館も、旅行プランとエリアガイドに出すことにした。観光側に行を
 * 足すと料金・開館時間を2か所に持つことになるので、エリアガイドのほうが
 * 美術館の表も読む(utils/areas.ts)。そのための街区がこの列。
 *
 * ★ 観光側と対になる館(lib/museum-attraction-pairs.js)には入れない。
 *   その館の街区は Attraction.area が持つ。ここに書くと止める。
 *
 * 割り方の考え方は scripts/assign-attraction-areas.ts と同じ: 座標から
 * 自動で決めず、「半日この辺りを歩く」に乗るかで手で割る。迷ったものは
 * 書かずに null のままにする。
 *
 * 実行: npx tsx scripts/assign-museum-areas.ts
 *      npx tsx scripts/assign-museum-areas.ts --dry
 */

import { PrismaClient } from "@prisma/client";
import { MUSEUM_ATTRACTION_PAIRS } from "../lib/museum-attraction-pairs";

const prisma = new PrismaClient();

/**
 * slug → エリア。components/sightseeing/areas/areas.ts の AreaSlug と一致させること。
 */
const ASSIGNMENTS: Record<string, string[]> = {
  westminster: [
    // トラファルガー広場の北側。ナショナル・ギャラリー(westminster)の裏口から入れる。
    "national-portrait-gallery",
    // チャリング・クロス駅の脇。広場から徒歩3分。
    "benjamin-franklin-house",
  ],
  soho: [
    // ブルームズベリー。大英博物館(soho)から徒歩で繋がる館。
    "charles-dickens-museum",
    "foundling-museum",
    "wellcome-collection",
    // リンカーンズ・イン・フィールズ。ソーン美術館(soho)と広場を挟んで向かい。
    "hunterian-museum",
  ],
  city: [
    "guildhall-art-gallery",
    "bank-of-england-museum",
    "london-mithraeum",
    // フリート・ストリートの路地。セント・ポール大聖堂へ東に歩ける。
    "dr-johnsons-house",
  ],
  southbank: [
    "hayward-gallery",
    // ロンドン・ブリッジ駅の南側。バラ・マーケット(southbank)から徒歩圏。
    "old-operating-theatre",
    "fashion-and-textile-museum",
    // ランベス宮殿(southbank)の隣の教会跡。
    "garden-museum",
  ],
  shoreditch: [
    "whitechapel-gallery",
    "museum-of-the-home",
    "dennis-severs-house",
    // ベスナル・グリーン。ヤング V&A(shoreditch)のすぐ近く。
    "vagina-museum",
    "victor-wynd-museum",
  ],
  greenwich: [
    // 記事(components/sightseeing/areas/content/greenwich.ts)の順路に入っている。
    "national-maritime-museum",
    "fan-museum",
  ],
  "south-kensington": [
    "victoria-and-albert-museum",
    // ケンジントン・ハイストリート側。ケンジントン宮殿から西へ歩ける。
    "design-museum",
    "japan-house-london",
    "leighton-house-museum",
    // ハイド・パークの南東の角。
    "apsley-house",
  ],
};

/**
 * 意図的に null のままにするもの(記録用)。
 *
 * - 大英図書館・ロンドン運河博物館(キングス・クロス)、シャーロック・ホームズ
 *   博物館・ウォレス・コレクション(メリルボーン)、ヘンデル・ヘンドリックス
 *   (メイフェア): 6+1エリアのどれからも歩いて外れる。キングス・クロス／
 *   メリルボーンのエリアを足すときにまとめて判断する。
 * - サーチ・ギャラリーと国立陸軍博物館(チェルシー): V&A から1km強南。
 *   チェルシーを足すなら一緒に。
 * - 郊外の館(ホーニマン、ダリッジ、英国空軍博物館、ウィリアム・モリス、
 *   ウィンブルドン、キーツ、フロイト、V&A イーストの2館、ドックランズ):
 *   単独で行って帰る目的地。
 */

async function main() {
  const dry = process.argv.includes("--dry");

  const slugToArea = new Map<string, string>();
  for (const [area, slugs] of Object.entries(ASSIGNMENTS)) {
    for (const slug of slugs) {
      if (slugToArea.has(slug)) throw new Error(`2エリアに重複: ${slug}`);
      slugToArea.set(slug, area);
    }
  }

  const paired = new Set(MUSEUM_ATTRACTION_PAIRS.map((p) => p.museumSlug));
  const pairedHere = [...slugToArea.keys()].filter((s) => paired.has(s));
  if (pairedHere.length > 0) {
    throw new Error(
      `観光側と対になる館は Attraction.area に書くこと: ${pairedHere.join(", ")}`,
    );
  }

  const all = await prisma.museum.findMany({
    select: { slug: true, area: true },
  });
  const known = new Set(all.map((m) => m.slug));
  const ghosts = [...slugToArea.keys()].filter((s) => !known.has(s));
  if (ghosts.length > 0) {
    throw new Error(`DBに存在しない slug: ${ghosts.join(", ")}`);
  }

  // 対になる館に area が残っていたら外す(エリアの一覧に2回並ぶため)。
  const stray = all.filter((m) => paired.has(m.slug) && m.area !== null);

  let updated = 0;
  for (const [slug, area] of slugToArea) {
    const current = all.find((m) => m.slug === slug);
    if (current?.area === area) continue;
    if (!dry) await prisma.museum.update({ where: { slug }, data: { area } });
    updated++;
  }
  for (const m of stray) {
    if (!dry) {
      await prisma.museum.update({ where: { slug: m.slug }, data: { area: null } });
    }
    updated++;
  }

  const counts = new Map<string, number>();
  for (const area of slugToArea.values()) {
    counts.set(area, (counts.get(area) ?? 0) + 1);
  }
  console.log(dry ? "=== dry run ===" : "=== 更新しました ===");
  for (const [area, n] of [...counts].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${area.padEnd(18)} ${n}館`);
  }
  if (stray.length > 0) {
    console.log(`  対になる館から外した: ${stray.map((m) => m.slug).join(", ")}`);
  }
  console.log(`更新対象: ${updated}件 / 全${all.length}館`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
