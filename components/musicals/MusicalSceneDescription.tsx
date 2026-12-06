import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowRight,
  EyeOff,
  ListOrdered,
  Sparkles,
  Theater,
  Users,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { MusicalAppeal, MusicalCharacter } from "./story";

/**
 * あらすじ。hook(惹き) → characters(誰の話か) → appeals(なぜ観るか) と
 * 開いた状態で積み、筋を追う二層(流れ・結末)は折りたたむ。
 *
 * 流れを畳んでいるのは、作品を選んでいる段階の読者に必要なのが
 * 「どんな話か」までで、幕ごとのシーン運びは予習の道具だから。
 * 出しっぱなしにすると、長い箇条書きがページを占領して、その下にある
 * 上演時間や日程まで読者が届かなくなる。
 *
 * 層ごとに埋まっていない作品があるので、それぞれ無ければ丸ごと出さない。
 * 移行前の作品は流れの折りたたみだけが出る。
 *
 * 見出しと折りたたみのラベルには「あらすじ」を必ず含める。title は
 * 以前から「あらすじ・見どころ・チケット」と名乗っていた一方、本文側の
 * 字面は「どんな物語か」「物語の流れ」で、ページ内に「あらすじ」が
 * 一度も出てこなかった。実際に「レミゼラブル あらすじ」で 562 回・
 * 「レミゼラブル 内容」で 340 回表示されながらクリックがほぼ 0、
 * 順位も 22〜28 位に留まっていたため、読者の検索語に字面を合わせる。
 *
 * ただし、あらすじ専用ページ(storyHref)がある作品だけは見出しから
 * 「あらすじ」を外す。そちらは「あらすじ」の検索を引き受けるページで、
 * 作品ページの title も「ロンドン公演」側に名乗り直している
 * (app/(with-ads)/musicals/[slug]/page.tsx の generateMetadata)。
 * 同じ語を2ページが名乗ると、Google は弱い方を出し続ける。
 */
export default function MusicalSceneDescription({
  description,
  name,
  storyHook,
  characters,
  appeals,
  storyEnding,
  storyHref,
}: {
  description: string;
  name: string;
  storyHook: string | null;
  characters: MusicalCharacter[];
  appeals: MusicalAppeal[];
  storyEnding: string | null;
  /**
   * あらすじ専用ページ(/musicals/[slug]/story)へのリンク。
   * 原稿を書いた作品にだけ渡す。無い作品では導線ごと出さない。
   */
  storyHref?: string;
}) {
  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground leading-snug">
          {storyHref ? `${name} の見どころ` : `${name} のあらすじと見どころ`}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {storyHref
            ? "物語の芯と見どころの紹介です。上演順の詳しいあらすじは専用のページに、幕ごとの流れと結末の要約は下に畳んでまとめています。"
            : "物語の芯と見どころの紹介です。幕ごとのあらすじと結末は、読みたい人だけが開ける形で下にまとめています。"}
        </p>
      </div>

      {storyHook && (
        // 惹きの層。ここだけは幅を詰めて、地の文として読ませる。
        // 箇条書きより行長が長くなるので、本文サイズも一段上げている。
        // sm:text-lg は行送りも 28px(1.56)に戻すので、行送りは sm: でも
        // 指定し直す。幅は地の文の max-w-measure にそろえる。
        <div className="max-w-measure border-l-2 border-primary/40 pl-5 sm:pl-6">
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ ...props }) => (
                <p
                  className="text-base leading-[1.8] text-body sm:text-lg sm:leading-[1.8] [&+p]:mt-4"
                  {...props}
                />
              ),
              strong: ({ ...props }) => (
                <strong className="font-bold text-primary" {...props} />
              ),
            }}
          >
            {storyHook}
          </Markdown>
        </div>
      )}

      {characters.length > 0 && (
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Users className="h-4 w-4 text-primary" />
            主な登場人物
          </h3>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {characters.map((character) => (
              <li
                key={character.name}
                className="rounded-xl border border-border bg-card p-4"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-foreground">
                    {character.name}
                  </span>
                  <span className="text-xs text-primary">{character.role}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {character.oneLiner}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {appeals.length > 0 && (
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            この作品の見どころ
          </h3>
          <div className="mt-4 space-y-3">
            {appeals.map((appeal) => (
              <AppealCard key={appeal.title} appeal={appeal} />
            ))}
          </div>
        </div>
      )}

      {/* あらすじ専用ページがある作品では、そちらを先に案内する。
          こちらの折りたたみは「作品を選んでいる読者のための要約」で、
          向こうは上演順に沿った長文。同じ内容の短い版と長い版なので、
          長い版を探している読者をここで取りこぼさないようにする。 */}
      {storyHref && (
        <Link
          href={storyHref}
          className="flex items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/5 px-5 py-4 transition hover:bg-primary/10"
        >
          <span>
            <span className="block text-sm font-bold text-foreground">
              {name} の詳しいあらすじを読む
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              上演順に第一幕・第二幕へ分けた解説。登場人物、時代背景、結末まで
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
        </Link>
      )}

      {/* 筋を追う二層は、どちらも既定で閉じる。観るかどうかを決める段階の
          読者にとっては、ここから下は読まなくてよい情報。開いた読者だけが
          結末まで一続きに読めるよう、流れと結末は隣り合わせに置く。 */}
      <Accordion type="single" collapsible className="space-y-3">
        <FoldedStory
          value="flow"
          icon={ListOrdered}
          label="あらすじ(幕ごとの流れ)"
          note="幕ごとのシーン運び。結末は含みません"
        >
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              // ページの h1 は MusicalHero が作品名で描画しているので、
              // 原稿の見出しは深さによらず同じ字面にそろえる。
              h1: ({ ...props }) => <SceneHeading {...props} />,
              h2: ({ ...props }) => <SceneHeading {...props} />,
              h3: ({ ...props }) => <SceneHeading {...props} />,
              p: ({ ...props }) => (
                <p
                  className="max-w-measure text-sm leading-relaxed text-body sm:text-base sm:leading-[1.8]"
                  {...props}
                />
              ),
              ul: ({ ...props }) => (
                <ul className="space-y-2 mt-3" {...props} />
              ),
              li: ({ ...props }) => (
                <li
                  className="ml-5 max-w-measure list-disc text-sm leading-relaxed text-body marker:text-primary/50 sm:text-base sm:leading-[1.8]"
                  {...props}
                />
              ),
              // 原稿の --- は幕の区切り。見出し側で間隔を作っているので
              // 線は引かず余白だけ残す。
              hr: () => <div className="h-2" />,
            }}
          >
            {description}
          </Markdown>
        </FoldedStory>

        {storyEnding && (
          <FoldedStory
            value="ending"
            icon={EyeOff}
            label="結末を読む"
            note="ネタバレを含みます"
          >
            <Markdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ ...props }) => (
                  <p
                    className="max-w-measure text-sm leading-relaxed text-body sm:text-base sm:leading-[1.8] [&+p]:mt-3"
                    {...props}
                  />
                ),
                li: ({ ...props }) => (
                  <li
                    className="ml-5 max-w-measure list-disc text-sm leading-relaxed text-body marker:text-primary/50 sm:text-base sm:leading-[1.8]"
                    {...props}
                  />
                ),
                ul: ({ ...props }) => <ul className="space-y-2" {...props} />,
              }}
            >
              {storyEnding}
            </Markdown>
          </FoldedStory>
        )}
      </Accordion>
    </section>
  );
}

/** 見どころ1件。裏話は色を変えて、劇中の話ではないことを字面で示す。 */
function AppealCard({ appeal }: { appeal: MusicalAppeal }) {
  const isTrivia = appeal.kind === "trivia";
  return (
    <div
      className={
        isTrivia
          ? "rounded-xl border border-dashed border-primary/30 bg-primary/5 p-4 sm:p-5"
          : "rounded-xl border border-border bg-card p-4 sm:p-5"
      }
    >
      <h4 className="flex items-start gap-2 font-bold text-foreground">
        {isTrivia && (
          <Theater className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        )}
        <span>
          {isTrivia && (
            <span className="mr-2 text-xs font-bold text-primary">裏話</span>
          )}
          {appeal.title}
        </span>
      </h4>
      <p className="mt-2 text-sm leading-relaxed text-body sm:text-base sm:leading-relaxed">
        {appeal.body}
      </p>
    </div>
  );
}

/** 既定で閉じている、筋を追うための層。 */
function FoldedStory({
  value,
  icon: Icon,
  label,
  note,
  children,
}: {
  value: string;
  icon: React.ElementType;
  label: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <AccordionItem
      value={value}
      className="rounded-xl border border-border bg-muted/30 px-4 sm:px-5"
    >
      <AccordionTrigger className="hover:no-underline">
        <span className="flex items-center gap-2.5">
          <Icon className="h-4 w-4 shrink-0 text-primary" />
          <span className="font-bold text-foreground">{label}</span>
          <span className="text-xs font-normal text-muted-foreground">
            {note}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-5">{children}</AccordionContent>
    </AccordionItem>
  );
}

/** 幕の見出し。原稿の # の深さによらず同じ見た目にする。 */
function SceneHeading(props: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4
      className="mt-8 mb-1 border-b border-border pb-2 text-base sm:text-lg font-bold text-foreground first:mt-0"
      {...props}
    />
  );
}
