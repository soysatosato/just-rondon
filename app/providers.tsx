"use client";

import { ThemeProvider } from "./theme-provider";

/**
 * 本文を包むので、ここに置いた部品が1つ落ちるとページ全体が落ちる。
 * Toaster はここにあったが、Radix の分割ファイルを引くので app/layout.tsx へ
 * 出して SafeIsland で包んだ(components/shared/SafeIsland.tsx)。
 * ここには本文を包む必要のある Provider だけを置く。
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        {children}
      </ThemeProvider>
    </>
  );
}
