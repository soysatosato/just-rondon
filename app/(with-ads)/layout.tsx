import AdMaxSwitch from "@/components/ads/AdMaxSwitch";
import AdSenseLoader from "@/components/ads/AdSenseLoader";
import SafeIsland from "@/components/shared/SafeIsland";
import type { ReactNode } from "react";

/**
 * このレイアウトに AdSense ユニットは置かない。広告は各ページ側で明示的に配置する。
 *
 * 配下に survey(フォーム)・thanks(送信完了)・dashboard(ログイン後ツール)が
 * 含まれ、コンテンツの無いページへの掲載は AdSense ポリシー違反になる。
 * このレイアウトはサーバーコンポーネントで pathname を読めないため、
 * 除外はクライアント側の広告コンポーネントが lib/ad-placement.ts の
 * allowsAds() で行う。ここに枠を置いても、対象パスでは枠ごと描画されない。
 *
 * AdSense 本体の読み込み(AdSenseLoader)もルートではなくここに置く。
 * これも allowsAds() を見るので、フォーム等では読み込まれない。
 */
export default function WithAdsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      {children}
      {/* 広告の部品が読み込めなくても本文を巻き込まない(SafeIsland.tsx)。 */}
      <SafeIsland>
        <AdSenseLoader />
      </SafeIsland>
      <div className="mt-2 print:hidden">
        <SafeIsland>
          <AdMaxSwitch id="32ceb65479d99deacb56072aecc7aa0b" />
        </SafeIsland>
      </div>
    </div>
  );
}
