import Link from "next/link";
import { Button } from "@/components/ui/button";
import RailScroller from "@/components/home/RailScroller";
import { responsiveImage } from "@/lib/wikimedia-image";

type Artwork = {
  id: string;
  title: string;
  artist: string | null;
  year: string | null;
  description: string | null;
  image: string | null;
};

export default function HighlightedArtworks({
  artworks = [],
  slug,
  showListLink,
}: {
  artworks?: Artwork[];
  slug: string;
  /**
   * 作品一覧へのボタンを出すか。作品が数点の館では一覧がここと同じ並びに
   * なるので出さない(lib/museums/artwork-list.js)。
   */
  showListLink: boolean;
}) {
  // 作品データが揃っているのは6館だけ。無い館では
  // 以前「Upcoming / 準備中」のプレースホルダーを出していたが、
  // 中身の無いセクションを見せる意味が無いので何も描画しない。
  // テキストの見どころは MuseumHighlightSpots が担当する。
  if (artworks.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6">
        <span className="inline-block rounded-full bg-violet-600 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
          Artworks
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight">見どころ作品</h2>
      </div>

      {/*
        以前は swiper のスライダーで、美術館ページにだけ swiper と react-share の
        約50KB が載っていた。トップの写真の棚と同じ横スクロールにそろえる。
        1枚目が全部見えて、次のカードが少し覗く幅にしてある。
      */}
      <RailScroller label="見どころ作品">
        <ul className="flex snap-x snap-mandatory gap-5">
          {artworks.map((artwork) => (
            <li
              key={artwork.id}
              className="w-[85%] shrink-0 snap-start sm:w-[45%] lg:w-[calc((100%-2.5rem)/3)]"
            >
              <Link
                href={`/museums/${slug}/artworks/${artwork.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:shadow-lg"
              >
                {/*
                  画像がある作品は写真の上に題名を重ねる。画像の無い作品
                  (権利の都合で載せていないもの)は、灰色の箱に白い文字が
                  乗って読めなかったので、題名を本文側に出す。
                */}
                {artwork.image ? (
                  <div className="relative h-56 w-full overflow-hidden bg-neutral-900">
                    <img
                      {...responsiveImage(artwork.image, "(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw")}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 py-3">
                      <h3 className="font-semibold leading-snug text-white">
                        {artwork.title}
                      </h3>
                      {(artwork.artist || artwork.year) && (
                        <p className="mt-0.5 text-xs text-white/85">
                          {[artwork.artist, artwork.year]
                            .filter(Boolean)
                            .join(" — ")}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="border-b border-border bg-muted px-4 py-4">
                    <h3 className="font-semibold leading-snug text-foreground">
                      {artwork.title}
                    </h3>
                    {(artwork.artist || artwork.year) && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {[artwork.artist, artwork.year]
                          .filter(Boolean)
                          .join(" — ")}
                      </p>
                    )}
                  </div>
                )}
                {artwork.description && (
                  /*
                    余白は外側の div に持たせる。line-clamp と padding を同じ
                    要素に付けると、省略したはずの4行目が下の余白に覗く。
                  */
                  <div className="p-4">
                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {artwork.description}
                    </p>
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </RailScroller>

      {showListLink && (
        <div className="mt-6 flex justify-center">
          <Button asChild variant="outline">
            <Link href={`/museums/${slug}/artworks`}>主要作品の一覧を見る</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
