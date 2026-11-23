import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

// tsconfig の jsx は "preserve"(Next が変換する前提)なので、Next の外で
// 走らせるこのスクリプトでは React を自分で名前空間に入れる必要がある。
import React from "react";
import { ImageResponse } from "next/og";

import { loadOgFonts, ogFontOption } from "../lib/og";

/**
 * 公式のキービジュアルを持たない作品の主画像を、題字だけのカードとして
 * public/images/musicals/<slug>.png に書き出す。
 *
 *   npx tsx --env-file=.env scripts/render-musical-cards.tsx
 *
 * なぜ公式画像を使わないのか: 既存42作品は公式のキービジュアルを Supabase
 * Storage に置いて使っているが、2026-11-15 の AdSense 再監査で「公式画像は
 * 戻さず差し替え」を推奨した(判断待ち)。新しく足す作品で同じ借り物を
 * 増やさないため、2026-11 の追加分(scripts/add-musicals-2026-11.ts)は
 * 自前のカードにした。Storage の転送量の上限にも当たらない。
 *
 * 絵柄の約束:
 *   - 一覧のカードは縦3:4に切り抜かれ、作品名が下に重なる。作品ページの
 *     ヒーローは横長に切り抜かれる。どちらでも欠けないよう、文字は中央の
 *     幅520pxの中だけに置く。
 *   - 日本語の題はカードの側が出すので、画像には英題と劇場名だけを置く。
 * 生成した PNG はコミットする。ビルド時には走らない。
 */

type Card = {
  slug: string;
  title: string;
  venue: string;
  /** 背景のグラデーション(上→下)。作品の色の印象で選んだ。 */
  from: string;
  to: string;
  accent: string;
};

export const CARDS: Card[] = [
  { slug: "pride-the-musical", title: "Pride", venue: "Bridge Theatre", from: "#111827", to: "#7f1d1d", accent: "#fbbf24" },
  { slug: "dirty-dancing", title: "Dirty Dancing", venue: "Prince Edward Theatre", from: "#831843", to: "#ea580c", accent: "#fde68a" },
  { slug: "billy-elliot-the-musical", title: "Billy Elliot", venue: "Adelphi Theatre", from: "#0f172a", to: "#9d174d", accent: "#fbcfe8" },
  { slug: "the-notebook", title: "The Notebook", venue: "Judi Dench Theatre", from: "#0c4a6e", to: "#115e59", accent: "#a7f3d0" },
  { slug: "legally-blonde", title: "Legally Blonde", venue: "London Coliseum", from: "#9d174d", to: "#ec4899", accent: "#fef3c7" },
  { slug: "miss-saigon", title: "Miss Saigon", venue: "Prince Edward Theatre", from: "#0f172a", to: "#991b1b", accent: "#fca5a5" },
  { slug: "charlie-and-the-chocolate-factory", title: "Charlie and the Chocolate Factory", venue: "London Coliseum", from: "#2b1a12", to: "#a16207", accent: "#fde047" },
];

const WIDTH = 1200;
const HEIGHT = 900;

function CardImage({ card }: { card: Card }) {
  const long = card.title.length > 16;
  return (
    <div
      style={{
        width: WIDTH,
        height: HEIGHT,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundImage: `linear-gradient(170deg, ${card.from} 0%, ${card.to} 100%)`,
      }}
    >
      <div
        style={{
          width: 520,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          color: "#ffffff",
        }}
      >
        <div style={{ width: 64, height: 4, background: card.accent, marginBottom: 32 }} />
        <div style={{ fontSize: 22, letterSpacing: 8, color: card.accent, marginBottom: 28 }}>
          WEST END
        </div>
        <div
          style={{
            fontSize: long ? 64 : 92,
            fontWeight: 700,
            lineHeight: 1.1,
            display: "flex",
            textAlign: "center",
            justifyContent: "center",
          }}
        >
          {card.title}
        </div>
        <div style={{ fontSize: 24, marginTop: 36, opacity: 0.85 }}>{card.venue}</div>
        <div style={{ width: 64, height: 4, background: card.accent, marginTop: 32 }} />
      </div>
    </div>
  );
}

export function cardPath(slug: string) {
  return `/images/musicals/${slug}.png`;
}

async function main() {
  const text = CARDS.map((c) => `${c.title}${c.venue}`).join("") + "WEST END";
  const fonts = await loadOgFonts(text, [400, 700]);
  if (!fonts.length) throw new Error("フォントを取得できなかったので中止します。");

  for (const card of CARDS) {
    const response = new ImageResponse(<CardImage card={card} />, {
      width: WIDTH,
      height: HEIGHT,
      ...ogFontOption(fonts),
    });
    const out = path.join(process.cwd(), "public", cardPath(card.slug));
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, Buffer.from(await response.arrayBuffer()));
    console.log(`wrote ${out}`);
  }
}

if (process.argv[1]?.endsWith("render-musical-cards.tsx")) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
