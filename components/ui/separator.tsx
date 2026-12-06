import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * 区切り線。Radix の Separator と同じ DOM(role・aria-orientation・
 * data-orientation)を、ブラウザ側の JS なしで出す。
 *
 * 以前は @radix-ui/react-separator の client component だった。線を引くだけの
 * 部品でも分割ファイルを1つ読む必要があり、Google の描画でそれが読めないと
 * ページ全体が落ちていた(components/shared/SafeIsland.tsx)。サーバーの
 * ページ23か所で使っているので、JS ごと無くした。asChild は使っていない。
 */
type SeparatorProps = React.HTMLAttributes<HTMLDivElement> & {
  orientation?: "horizontal" | "vertical"
  /** true(既定)なら飾りとして読み上げから外す。 */
  decorative?: boolean
}

const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  (
    { className, orientation = "horizontal", decorative = true, ...props },
    ref
  ) => (
    <div
      ref={ref}
      data-orientation={orientation}
      {...(decorative
        ? { role: "none" }
        : {
            role: "separator",
            "aria-orientation":
              orientation === "vertical" ? ("vertical" as const) : undefined,
          })}
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]",
        className
      )}
      {...props}
    />
  )
)
Separator.displayName = "Separator"

export { Separator }
