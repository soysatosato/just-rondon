import Link from "next/link";
import { cn } from "@/lib/utils";
import { resolveCrumbs, type BreadcrumbSpec } from "./tree";

/**
 * サイト共通のパンくず。階層は components/navigation/tree.ts が持つ。
 *
 *   <Breadcrumbs path="/column" />                     Home > 英国を読む > コラム
 *   <Breadcrumbs path="/column" current={title} />     …> コラム > 記事タイトル
 *
 * 折り返さず横スクロールさせる。日本語のタイトルは長く、旧実装の
 * flex-wrap ではスマホで3行に膨らんで記事の見出しを押し下げていた。
 * 各項目は CSS で省略する。呼び出し側で name.slice(0, 7) + "..." のような
 * 切り詰めを書かないこと(文字数が合わず途中で切れる場所がばらついていた)。
 */
export default function Breadcrumbs({
  className,
  ...spec
}: BreadcrumbSpec & { className?: string }) {
  const crumbs = resolveCrumbs(spec);

  return (
    <nav
      aria-label="パンくずリスト"
      /*
        上下の py-2.5 と -my-2.5 は、見た目の高さ(24px)を変えずに、リンクの
        押せる範囲を上下 44px まで広げるための余白。リンク側も同じ指定。
      */
      className={cn(
        "-mx-1 -my-2.5 overflow-x-auto px-1 py-2.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
    >
      {/*
        今いるページの項目だけが縮む(flex-1 min-w-0)。以前は列全体を w-max に
        していたので、スマホで記事の題が画面の端から外へはみ出し、文の途中で
        切れて見えていた。いまは残りの幅に収めて「…」で終える。上の階層だけで
        幅を超えるときは、これまでどおり横にスクロールできる。
      */}
      <ol className="flex min-w-full items-center gap-1.5 text-xs leading-6 text-muted-foreground sm:gap-2 sm:text-sm sm:leading-6">
        {crumbs.map((crumb, i) => {
          const isCurrent = i === crumbs.length - 1;

          return (
            <li
              key={`${crumb.label}-${i}`}
              className={cn(
                "flex items-center gap-1.5 sm:gap-2",
                isCurrent ? "min-w-0 flex-1" : "shrink-0"
              )}
            >
              {i > 0 && (
                <span aria-hidden className="select-none text-muted-foreground/40">
                  /
                </span>
              )}

              {isCurrent || !crumb.href ? (
                <span
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "inline-block min-w-0 truncate align-bottom font-medium text-foreground",
                    isCurrent
                      ? "max-w-full sm:max-w-[20rem]"
                      : "max-w-[8rem] sm:max-w-[14rem]"
                  )}
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="-my-2.5 inline-block max-w-[8rem] truncate py-2.5 align-bottom underline-offset-4 transition-colors hover:text-foreground hover:underline sm:max-w-[14rem]"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
