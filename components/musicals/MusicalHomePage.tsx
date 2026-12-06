"use client";
import { useMemo, useState } from "react";
import type { BrowseMusical } from "./browse-types";
import MusicalFinder from "./MusicalFinder";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Image from "next/image";
import { isResizableImage } from "@/lib/wikimedia-image";
import { formatRunDateShort } from "@/lib/musicals/runs";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { pickOne, useUrlState, type UrlStateCodec } from "@/hooks/use-url-state";
import {
  MapPin,
  Search,
  Sparkles,
  Star,
  Ticket,
  BookOpen,
  ArrowRight,
  Theater,
} from "lucide-react";
import { motion } from "framer-motion";
import RecommendStars from "@/components/musicals/shared/RecommendStars";
import ViewRanking, { type RankedItem } from "@/components/rankings/ViewRanking";

type SortOption = "recommend" | "name";
type ViewMode = "grid" | "list";

type Filters = {
  search: string;
  mustSeeOnly: boolean;
  onShowOnly: boolean;
  sortBy: SortOption;
};

/**
 * 絞り込みの URL 表現。詳細から戻ったときに条件を残すため(観光スポット一覧と同じ)。
 * 表示の切り替え(グリッド/リスト)は絞り込みではないので持たせない。
 */
const FILTERS_IN_URL: UrlStateCodec<Filters> = {
  keys: ["q", "mustsee", "onshow", "sort"],
  parse: (p) => ({
    search: p.get("q") ?? "",
    mustSeeOnly: p.get("mustsee") === "1",
    onShowOnly: p.get("onshow") === "1",
    sortBy: pickOne(p.get("sort"), ["recommend", "name"] as const) ?? "recommend",
  }),
  serialize: (f) => ({
    q: f.search.trim() ? f.search : null,
    mustsee: f.mustSeeOnly ? "1" : null,
    onshow: f.onShowOnly ? "1" : null,
    sort: f.sortBy === "recommend" ? null : f.sortBy,
  }),
};

function MusicalPosterCard({ musical }: { musical: BrowseMusical }) {
  return (
    <Link
      href={`/musicals/${musical.slug}`}
      className="group block h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      {/*
        地は濃い色にしておく。画像が欠けた・まだ読み込めていないときに、
        白い文字が明るい地に乗って読めなくなるのを防ぐ。画像の alt は空
        (作品名は下の見出しにあるので、読み上げで二度読まない)。
      */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-900">
        <Image
          src={musical.image}
          unoptimized={!isResizableImage(musical.image)}
          alt=""
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        <div className="absolute left-2 top-2 right-2 flex items-start justify-between gap-1">
          {/* 初日・千秋楽は Must See より先に出す。観に行けるかどうかを決める情報なので。 */}
          {!musical.isOnShow ? (
            <Badge className="bg-neutral-800 text-white border-transparent shadow-sm">
              上演終了
            </Badge>
          ) : musical.opens ? (
            <Badge className="bg-sky-700 text-white border-transparent shadow-sm">
              {formatRunDateShort(musical.opens)}開幕
            </Badge>
          ) : musical.closes ? (
            <Badge className="bg-amber-500 text-black border-transparent shadow-sm">
              {formatRunDateShort(musical.closes)}で終演
            </Badge>
          ) : musical.mustSee ? (
            <Badge className="bg-rose-600 text-white border-transparent shadow-sm">
              Must See
            </Badge>
          ) : (
            <span />
          )}
          {/* 2列のスマホでは札と星が1行に収まらないので、星は下の文字の側へ回す。 */}
          <span className="hidden rounded-full bg-black/50 backdrop-blur-sm px-2 py-1 sm:block">
            <RecommendStars level={musical.recommendLevel} />
          </span>
        </div>

        {/*
          スマホの2列(カード幅150px前後)では、題名・英題・あらすじ・
          「詳細を見る」を重ねると写真の高さを超え、題名が上の札に食い込んで
          いた。スマホでは題名(2行まで)・英題・星だけにする。
        */}
        <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-4">
          <div className="mb-1.5 sm:hidden">
            <RecommendStars level={musical.recommendLevel} />
          </div>
          <h3 className="line-clamp-2 text-base font-bold leading-snug drop-shadow sm:text-lg">
            {musical.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-white/85">{musical.engName}</p>
          <p className="mt-2 hidden text-xs leading-relaxed text-white/90 sm:line-clamp-2">
            {musical.summary}
          </p>
          <span className="mt-3 hidden items-center gap-1 text-xs font-semibold text-white group-hover:gap-2 transition-all sm:inline-flex">
            詳細を見る <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function MusicalHomePage({
  musicals,
  ranking,
}: {
  musicals: BrowseMusical[];
  /**
   * よく見られている作品。集計はサーバー(fetchMusicalRankings)で済ませ、
   * ここには並べるぶんだけを渡す。週間が薄いうちは weekly が空で来る。
   */
  ranking: { weekly: RankedItem[]; allTime: RankedItem[] };
}) {
  // 上演が終わった作品(isOnShow: false)も一覧には残す。作品名で探しに
  // 来た人が、終わったことを確かめられるようにするため。ただし注目枠と
  // ヒーローの写真には出さず、おすすめ順では上演中の作品の後ろに回す。
  const [filters, setFilters] = useUrlState(FILTERS_IN_URL);
  const { search, mustSeeOnly, onShowOnly, sortBy } = filters;
  const update = (patch: Partial<Filters>) =>
    setFilters((current) => ({ ...current, ...patch }));
  const [view, setView] = useState<ViewMode>("grid");

  const onShowMusicals = useMemo(
    () => musicals.filter((m) => m.isOnShow),
    [musicals],
  );
  const spotlightMusicals = useMemo(
    () => onShowMusicals.filter((m) => m.mustSee).slice(0, 8),
    [onShowMusicals],
  );
  const heroImages = useMemo(() => onShowMusicals.slice(0, 4), [onShowMusicals]);

  const filteredMusicals = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = musicals.filter((musical) => {
      if (mustSeeOnly && !musical.mustSee) return false;
      if (onShowOnly && !musical.isOnShow) return false;
      if (!query) return true;

      const haystack = [
        musical.name,
        musical.engName,
        musical.summary,
        ...musical.highlights,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    const sorted = [...filtered];
    if (sortBy === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name, "ja"));
    } else {
      // おすすめ順は「いま観られる作品」の中での順番。終わった作品は後ろへ。
      sorted.sort(
        (a, b) =>
          Number(b.isOnShow) - Number(a.isOnShow) ||
          b.recommendLevel - a.recommendLevel,
      );
    }

    return sorted;
  }, [musicals, search, mustSeeOnly, onShowOnly, sortBy]);

  const isFiltering = search.trim() !== "" || mustSeeOnly || onShowOnly;

  return (
    <div className="bg-background text-foreground pb-16">
      {/* ===== ヒーロー ===== */}
      {/* 地を濃くしておく。写真が欠けても白い文字が読める。 */}
      <section className="relative isolate flex min-h-[480px] items-center overflow-hidden bg-neutral-950 pb-24 pt-20 sm:min-h-[560px] sm:pb-28">
        <div className="absolute inset-0 grid grid-cols-2 sm:grid-cols-4">
          {heroImages.map((m, i) => (
            <div key={m.id} className="relative h-full w-full">
              <Image
                src={m.image}
                unoptimized={!isResizableImage(m.image)}
                alt=""
                fill
                priority={i === 0}
                sizes="(min-width: 640px) 25vw, 50vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-background via-black/70 to-black/60" />

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center text-white">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-sm ring-1 ring-white/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {musicals.length}作品を掲載中
          </motion.span>

          <motion.h1
            className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, type: "spring", stiffness: 120 }}
          >
            ロンドンといえば、
            <br />
            ミュージカル。
          </motion.h1>

          <motion.p
            className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            英語で上演される舞台も、あらすじや歌詞を事前に押さえておけば理解が深まります。
            見どころ・チケットの買い方・劇場マナーまで、観劇前に知っておきたい情報をまとめました。
          </motion.p>
        </div>
      </section>

      {/* ===== フローティング検索バー(ヒーローに重ねる) ===== */}
      <div className="relative z-20 mx-auto -mt-14 max-w-4xl px-4 sm:-mt-16">
        <Card className="rounded-2xl border-border/60 shadow-lg">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="作品名・キーワードで検索（例: 家族向け、ディズニー）"
                value={search}
                onChange={(e) => update({ search: e.target.value })}
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={mustSeeOnly}
                onClick={() => update({ mustSeeOnly: !mustSeeOnly })}
                className={cn(
                  "inline-flex h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
                  mustSeeOnly
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-transparent text-muted-foreground hover:bg-muted",
                )}
              >
                Must See
              </button>
              <button
                type="button"
                aria-pressed={onShowOnly}
                onClick={() => update({ onShowOnly: !onShowOnly })}
                className={cn(
                  "inline-flex h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
                  onShowOnly
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-transparent text-muted-foreground hover:bg-muted",
                )}
              >
                上演中のみ
              </button>
              <Select
                value={sortBy}
                onValueChange={(v) => update({ sortBy: v as SortOption })}
              >
                <SelectTrigger className="h-11 w-36" aria-label="並び替え">
                  <SelectValue placeholder="並び替え" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommend">おすすめ順</SelectItem>
                  <SelectItem value="name">名前順</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mx-auto mt-12 max-w-7xl space-y-16 px-4">
        {/* ===== ガイドへの導線 ===== */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/musicals/west-end-tickets"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary hover:shadow-lg"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Ticket className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-semibold">
                チケットの買い方・お得な料金ガイド
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                公式サイトの使い分けやTKTS半額ブースなど、節約術をまとめました。
              </span>
            </span>
            <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
          <Link
            href="/musicals/west-end-etiquette"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary hover:shadow-lg"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Theater className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-semibold">
                劇場の楽しみ方・マナーガイド
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                服装や開演時間、アクセス、当日のマナーを解説します。
              </span>
            </span>
            <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
          <Link
            href="/musicals/theatres"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary hover:shadow-lg"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <MapPin className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-semibold">
                劇場ガイド
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                最寄り駅、座席の選び方、いま上演中の作品を劇場ごとに。
              </span>
            </span>
            <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
        </section>

        {/*
          ===== 条件から探す =====
          作品名を知らない読者はキーワード検索を使えない。
          「英語が不安」「子連れ」「時間がない」の3軸で絞り込ませる。
          観に行く作品を選ぶ道具なので、上演が終わった作品は渡さない。
        */}
        <MusicalFinder musicals={onShowMusicals} />

        {/*
          ===== よく見られている作品 =====
          下の Must See もおすすめ順の一覧も編集側の並びで、作品を
          入れ替えない限り顔ぶれが動かない。読者側の軸をここに挟んで、
          週ごとに変わる面を作る。絞り込み中は他の棚と同じく隠す。
        */}
        {!isFiltering && (
          <section>
            <ViewRanking
              title="よく見られている作品"
              description="実際に読まれているページの順位です。今週と、これまでの累計。おすすめ順や必見とは別の並びになります。"
              weekly={ranking.weekly}
              allTime={ranking.allTime}
              weeklyLabel="Weekly ・ 今週よく見られている"
              accentClassName="bg-primary"
            />
          </section>
        )}

        {/* ===== Must See スポットライト ===== */}
        {spotlightMusicals.length > 0 && !isFiltering && (
          <section>
            <div className="mb-5 flex items-end justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  必見・Must See ミュージカル
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  初めてのロンドン観劇なら、まずこの中から選べば間違いありません。
                </p>
              </div>
            </div>
            <Carousel opts={{ align: "start" }} className="w-full">
              <CarouselContent className="-ml-4">
                {spotlightMusicals.map((musical) => (
                  <CarouselItem
                    key={musical.id}
                    className="basis-[62%] pl-4 sm:basis-[42%] lg:basis-[27%]"
                  >
                    <MusicalPosterCard musical={musical} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              {/* 前後ボタンは枠の外(左右48px)に出る。lg 未満では画面の端で切れるので出さない(スワイプ・ドラッグで送れる)。 */}
              <CarouselPrevious className="hidden lg:flex" />
              <CarouselNext className="hidden lg:flex" />
            </Carousel>
          </section>
        )}

        {/* ===== 全作品一覧 ===== */}
        <section>
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
                <BookOpen className="h-5 w-5 text-primary" />
                全ミュージカル一覧
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {musicals.length}件中 {filteredMusicals.length}件を表示
              </p>
            </div>

            {/*
              表示の切り替え。タブの部品(role="tab")だと、切り替わる中身の
              パネルが無いので aria-controls が存在しない要素を指していた。
              押し込み式のボタン2つにする。
            */}
            <div
              role="group"
              aria-label="表示の切り替え"
              className="inline-flex w-fit items-center rounded-md bg-muted p-1 text-muted-foreground"
            >
              {(
                [
                  ["grid", "カード表示"],
                  ["list", "リスト表示"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={view === mode}
                  onClick={() => setView(mode)}
                  className={cn(
                    "inline-flex h-10 items-center rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    view === mode
                      ? "bg-background text-foreground shadow-sm"
                      : "hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {filteredMusicals.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
              <Search className="h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-muted-foreground">
                該当するミュージカルはありません。検索条件を変更してお試しください。
              </p>
            </div>
          ) : view === "grid" ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
              {filteredMusicals.map((musical) => (
                <MusicalPosterCard key={musical.id} musical={musical} />
              ))}
            </div>
          ) : (
            <Accordion type="single" collapsible className="rounded-2xl border border-border">
              {filteredMusicals.map((musical, idx) => (
                <AccordionItem key={musical.id} value={musical.name}>
                  <AccordionTrigger className="px-4 hover:no-underline">
                    <div className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded-md">
                        <Image
                          src={musical.image}
                          unoptimized={!isResizableImage(musical.image)}
                          alt={musical.name}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </div>
                      <span className="min-w-0 flex-1 truncate font-semibold">
                        {idx + 1}. {musical.name}
                      </span>
                      {musical.mustSee && (
                        <Badge className="shrink-0 bg-rose-600 text-white border-transparent">
                          Must See
                        </Badge>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4">
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{musical.address}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm">
                      {musical.summary}
                    </p>

                    <Link
                      href={`/musicals/${musical.slug}`}
                      className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                    >
                      詳細を見る <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </section>
      </div>
    </div>
  );
}
