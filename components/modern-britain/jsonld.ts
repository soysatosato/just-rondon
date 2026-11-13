import { AUTHOR_JSONLD, SITE_NAME, SITE_URL, absoluteImage } from "@/lib/seo";
import {
  OG_PHOTO_RATIOS,
  modernBritainOgImage,
  readingPhotoOgImage,
} from "@/lib/og";
import { modifiedDateOf, publishedDateOf } from "@/lib/publish-schedule";

export const MODERN_BRITAIN_BASE = "/modern-britain";

export const MODERN_BRITAIN_PUBLISHER = {
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
};

export function modernBritainPath(slug: string) {
  return `${MODERN_BRITAIN_BASE}/${slug}`;
}

export function modernBritainArticleJsonLd(content: {
  title: string;
  summary: string | null;
  slug: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  revisedAt: Date | null;
  image: string | null;
}) {
  const url = `${SITE_URL}${modernBritainPath(content.slug)}`;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: content.title,
    ...(content.summary ? { description: content.summary } : {}),
    inLanguage: "ja",
    mainEntityOfPage: url,
    datePublished: publishedDateOf(content).toISOString(),
    // 画面の「更新」の日付と同じ値(components/reading/ArticleDates.tsx)。
    dateModified: modifiedDateOf(content).toISOString(),
    // 写真のある記事は文字なしの3比の切り抜き、無い記事は共有カード。
    // 理由は components/column/jsonld.ts と同じ。
    image: content.image
      ? OG_PHOTO_RATIOS.map((ratio) =>
          absoluteImage(
            readingPhotoOgImage("modern-britain", content, ratio).url,
          ),
        )
      : [absoluteImage(modernBritainOgImage(content).url)],
    author: AUTHOR_JSONLD,
    publisher: MODERN_BRITAIN_PUBLISHER,
  };
}

export function modernBritainHubCollectionJsonLd(
  items: { title: string; summary: string | null; slug: string }[]
) {
  const url = `${SITE_URL}${MODERN_BRITAIN_BASE}`;

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name: "英国のいまを論じる | 最新ニュースの背景を掘り下げる時事コラム",
    description:
      "最新の英国ニュースを出典付きで紹介し、その背景・原因・英国社会への影響、制度や歴史との関係まで掘り下げて論じます。",
    inLanguage: "ja",
    publisher: MODERN_BRITAIN_PUBLISHER,
    hasPart: items.map((item) => ({
      "@type": "Article",
      name: item.title,
      ...(item.summary ? { description: item.summary } : {}),
      url: `${SITE_URL}${modernBritainPath(item.slug)}`,
    })),
  };
}
