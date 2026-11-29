import "dotenv/config";
import { readFileSync } from "node:fs";
import { Prisma } from "@prisma/client";
import db from "../utils/db";
import { creditColumns } from "./lib/commons";
import {
  MODERN_BRITAIN_TAGS,
  isKnownModernBritainTag,
} from "../lib/modern-britain-taxonomy";
import { formatKeyPoints } from "../lib/reading-keypoints";

type ModernBritainSectionInput = {
  title: string;
  subtitle?: string;
  description: string;
  displayOrder: number;
};

type ModernBritainPayload = {
  title: string;
  engTitle?: string;
  summary: string;
  mainText?: string;
  /** 冒頭の「要点」(イギリス英語は「早わかり」)。Content.description に入る。 */
  keyPoints?: string[];
  image?: string;
  website?: string;
  tags: string[];
  sections: ModernBritainSectionInput[];
};

function toSlugBase(title: string): string {
  const romanized = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (romanized) return romanized;

  // タイトルがローマ字化できない場合は日付ベースのslugにする。
  const today = new Date().toISOString().slice(0, 10);
  return `modern-britain-${today}`;
}

async function findUniqueSlug(base: string): Promise<string> {
  let candidate = base;
  let n = 2;
  while (
    await db.content.findFirst({
      where: { slug: candidate, category: "modern-britain" },
      select: { id: true },
    })
  ) {
    candidate = `${base}-${n}`;
    n += 1;
  }
  return candidate;
}

function validatePayload(payload: ModernBritainPayload) {
  if (!payload.title?.trim()) throw new Error("title is required");
  if (!payload.summary?.trim()) throw new Error("summary is required");

  if (!Array.isArray(payload.tags) || payload.tags.length === 0) {
    throw new Error(
      `tags must be a non-empty array. Valid tags: ${MODERN_BRITAIN_TAGS.map(
        (t) => t.key,
      ).join(", ")}`,
    );
  }
  for (const tag of payload.tags) {
    if (!isKnownModernBritainTag(tag)) {
      throw new Error(
        `Unknown tag "${tag}". Valid tags: ${MODERN_BRITAIN_TAGS.map(
          (t) => t.key,
        ).join(", ")}`,
      );
    }
  }

  if (!Array.isArray(payload.sections) || payload.sections.length === 0) {
    throw new Error("sections must be a non-empty array");
  }
  for (const [i, sec] of payload.sections.entries()) {
    if (!sec.title?.trim()) throw new Error(`sections[${i}].title is required`);
    if (!sec.description?.trim()) {
      throw new Error(`sections[${i}].description is required`);
    }
    if (typeof sec.displayOrder !== "number") {
      throw new Error(`sections[${i}].displayOrder must be a number`);
    }
  }
}

async function main() {
  const path = process.argv[2];
  if (!path) {
    throw new Error(
      "Usage: npx tsx scripts/create-modern-britain.ts <payload.json>",
    );
  }

  const payload: ModernBritainPayload = JSON.parse(readFileSync(path, "utf-8"));
  validatePayload(payload);

  // 画像の作者とライセンスの表記。記事ページに出す(Commons の CC 画像は
  // 表記が利用の条件)。
  const imageCredit = await creditColumns(payload.image);

  const baseSlug = toSlugBase(payload.engTitle || payload.title);
  const slug = await findUniqueSlug(baseSlug);

  try {
    const created = await db.content.create({
      data: {
        title: payload.title,
        engTitle: payload.engTitle,
        slug,
        summary: payload.summary,
        mainText: payload.mainText,
        ...(payload.keyPoints && payload.keyPoints.length > 0
          ? { description: formatKeyPoints(payload.keyPoints) }
          : {}),
        image: payload.image,
        ...imageCredit,
        website: payload.website,
        category: "modern-britain",
        route: "/modern-britain",
        // いまのイギリスは鮮度が命なので、承認を待たずにこの時点で公開する
        // (2026-11-29 運営者の指示)。コラムとイギリス英語は下書きのまま。
        publishedAt: new Date(),
        tags: payload.tags,
        sections: {
          create: payload.sections
            .slice()
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((s) => ({
              title: s.title,
              subtitle: s.subtitle,
              description: s.description,
              displayOrder: s.displayOrder,
            })),
        },
      },
    });
    console.log(
      `Published modern-britain entry: /modern-britain/${created.slug} (id=${created.id}). Lists catch up within an hour (ISR); the sitemap picks it up at the next deploy`,
    );
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      throw new Error(`Slug collision despite pre-check: ${slug}`);
    }
    throw e;
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
