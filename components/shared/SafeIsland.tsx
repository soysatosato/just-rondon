import { Suspense, type ReactNode } from "react";
import IslandBoundary from "./IslandBoundary";

/**
 * ブラウザで動く部品(client component)を、落ちても周りを巻き込まないように包む。
 *
 * 2026-12-06、Search Console の「インデックス登録をリクエスト」で18本中8本が
 * 「Soft 404・canonical なし」で却下された。Google の描画で JS の分割ファイル
 * (chunk)がいくつか読み込めず(テスト結果では「Other error」)、
 * ChunkLoadError → React #423(Suspense の外で起きたので根元ごと描き直し)→
 * レイアウトの部品も落ちて app/global-error.tsx がページ全体を置き換えていた。
 * global-error には head が無いので canonical も消える。ブラウザでは普通に
 * 表示されるので、人の目では気づけない。
 *
 * Suspense で囲むと、hydration の失敗はこの中だけの描き直しで済み、
 * それでも落ちたら IslandBoundary が fallback(既定は何も出さない)に替える。
 * 本文・見出し・canonical はサーバーで描いた HTML のまま残る。
 *
 * 使いどころ: レイアウトに常駐する部品と、多くのページに入る部品。
 * 本文そのものを持つ部品は包まない(落ちたら本文ごと消えるので、
 * エラー画面と変わらない)。DOM は1つも足さないので見た目は変わらない。
 *
 * 外せないもの: ClerkProvider と Providers(ThemeProvider)は本文を包んで
 * いるので、ここでは囲めない。Providers に入っていた Toaster(Radix の
 * 分割ファイルを引く)は、そのために外へ出して別に包んである。
 */
export default function SafeIsland({
  children,
  fallback = null,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <Suspense fallback={fallback}>
      <IslandBoundary fallback={fallback}>{children}</IslandBoundary>
    </Suspense>
  );
}
