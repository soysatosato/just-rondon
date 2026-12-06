import "./globals.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import Providers from "./providers";
import { ClerkProvider } from "@clerk/nextjs";
import { clerkLocalization } from "@/lib/clerk-localization";
import { defaultMetadata } from "./metadata";
import MainFooter from "@/components/home/MainFooter";
import MainNav from "@/components/navbar/MainNav";
import PlanFloatingBar from "@/components/attractions/plan/PlanFloatingBar";
import PlanSync from "@/components/attractions/plan/PlanSync";
import SiteJsonLd from "@/components/seo/SiteJsonLd";
import SearchDialog from "@/components/search/SearchDialog";
import ConsentDefaults from "@/components/consent/ConsentDefaults";
import BrokenImageGuard from "@/components/shared/BrokenImageGuard";
import SafeIsland from "@/components/shared/SafeIsland";
import { Toaster } from "@/components/ui/toaster";

export const metadata = defaultMetadata;

// NEXT_PUBLIC_* はビルド時の文字列置換なので、process.env.X の形で完全に書く必要がある。
// 分割代入するとブラウザバンドルで undefined になり、無言で計測されなくなる。
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const isProduction = process.env.NODE_ENV === "production";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /*
      ログイン状態はクライアント側で解決する。dynamic を渡していないので
      ClerkProvider はページを動的描画に落とさず、記事ページは
      ISR のキャッシュから返る。サーバー側でログイン状態を見るのは
      middleware.ts の matcher に挙げたページだけ。

      これが成り立つのは @clerk/nextjs v6 以降。v5 の ClerkProvider は
      dynamic の有無に関係なく毎回 headers() を読むので、ここに置くだけで
      全ページが動的描画になる。2026-09-21 にここへ入れてから v6 に
      上げるまでの間、全ページが cache-control: private, no-store で
      返り、記事の本文は loading.tsx の骨組みの後ろ(<div hidden>)に
      流し込まれていた。dynamic を渡す・v5 に戻す、はどちらも同じことになる。

      localization に日本語(jaJP をもとに一部を直したもの)を渡しているのは、
      サインイン画面の文言が英語のままだと、日本語で書かれたサイトの中で
      Clerk の画面だけが別サービスに飛ばされたように見えるため。
    */
    <ClerkProvider localization={clerkLocalization}>
      <html lang="ja" suppressHydrationWarning>
        <head>
          {/* 英国・EEA・スイスの同意の初期値。GA の config より先に置く。 */}
          {isProduction && GA_ID && <ConsentDefaults />}
        </head>
        <body className="bg-background text-foreground transition-colors duration-300">
          <SiteJsonLd />
          {/*
            ここから下の部品は SafeIsland で1つずつ包む。Google の描画で JS の
            分割ファイルが1つ欠けただけで、ここの部品が落ちて global-error が
            ページ全体(head と canonical を含む)を置き換えていた
            (components/shared/SafeIsland.tsx)。
          */}
          <Providers>
            {/* 通知のトースト。Providers の外に出したのは SafeIsland.tsx を参照。 */}
            <SafeIsland>
              <Toaster />
            </SafeIsland>
            {/*
              本文へのスキップリンク。キーボードで最初に止まる位置に置く。
              ナビは区分だけで10項目以上あり、無いと毎ページそれを全部
              通らないと本文に届かない。普段は隠し、フォーカスで出す。
            */}
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lg focus:ring-2 focus:ring-ring"
            >
              本文へスキップ
            </a>
            <SafeIsland>
              <MainNav />
            </SafeIsland>
            {/* サイト内検索の画面。どこから開いても同じ1つを使う。 */}
            <SafeIsland>
              <SearchDialog />
            </SafeIsland>
            {/*
              main はここの1つだけ。ページ側の本文の入れ物は
              data-page-main の div にしてある(main が入れ子になると、
              読み上げで本文の領域が2つあることになる)。
              tabIndex=-1 はスキップリンクで飛んだ先にフォーカスを移すため。
            */}
            <main
              id="main-content"
              tabIndex={-1}
              className="container py-4 focus:outline-none"
            >
              {children}
            </main>
            {/* フッター自体はサーバーで描くが、中にブラウザ側の部品を含む。 */}
            <SafeIsland>
              <MainFooter />
            </SafeIsland>
            {/* 組みかけの旅程はどのページからでも開ける。空なら何も出ない。 */}
            <SafeIsland>
              <PlanFloatingBar />
            </SafeIsland>
            {/* ログインしていれば、どのページで変えたプランもアカウントへ送る。 */}
            <SafeIsland>
              <PlanSync />
            </SafeIsland>
            {/* 読み込めなかった画像の「壊れた画像」の印と代替文字を消す。 */}
            <SafeIsland>
              <BrokenImageGuard />
            </SafeIsland>
          </Providers>

          {/*
            AdSense 本体はここで読み込まない。ここに置くと /contact・/sign-in・
            404 など本文の無い画面にも入り、自動広告がそこに出てポリシー違反に
            なる。読み込みは components/ads/AdSenseLoader.tsx を参照。
          */}

          {isProduction && GA_ID && (
            <SafeIsland>
              <GoogleAnalytics gaId={GA_ID} />
            </SafeIsland>
          )}
        </body>
      </html>
    </ClerkProvider>
  );
}
