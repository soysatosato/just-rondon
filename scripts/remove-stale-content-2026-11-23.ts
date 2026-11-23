/**
 * どこにも表示されていない古いコンテンツを DB から消す(2026-11-23)。
 *
 *   npx tsx scripts/remove-stale-content-2026-11-23.ts           # 消す行を数えるだけ
 *   npx tsx scripts/remove-stale-content-2026-11-23.ts --apply   # 消す
 *
 * 実行の前に必ず backup-db を取ること(消した行はバックアップにしか残らない)。
 *
 * 1. 2026年の月別イベント記事(Content.category = "london-events-2026")の節
 *    月のページ(/events/<月>)は Event テーブルとコードの月ガイドを読み、
 *    この行から借りるのは mainText(導入文、fetchMonthIntroFallback)だけ。
 *    節(ContentSection)はどこからも読まれていないのに、「開催日：2026年11月6日
 *    (予定・例年の時期を基に推定)」のような過ぎた推定の日付が残っていた。
 *    Content の行そのものは導入文に使うので残す。
 *    2025年の行(london-events-2025)は /events/archive/2025 の転送の説明どおり残す。
 *
 * 2. DB の ETA 記事(Content.slug = "eta-uk-visa-guide"、category = "travel")
 *    ETA のページはコード(components/sightseeing/guides/eta/content.ts、
 *    /sightseeing/eta-uk-visa-guide)が描いていて、この行は読まれていない。
 *    「2025年後半にはEU市民も対象に追加されます」と古いまま残っていた。
 *    sitemap-articles も読み物の category しか読まないので、消しても URL は変わらない。
 *    ContentSection・ContentAttraction は onDelete: Cascade で一緒に消える。
 *
 * 旧 AttractionSection 表は、この スクリプトではなく
 * prisma/migrations/20261123000000_drop_attraction_section で表ごと消す。
 */
import "dotenv/config";
import db from "../utils/db";

const APPLY = process.argv.includes("--apply");

async function main() {
  const monthly = await db.content.findMany({
    where: { category: "london-events-2026" },
    select: { id: true, slug: true, _count: { select: { sections: true } } },
    orderBy: { slug: "asc" },
  });
  const sectionCount = monthly.reduce((n, c) => n + c._count.sections, 0);
  console.log(`1. london-events-2026 の節: ${monthly.length}行の記事に ${sectionCount}節`);
  for (const c of monthly) console.log(`   ${c.slug}: ${c._count.sections}節`);

  // Content.slug は一意ではないので、category まで指定して1行に絞る。
  const etaRows = await db.content.count({ where: { slug: "eta-uk-visa-guide" } });
  if (etaRows > 1) throw new Error(`eta-uk-visa-guide が ${etaRows} 行ある。先に確かめる`);
  const eta = await db.content.findFirst({
    where: { slug: "eta-uk-visa-guide" },
    select: {
      id: true,
      category: true,
      _count: { select: { sections: true, attractionLinks: true, instagramPosts: true } },
    },
  });
  if (eta && eta.category !== "travel") {
    throw new Error(`eta-uk-visa-guide の category が travel ではない(${eta.category})。読み物になっていないか確かめる`);
  }
  if (eta && eta._count.instagramPosts > 0) {
    throw new Error("eta-uk-visa-guide を元にした Instagram の投稿がある。先に確かめる");
  }
  console.log(
    eta
      ? `2. eta-uk-visa-guide: 記事1行(節 ${eta._count.sections}、スポットの紐づけ ${eta._count.attractionLinks})`
      : "2. eta-uk-visa-guide: 消し済み",
  );

  if (!APPLY) {
    console.log("\n(表示のみ。消すには --apply)");
    return;
  }
  const removed = await db.contentSection.deleteMany({
    where: { content: { category: "london-events-2026" } },
  });
  console.log(`\n→ 節を ${removed.count} 件削除`);
  if (eta) {
    await db.content.delete({ where: { id: eta.id } });
    console.log("→ eta-uk-visa-guide を削除");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
