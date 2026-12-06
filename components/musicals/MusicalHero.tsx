"use client";

import Image from "next/image";
import { isResizableImage } from "@/lib/wikimedia-image";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Ticket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import RecommendStars from "@/components/musicals/shared/RecommendStars";
import { hasSongList } from "@/lib/musicals/song-pages";

export default function MusicalHero({
  name,
  engName,
  tagline,
  image,
  slug,
  website,
  highlights,
  blurb,
  mustSee,
  recommendLevel,
  theatreName,
  songsCount,
  isOnShow,
}: {
  name: string;
  engName: string;
  tagline: string | null;
  image: string;
  slug: string;
  website: string;
  highlights: string[];
  blurb: string | null;
  mustSee: boolean;
  recommendLevel: number;
  theatreName: string;
  songsCount: number;
  /**
   * false は上演が終わった作品。作品名で検索して着いた人が最初に見る
   * 位置なので、「Must See」と「予約する」を残したままにしない。
   * 終わったと分かれば、次に要るのは上演中の作品のほう。
   */
  isOnShow: boolean;
}) {
  // 曲一覧ページが生えている作品だけボタンを出す。押せないボタンを
  // 並べても、未完成のページがあると伝えるだけになる。
  const hasSongs = hasSongList(songsCount);

  return (
    <div>
      {/* 地は濃い色に。写真が欠けても、上に重ねた白い文字が読める。 */}
      <div className="relative min-h-[320px] sm:min-h-[420px] rounded-2xl overflow-hidden bg-neutral-900 shadow-lg">
        <Image
          src={image}
          unoptimized={!isResizableImage(image)}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 960px, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

        <div className="absolute left-4 right-4 top-4 flex items-start justify-between gap-2">
          {!isOnShow ? (
            <Badge className="bg-neutral-800 text-white border-transparent shadow-sm">
              上演終了
            </Badge>
          ) : mustSee ? (
            <Badge className="bg-rose-600 text-white border-transparent shadow-sm">
              Must See
            </Badge>
          ) : (
            <span />
          )}
          <span className="rounded-full bg-black/50 backdrop-blur-sm px-2.5 py-1.5">
            <RecommendStars level={recommendLevel} size="md" />
          </span>
        </div>

        {/*
          下の余白は、下のカードが重なる分(-mt-8 / sm:-mt-10)を足してある。
          p-5 のままだとカードが劇場名の行の下半分を覆っていた。
        */}
        <div className="absolute inset-x-0 bottom-0 p-5 pb-12 sm:p-8 sm:pb-[4.5rem]">
          <motion.span
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="block text-sm sm:text-base font-medium text-white/80"
          >
            {engName}
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 120 }}
            className="mt-1 text-2xl sm:text-4xl font-extrabold text-white drop-shadow"
          >
            {name}
          </motion.h1>
          {tagline && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mt-2 text-sm sm:text-base text-white/85"
            >
              {tagline}
            </motion.p>
          )}
          {theatreName && (
            <a
              href="#theatre-info"
              className="mt-3 inline-flex items-center gap-1.5 text-xs sm:text-sm text-white/90 hover:text-white transition-colors"
            >
              <MapPin className="h-3.5 w-3.5" />
              {theatreName}
            </a>
          )}
        </div>
      </div>

      <Card className="relative z-10 -mt-8 sm:-mt-10 mx-auto max-w-3xl rounded-2xl border-border/60 shadow-lg">
        <CardContent className="space-y-3 p-4 sm:p-5">
          {highlights.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {highlights.map((item, index) => (
                <Badge key={index} variant="secondary">
                  {item}
                </Badge>
              ))}
            </div>
          )}

          {blurb && (
            <p className="text-sm text-muted-foreground">{blurb}</p>
          )}

          {!isOnShow && (
            <p className="rounded-md border border-border bg-muted/60 px-3 py-2 text-sm font-medium">
              ロンドンでの上演は終わっています。このページは作品の紹介として残しています。
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {isOnShow ? (
              <Button asChild size="lg">
                <Link href={website} target="_blank" rel="noopener noreferrer">
                  <Ticket className="h-4 w-4" />
                  予約する
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg">
                <Link href="/musicals">上演中の作品を探す</Link>
              </Button>
            )}
            {hasSongs && (
              <Button asChild size="lg" variant="outline">
                <Link href={`/musicals/${slug}/songs`}>曲一覧へ</Link>
              </Button>
            )}
          </div>

          {isOnShow && (
            <p className="text-sm text-muted-foreground">
              チケットの選び方は
              <Link
                href="/musicals/west-end-tickets"
                className="underline text-primary hover:text-primary/80 transition-colors"
              >
                チケットの買い方・お得な料金ガイド
              </Link>
              もあわせてどうぞ。
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
