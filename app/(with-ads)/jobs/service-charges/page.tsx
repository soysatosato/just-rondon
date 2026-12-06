import { buildPageMetadata } from "@/lib/seo";
import { Separator } from "@/components/ui/separator";
import { serviceChargeGuide } from "./data";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import Link from "next/link";
import Breadcrumbs from "@/components/navigation/Breadcrumbs";
import { Button } from "@/components/ui/button";
import {
  SurveyAskCard,
  SurveyAskLine,
} from "@/components/jobs/survey/SurveyAsk";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbListJsonLd } from "@/components/navigation/tree";
import { stripInlineMarkdown } from "@/lib/plain-text";

export const metadata = buildPageMetadata({
  path: "/jobs/service-charges",
  title: "英国のサービスチャージ｜Tipping Act 2023・従業員の権利・事業者の義務 | ジャスト・ロンドン",
  titleSuffix: false,
  description: "2024年10月施行のTipping Act 2023により、サービスチャージは全額スタッフに帰属します。強制・任意の違い、分配ルールの確認方法、未払い時の申立て期限、2026年末の法改正までを解説。",
  keywords: [
    "サービスチャージ 英国",
    "Tipping Act 2023",
    "チップ 法律 イギリス",
    "英国 レストラン サービス料",
    "Tronc 制度",
    "イギリス チップ ルール",
    "最低賃金 チップ",
    "Employment Tribunal チップ",
  ],
});

const markdownComponents = {
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="mt-10 mb-3 scroll-mt-24 heading-sub text-foreground first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h4 className="mt-7 mb-2 text-base font-semibold text-foreground">
      {children}
    </h4>
  ),
  h4: ({ children }: { children?: React.ReactNode }) => (
    <h5 className="mt-5 mb-1 text-sm font-semibold text-foreground/90">
      {children}
    </h5>
  ),
  ul: (props: React.ComponentProps<"ul">) => (
    <ul
      className="my-3 ml-5 list-disc space-y-1.5 marker:text-muted-foreground"
      {...props}
    />
  ),
  ol: (props: React.ComponentProps<"ol">) => (
    <ol
      className="my-3 ml-5 list-decimal space-y-1.5 marker:text-muted-foreground"
      {...props}
    />
  ),
  li: ({ children }: { children?: React.ReactNode }) => (
    <li className="pl-1 leading-relaxed">{children}</li>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="my-3 leading-[1.9]">{children}</p>
  ),
  strong: ({ children }: { children?: React.ReactNode }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  a: ({ children, href }: { children?: React.ReactNode; href?: string }) => (
    <a
      href={href}
      target={href?.startsWith("http") ? "_blank" : undefined}
      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      className="font-medium text-foreground underline decoration-muted-foreground/50 underline-offset-2 transition hover:decoration-foreground"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="my-5 rounded-r-md border-l-[3px] border-border bg-muted/50 py-1 pl-4 pr-4 text-[0.9375rem] [&>p]:my-2">
      {children}
    </blockquote>
  ),
  hr: () => <Separator className="my-8" />,
  table: (props: React.ComponentProps<"table">) => (
    <div
      className="my-5 w-full overflow-x-auto"
      tabIndex={0}
      role="region"
      aria-label="表(横にスクロールできます)"
    >
      <table className="w-full border-collapse text-sm">{props.children}</table>
    </div>
  ),
  th: (props: React.ComponentProps<"th">) => (
    <th className="border-b-2 border-border px-3 py-2 text-left font-semibold">
      {props.children}
    </th>
  ),
  td: (props: React.ComponentProps<"td">) => (
    <td className="border-b border-border/60 px-3 py-2 align-top">
      {props.children}
    </td>
  ),
};

/** 読み終わりの依頼。ここまで読んだ人は、自分の職場と照らし合わせている。 */
function GuideSurveyAsk() {
  return (
    <SurveyAskCard
      title="いま読んだ基準で、働いた店のことを教えてください"
      secondary={
        <Button asChild size="lg" variant="outline">
          <Link href="/jobs/service-charges/stores">店舗別のデータを見る</Link>
        </Button>
      }
    >
      <p>
        この調査に並ぶ数字も声も、ロンドンの店で働いた人が送ってくれたものです。
        回答が1件増えるたびに、次にその店で面接を受ける人が、働く前に知れることが増えます。
        いまの職場でも、前に働いた店でも構いません。必須は3問です。
      </p>
    </SurveyAskCard>
  );
}

export default function ServiceChargeGuidePage() {
  const content = serviceChargeGuide;

  return (
    <div data-page-main className="mx-auto max-w-6xl sm:px-4 pt-4 pb-10 md:pb-14">
      <JsonLd data={breadcrumbListJsonLd({ path: "/jobs/service-charges" })} />

      <Breadcrumbs path="/jobs/service-charges" className="mb-6" />

      {/* Title */}
      <header className="mx-auto max-w-[46rem] space-y-4">
        <p className="text-eyebrow font-semibold uppercase text-muted-foreground">
          英国で働く人のためのガイド
        </p>
        <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-[2.75rem] md:leading-[1.15]">
          {content.title}
        </h1>

        {content.summary && (
          <p className="text-base leading-[1.9] text-muted-foreground md:text-lg">
            {stripInlineMarkdown(content.summary)}
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          {content.lastReviewed}時点の情報
        </p>

        {/*
          読み始める前に、答えられる側の人に気づいてもらう。

          入口のここだけは、頼みごとより判定を先に言う。「次に働く人のために」
          では自分の職場を確かめに来た人に用が伝わらず、判定が出ることは
          このページの最後(スマホで約20画面目)まで書いていなかった
          (2026-12 の UX 監査)。判定は送る前に見られる(SURVEY_PROMISES の preview)。
        */}
        <SurveyAskLine label="判定する（匿名・3分）">
          ロンドンの飲食店で働いていますか。3問で、あなたの職場が法律どおりかを判定します（送る前に見られます）。
        </SurveyAskLine>
        <p className="text-sm text-muted-foreground">
          未払いがありそうなら{" "}
          <Link
            href="/jobs/service-charges/case-story/check-your-service-charge"
            className="font-medium text-foreground underline underline-offset-2 hover:opacity-80"
          >
            自分の未払い額を計算する
          </Link>
        </p>
      </header>

      <div className="mt-10 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
        {/* 目次（デスクトップでは追従、モバイルでは本文の前に置く） */}
        <nav aria-label="目次" className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-eyebrow font-semibold uppercase text-muted-foreground">
            目次
          </p>
          <ol className="mt-3 space-y-1 border-l border-border">
            {content.sections.map((section, i) => (
              <li key={section.id}>
                <a
                  href={`#section-${section.id}`}
                  className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm leading-snug text-muted-foreground transition hover:border-foreground hover:text-foreground"
                >
                  <span className="tabular-nums text-muted-foreground">
                    {i + 1}.
                  </span>{" "}
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* 本文 */}
        <div className="mt-10 min-w-0 lg:mt-0">
          <div className="space-y-14">
            {content.sections.map((section, i) => (
              <section
                key={section.id}
                id={`section-${section.id}`}
                className="max-w-[46rem] scroll-mt-24"
              >
                <div className="mb-5">
                  <p className="text-xs font-semibold tabular-nums text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 className="mt-1 text-2xl font-bold leading-snug tracking-tight md:text-[1.75rem]">
                    {section.title}
                  </h2>
                </div>

                {section.description && (
                  <div className="text-[0.9375rem] text-foreground/90 md:text-base">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeRaw]}
                      components={markdownComponents}
                    >
                      {section.description}
                    </ReactMarkdown>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* 読了後の導線 */}
          <div className="mt-16 max-w-[46rem] space-y-6">
            <Separator />

            <GuideSurveyAsk />

            <div>
              <p className="text-sm font-semibold text-foreground">
                あわせて読む
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Link
                  href="/jobs/service-charges/stores"
                  className="group block card-box p-5 transition hover:border-foreground/40 hover:bg-muted/40"
                >
                  <p className="text-eyebrow font-semibold uppercase text-muted-foreground">
                    実態調査データ
                  </p>
                  <p className="mt-1.5 font-semibold text-foreground">
                    店舗別のサービスチャージ実態
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    ロンドンの飲食店で働いた人からの匿名回答を、店舗ごとに公開。分配方法・受取額・現場の声まで読めます。
                  </p>
                </Link>

                <Link
                  href="/jobs/service-charges/case-story/check-your-service-charge"
                  className="group block card-box p-5 transition hover:border-foreground/40 hover:bg-muted/40"
                >
                  <p className="text-eyebrow font-semibold uppercase text-muted-foreground">
                    計算の手順
                  </p>
                  <p className="mt-1.5 font-semibold text-foreground">
                    自分の未払い額を計算する
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    審判所で認容された計算方法を手順にしました。要るのは売上記録・シフト表・給与明細の3つです。
                  </p>
                </Link>

                <Link
                  href="/jobs/service-charges/case-story"
                  className="group block card-box p-5 transition hover:border-foreground/40 hover:bg-muted/40"
                >
                  <p className="text-eyebrow font-semibold uppercase text-muted-foreground">
                    実例・裁判記録
                  </p>
                  <p className="mt-1.5 font-semibold text-foreground">
                    未払いで審判所に申立てた記録
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    Acasでの相談からEmployment
                    Tribunalの判決、強制執行まで。実際に認容された計算方法も公開。
                  </p>
                </Link>
              </div>
            </div>

            {content.website && (
              <div className="card-box bg-muted/30 p-5">
                <p className="text-sm font-semibold text-foreground">
                  参考リンク
                </p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  <li>
                    <a
                      href={content.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground underline decoration-muted-foreground/40 underline-offset-2 transition hover:text-foreground"
                    >
                      Acas｜Tips and service charges（英語）
                    </a>
                  </li>
                </ul>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  本記事は一般的な情報提供を目的としたもので、法的助言ではありません。
                  個別の事案については Acas
                  または資格を持つ専門家にご相談ください。
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
