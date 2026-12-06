import LoadingCards from "@/components/card/LoadingCards";
import { buildPageMetadata } from "@/lib/seo";
import MusicalHomePage from "@/components/musicals/MusicalHomePage";
import Breadcrumbs from "@/components/navigation/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbListJsonLd } from "@/components/navigation/tree";
import {
  fetchMusicalRankings,
  fetchMusicalsForBrowse,
} from "@/utils/actions/musicals";
import { collectionPageJsonLd } from "@/components/musicals/jsonld";
import { musicalStoryIndex } from "@/components/musicals/stories/stories";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

// 公演中の作品とランキングは DB 側で動く。
export const revalidate = 60 * 60;

/*
  タイトルは検索語の「ロンドン ミュージカル」を先頭に置く。以前の
  「ロンドン観光・ミュージカル・劇場・シアターガイド」は語が並んでいる
  だけで、2026-07-28〜10-25 の Search Console では「ロンドン ミュージカル」
  43位・「イギリス ミュージカル」63位、91表示でクリック0だった。
  description はこのページで実際にできること(条件で絞る・上演時間・
  英語の比重・劇場)を書く。
*/
export const metadata = buildPageMetadata({
  path: "/musicals",
  title: "ロンドンのミュージカル｜おすすめ作品・チケット・劇場ガイド",
  titleSuffix: false,
  description:
    "ロンドン・ウエストエンドで上演中のミュージカルを、英語が不安・子どもと行く・時間が限られているといった条件から選べるガイド。作品ごとのあらすじ、上演時間、歌と台詞の比重、劇場と最寄り駅、チケットの取り方までまとめています。",
});
export default async function HomePage() {
  const [musicals, ranking] = await Promise.all([
    fetchMusicalsForBrowse(),
    fetchMusicalRankings(),
  ]);
  if (musicals.length === 0) redirect("/");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionPageJsonLd(musicals)),
        }}
      />
      <JsonLd data={breadcrumbListJsonLd({ path: "/musicals" })} />

      <div className="mx-auto max-w-6xl px-4 pt-4">
        <Breadcrumbs path="/musicals" />
      </div>

      <section>
        <Suspense fallback={<LoadingCards />}>
          <MusicalHomePage musicals={musicals} ranking={ranking} />
        </Suspense>
      </section>

      {/*
        あらすじページ(/musicals/<slug>/story)への入口。
        ハブからは作品ページにしかつながっておらず、「◯◯ あらすじ」の検索を
        作品ページが受けていた(stories.ts の musicalStoryIndex を参照)。
        絞り込みの影響を受けないよう、クライアント側の一覧とは分けて置く。
      */}
      <section
        aria-labelledby="musical-stories"
        className="mx-auto max-w-7xl px-4 pb-16"
      >
        <h2
          id="musical-stories"
          className="text-xl font-bold sm:text-2xl"
        >
          結末まで読むあらすじ
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          第一幕・第二幕の順に、登場人物と時代背景、結末まで書いた解説です。
        </p>
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {musicalStoryIndex.map((story) => (
            <li key={story.slug}>
              <Link
                href={story.path}
                className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary hover:shadow-lg"
              >
                <span className="text-base font-semibold">
                  {story.name}のあらすじ
                </span>
                <span className="mt-1 text-sm text-muted-foreground">
                  {story.oneLine}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
