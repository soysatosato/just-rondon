/**
 * グローバルナビの定義。サイトの区分とリンクはここだけに書く。
 *
 * デスクトップとモバイルでリンクを二重に手書きしていた結果、片方だけ古いURLが
 * 残って404になっていたため、定義をここ一箇所に集約して両方から描画する。
 * トップページの索引(app/page.tsx)・フッター(MainFooter)・404 もここから描く。
 * 以前はトップの索引だけ別に手書きしていて、同じURLのラベルが21件食い違い、
 * 「ロンドンの外へ」「今週のロンドン」の置き場所まで違っていた。
 *
 * 区分はトップページの大区分と同じで、振り分けの基準もひとつだけ:
 *
 *   観光             = 見る(場所そのもの)。ロンドン市内。
 *   体験する         = する(体験)。ロンドン市内。
 *   ロンドンの外へ   = ロンドン外の目的地。市内かどうかだけで決まるので、
 *                      ロンドン外なら「見る」も「する」もこちらに入る。
 *   旅の準備         = 旅行者の実務(ETA・日程・宿・交通)。
 *   住む・働く       = 在住者の実務(ビザ・住まい・仕事)。
 *   英国を読む       = 読み物(コラム・時事論考・歴史・英語表現)。
 *
 * 鉄道切符の買い方だけは /sightseeing/transport 配下に置いている。
 * 券種の話はロンドン市内と地続きの運賃制度で、transport ハブの
 * basics(運賃と空港)に収まるため。一方 BritRail Pass は
 * 非居住者専用で「周遊する人」だけが必要なので Beyond London に置く。
 */

import { FEATURES, featurePath } from "@/lib/features";

/** アクセント色はトップページのセクションと揃える。Tailwind が拾えるよう文字列で持つ。 */
export type NavAccent = {
  text: string;
  underline: string;
  /** トップの索引・フッターの細い罫。 */
  stripe: string;
};

export const NAV_ACCENTS = {
  red: { text: "text-red-600 dark:text-red-400", underline: "decoration-red-400", stripe: "bg-red-500" },
  amber: { text: "text-amber-700 dark:text-amber-400", underline: "decoration-amber-400", stripe: "bg-amber-500" },
  sky: { text: "text-sky-700 dark:text-sky-400", underline: "decoration-sky-400", stripe: "bg-sky-500" },
  emerald: { text: "text-emerald-700 dark:text-emerald-400", underline: "decoration-emerald-400", stripe: "bg-emerald-500" },
  violet: { text: "text-violet-600 dark:text-violet-400", underline: "decoration-violet-400", stripe: "bg-violet-500" },
  rose: { text: "text-rose-600 dark:text-rose-400", underline: "decoration-rose-400", stripe: "bg-rose-500" },
  // Beyond London(ロンドンの外へ)。
  teal: { text: "text-teal-700 dark:text-teal-400", underline: "decoration-teal-400", stripe: "bg-teal-500" },
  // 旅行プラン作成。記事ではなく道具なので、読み物系のどの色とも被らせない。
  indigo: { text: "text-indigo-600 dark:text-indigo-400", underline: "decoration-indigo-400", stripe: "bg-indigo-500" },
} as const satisfies Record<string, NavAccent>;

export type NavLink = { href: string; label: string };

/** ドロップダウン内の小見出し付きリンク束。見出しは1束だけのときは省く。 */
export type NavGroup = { heading?: string; links: NavLink[] };

export type NavSection =
  | { kind: "link"; label: string; href: string; accent: NavAccent }
  | {
      kind: "menu";
      label: string;
      /** ドロップダウン左に出す英語の区分名。 */
      eyebrow: string;
      /** 区分そのもののハブページ。 */
      href: string;
      hubLabel: string;
      description: string;
      accent: NavAccent;
      groups: NavGroup[];
    };

export const NAV_SECTIONS: NavSection[] = [
  {
    kind: "menu",
    label: "観光",
    eyebrow: "Sightseeing",
    href: "/sightseeing",
    hubLabel: "ロンドン観光ナビ トップ",
    description:
      "ビッグベンやバッキンガム宮殿といった定番から、世界有数のコレクションを無料で公開する美術館まで。まずどこを見るかを決めるための区分です。",
    accent: NAV_ACCENTS.red,
    groups: [
      {
        heading: "観光スポット",
        links: [
          { href: "/sightseeing/must-see", label: "必見スポット" },
          { href: "/sightseeing/areas", label: "エリア別ガイド（街区で歩く）" },
          { href: "/sightseeing/royal-london", label: "ロイヤル・ロンドン" },
          { href: "/sightseeing/free", label: "無料で楽しむロンドン" },
          { href: "/sightseeing/open/sunday", label: "日曜日のロンドン観光" },
          { href: "/sightseeing/open/monday", label: "月曜日に休む観光地" },
          { href: "/sightseeing/all", label: "観光スポット一覧" },
        ],
      },
      {
        heading: "美術館・博物館",
        links: [
          { href: "/museums", label: "美術館ナビ" },
          {
            href: "/museums/best-10-museums",
            label: "絶対に行くべき美術館10選",
          },
          { href: "/museums/best-museums-for-kids", label: "子どもと行く博物館" },
          { href: "/museums/banksy-artworks", label: "街で見つかるバンクシー" },
          { href: "/museums/all-museums", label: "美術館一覧" },
        ],
      },
    ],
  },
  {
    kind: "menu",
    label: "体験する",
    eyebrow: "Things to Do",
    href: "/things-to-do",
    hubLabel: "体験する トップ",
    description:
      "ウエストエンドの観劇、パブでのイギリス料理、映画のロケ地めぐり。場所を訪れるだけでは終わらない、この街ならではの過ごし方。",
    accent: NAV_ACCENTS.amber,
    groups: [
      {
        heading: "観る",
        links: [
          { href: "/musicals", label: "ミュージカル一覧" },
          { href: "/musicals/west-end-tickets", label: "チケットの取り方" },
          { href: "/musicals/west-end-etiquette", label: "観劇のマナー" },
        ],
      },
      {
        heading: "食べる・買う",
        links: [
          { href: "/restaurants", label: "イギリス料理" },
          { href: "/restaurants/must-visit", label: "行くべきレストラン" },
          { href: "/restaurants/pub-etiquette", label: "パブの作法" },
          { href: "/shopping", label: "ロンドンの買い物" },
          { href: "/shopping/markets", label: "マーケット（曜日別）" },
          { href: "/brands", label: "イギリスのブランド" },
          { href: "/souvenirs", label: "ロンドンのお土産" },
        ],
      },
      {
        heading: "テーマで巡る",
        links: [
          { href: "/sightseeing/harry-potter", label: "ハリー・ポッター" },
          {
            href: "/sightseeing/film-locations",
            label: "映画・ドラマのロケ地巡り",
          },
          {
            href: "/sightseeing/football",
            label: "プレミアリーグ観戦",
          },
          {
            href: "/sightseeing/football/fixtures",
            label: "プレミアリーグの日程",
          },
          { href: "/sightseeing/stadium-tours", label: "スタジアムツアー" },
          { href: "/sightseeing/thames-cruise", label: "テムズ川クルーズ" },
          {
            href: "/sightseeing/kids-free-activities",
            label: "子どもと無料で楽しむ",
          },
          // 季節の特集。一覧と各特集のハブを登録表(lib/features.js)から並べる。
          // 日付で出し分けないのは、このメニューがフッターやトップの索引にも
          // 使われ、作り置きのページと実行時で中身が食い違わないようにするため。
          { href: "/events/features", label: "季節の特集" },
          ...FEATURES.map((feature) => ({ href: featurePath(feature), label: feature.title })),
          { href: "/events/calendar", label: "年間イベントカレンダー" },
        ],
      },
    ],
  },
  {
    kind: "menu",
    label: "ロンドンの外へ",
    eyebrow: "Beyond London",
    href: "/beyond-london",
    hubLabel: "Beyond London トップ",
    description:
      "ロンドンを拠点にしたまま、朝出て夜には戻れる範囲へ。街の紹介より先に「どの駅から何分で、往復いくらで、Oysterが使えるのか」を書いています。",
    accent: NAV_ACCENTS.teal,
    groups: [
      {
        heading: "出る前に",
        links: [
          {
            href: "/sightseeing/transport/national-rail",
            label: "鉄道切符の買い方",
          },
          {
            href: "/beyond-london/britrail-pass",
            label: "BritRail Pass の損得",
          },
        ],
      },
      {
        heading: "日帰りで行ける",
        links: [
          { href: "/beyond-london/windsor", label: "ウィンザー" },
          { href: "/beyond-london/oxford", label: "オックスフォード" },
          { href: "/beyond-london/cambridge", label: "ケンブリッジ" },
          {
            href: "/beyond-london/bath-stonehenge",
            label: "バースとストーンヘンジ",
          },
          { href: "/beyond-london/cotswolds", label: "コッツウォルズ" },
          {
            href: "/beyond-london/brighton",
            label: "ブライトンとセブンシスターズ",
          },
          { href: "/beyond-london/canterbury", label: "カンタベリー" },
        ],
      },
      {
        heading: "週末に1泊で",
        links: [
          { href: "/beyond-london/york", label: "ヨーク" },
          { href: "/beyond-london/edinburgh", label: "エディンバラ" },
          { href: "/beyond-london/lake-district", label: "湖水地方" },
          {
            href: "/beyond-london/penzance",
            label: "ペンザンス（寝台列車）",
          },
        ],
      },
    ],
  },
  {
    kind: "menu",
    label: "旅の準備",
    eyebrow: "Traveller Info",
    href: "/travel",
    hubLabel: "旅の準備 トップ",
    description:
      "出発前に済ませる手続きから、現地での移動と滞在まで。何日で何を回り、どこに泊まり、どう動くかを決めるための実務情報。",
    accent: NAV_ACCENTS.sky,
    groups: [
      {
        links: [
          {
            href: "/sightseeing/eta-uk-visa-guide",
            label: "ETA（電子渡航認証）",
          },
          { href: "/sightseeing/itinerary", label: "モデルコース（1〜5日）" },
          { href: "/sightseeing/hotels", label: "宿泊エリアの選び方" },
          {
            href: "/sightseeing/transport",
            label: "交通ガイド（地下鉄・バス・空港）",
          },
          {
            href: "/sightseeing/transport/national-rail",
            label: "鉄道切符の買い方（ロンドン外へ）",
          },
          { href: "/sightseeing/travel-tips", label: "旅の実用情報" },
          { href: "/sightseeing/budget", label: "旅の予算" },
          { href: "/sightseeing/tipping-and-payment", label: "チップと支払い" },
          { href: "/sightseeing/step-free", label: "バリアフリーで回る" },
          { href: "/trouble", label: "トラブル対応（盗難・紛失）" },
          { href: "/events", label: "今週のロンドン（運休・ストライキ）" },
          { href: "/changes", label: "今月変わったロンドン（運賃・料金の改定）" },
          { href: "/prices", label: "ロンドンの物価（ポンドと円で）" },
        ],
      },
    ],
  },
  {
    kind: "menu",
    label: "住む・働く",
    eyebrow: "Resident Info",
    href: "/living",
    hubLabel: "住む・働く トップ",
    description:
      "観光では終わらない人のために。滞在資格をどう取るか、部屋をどう借りるか、口座をどう開くか、体調を崩したらどこに行くか。",
    accent: NAV_ACCENTS.emerald,
    groups: [
      {
        heading: "ビザ",
        links: [
          { href: "/visa", label: "英国ビザガイド トップ" },
          { href: "/visa/uk-visa-guide", label: "ビザ全ルート比較" },
          { href: "/visa/after-arrival", label: "渡英後の手続き" },
        ],
      },
      {
        heading: "住まい探し",
        links: [
          { href: "/housing", label: "住まい探しガイド トップ" },
          { href: "/housing/where-to-live", label: "住むエリアの選び方" },
          {
            href: "/housing/rightmove-zoopla-openrent",
            label: "物件サイトの使い分け",
          },
        ],
      },
      {
        heading: "お金・銀行",
        links: [
          { href: "/money", label: "お金・銀行ガイド トップ" },
          { href: "/money/opening-an-account", label: "渡英直後に開ける口座" },
          { href: "/money/salary-calculator", label: "手取り計算機" },
        ],
      },
      {
        heading: "光熱費・生活の契約",
        links: [
          { href: "/bills", label: "光熱費・契約ガイド トップ" },
          { href: "/bills/council-tax", label: "Council Tax とは" },
        ],
      },
      {
        heading: "医療・NHS",
        links: [
          { href: "/health", label: "医療・NHS ガイド トップ" },
          { href: "/health/gp-registration", label: "GP に登録する" },
        ],
      },
      {
        heading: "食費を抑える",
        links: [{ href: "/food", label: "食費を抑えるコツ トップ" }],
      },
      {
        heading: "働く・労働問題",
        links: [
          { href: "/jobs", label: "労働問題ガイド トップ" },
          {
            href: "/jobs/service-charges",
            label: "サービスチャージの仕組み",
          },
          {
            href: "/jobs/service-charges/stores",
            label: "店舗別サービスチャージ",
          },
          {
            href: "/jobs/service-charges/case-story/check-your-service-charge",
            label: "未払い額を計算する",
          },
        ],
      },
      {
        heading: "出会いと人間関係",
        links: [{ href: "/social", label: "出会いと人間関係 トップ" }],
      },
      {
        // 「旅の準備」にも同じリンクを置いている。月次号は運賃と入場料
        // (旅行者)、光熱費・最低賃金・ビザ(在住者)の両方を扱うため。
        heading: "制度・料金の改定",
        links: [
          { href: "/changes", label: "今月変わったロンドン" },
          { href: "/prices", label: "ロンドンの物価" },
        ],
      },
      {
        // 「旅の準備」にも同じリンクを置いている。トラブルは旅行者と在住者の
        // どちらにも起きるうえ、被害直後の人は区分を選んでから探す余裕がない。
        // 重複を許してでも、両方の導線から1クリックで届くようにしている。
        heading: "トラブル対応",
        links: [
          { href: "/trouble", label: "トラブル対応ガイド トップ" },
          { href: "/trouble/police-report", label: "警察に届け出る" },
        ],
      },
    ],
  },
  {
    kind: "link",
    label: "旅行プランを作る",
    href: "/plan",
    accent: NAV_ACCENTS.indigo,
  },
  {
    kind: "link",
    label: "今週のロンドン",
    href: "/events",
    accent: NAV_ACCENTS.sky,
  },
  {
    kind: "menu",
    label: "英国を読む",
    eyebrow: "Read",
    href: "/reading",
    hubLabel: "英国を読む トップ",
    description:
      "実務情報の先にある、じっくり読むコンテンツ。イギリスの歴史や言葉の面白さを、旅の合間や暮らしのなかで。",
    accent: NAV_ACCENTS.violet,
    groups: [
      {
        links: [
          { href: "/column", label: "コラム" },
          { href: "/modern-britain", label: "英国のいまを論じる" },
          { href: "/history", label: "イギリスの歴史" },
          { href: "/british-english", label: "イギリス英語" },
        ],
      },
    ],
  },
];

export type MenuSection = Extract<NavSection, { kind: "menu" }>;
export type LinkSection = Extract<NavSection, { kind: "link" }>;

export const MENU_SECTIONS = NAV_SECTIONS.filter(
  (s): s is MenuSection => s.kind === "menu",
);
export const LINK_SECTIONS = NAV_SECTIONS.filter(
  (s): s is LinkSection => s.kind === "link",
);

/**
 * 区分のリンクを全部、重複を除いて並べる。区分のハブを先頭に置く。
 * トップページの索引が使う(索引の仕事は網羅なので束は崩してよい)。
 */
export function sectionLinks(section: MenuSection): NavLink[] {
  const seen = new Set<string>();
  const out: NavLink[] = [];
  for (const link of [
    { href: section.href, label: section.hubLabel },
    ...section.groups.flatMap((g) => g.links),
  ]) {
    if (seen.has(link.href)) continue;
    seen.add(link.href);
    out.push(link);
  }
  return out;
}

/**
 * フッター用に、各束の先頭から順に1本ずつ拾って max 本にする。
 * 先頭から詰めると最初の束(「観る」など)だけで埋まってしまうため。
 * ハブは見出しのリンクになるので入れない。
 */
export function featuredLinks(section: MenuSection, max: number): NavLink[] {
  const seen = new Set<string>([section.href]);
  const out: NavLink[] = [];
  const depth = Math.max(...section.groups.map((g) => g.links.length));
  for (let i = 0; i < depth && out.length < max; i++) {
    for (const group of section.groups) {
      const link = group.links[i];
      if (!link || seen.has(link.href)) continue;
      seen.add(link.href);
      out.push(link);
      if (out.length === max) break;
    }
  }
  return out;
}

/**
 * 狭い場所(フッター)に出すときのラベル。ドロップダウン向けの補足
 * 「（地下鉄・バス・空港）」と末尾の「トップ」を落とす。リンク先と元の
 * ラベルは同じなので、別名を持つことにはならない。
 */
export function shortLabel(label: string): string {
  return label.replace(/（[^）]*）$/, "").replace(/\s*トップ$/, "");
}

/**
 * ドロップダウンの列数と幅。Tailwind が静的に拾えるよう、動的生成せず対応表で持つ。
 *
 * 4以上は3列に丸める。「住む・働く」のように束が増えた区分で1列に落ちると、
 * ドロップダウンが縦に伸びて画面に収まらなくなるため。
 *
 * 表を直接引かず、下の groupColsFor / menuWidthFor を通すこと。以前は
 * `GROUP_COLS[n] ?? GROUP_COLS[1]` と引いていたため、「住む・働く」が
 * 9束に増えた時点で表の外に出て1列に落ち、ドロップダウンが画面の下へ突き抜けた。
 */
const GROUP_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-2",
  5: "grid-cols-3",
  6: "grid-cols-3",
  7: "grid-cols-3",
  8: "grid-cols-3",
};

// NavigationMenuContent は md 以上で md:w-auto が効くため、w-* ではなく min-w-* で指定する。
const MENU_WIDTH: Record<number, string> = {
  1: "min-w-[520px]",
  2: "min-w-[680px]",
  3: "min-w-[900px]",
  4: "min-w-[680px]",
  5: "min-w-[900px]",
  6: "min-w-[900px]",
  7: "min-w-[900px]",
  8: "min-w-[900px]",
};

/** 表の範囲(1〜8)に収める。8を超えた束の数は8と同じ3列で組む。 */
function clampGroups(count: number): number {
  return Math.min(Math.max(count, 1), 8);
}

export function groupColsFor(groupCount: number): string {
  return GROUP_COLS[clampGroups(groupCount)];
}

export function menuWidthFor(groupCount: number): string {
  return MENU_WIDTH[clampGroups(groupCount)];
}

/** href が pathname と同じか、その上の階層か。 */
function covers(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * いま開いているページが属する区分(NAV_SECTIONS の href)。ナビに
 * 「現在地」を示すのに使う。決められないときは null(何も示さない)。
 *
 * 決め方は、ナビに並ぶリンク(区分のハブを含む)のうち、URL の頭が
 * いちばん長く一致するものの区分。パンくずの階層(tree.ts)をそのまま
 * 使わないのは、ナビの区分と階層がずれる箇所があるため(交通の切符は
 * 階層では観光の下、ナビでは旅の準備とロンドンの外への下)。
 *
 * 同じリンクを2つの区分に置いている場合(トラブル対応・物価・
 * 今週のロンドンなど)は、パンくずの最上位の区分で決める。それでも
 * 決まらなければ null にする——違う区分を現在地と示すよりよい。
 */
export function currentSectionHref(
  pathname: string,
  ancestorHrefs: string[],
): string | null {
  let best = 0;
  let owners: string[] = [];

  for (const section of NAV_SECTIONS) {
    const hrefs =
      section.kind === "link"
        ? [section.href]
        : [section.href, ...section.groups.flatMap((g) => g.links.map((l) => l.href))];
    const longest = Math.max(
      0,
      ...hrefs.filter((href) => covers(href, pathname)).map((href) => href.length),
    );
    if (longest === 0) continue;
    if (longest > best) {
      best = longest;
      owners = [section.href];
    } else if (longest === best) {
      owners.push(section.href);
    }
  }

  if (owners.length === 1) return owners[0];
  if (owners.length === 0) return null;

  const top = [...ancestorHrefs, pathname].find((href) => owners.includes(href));
  return top ?? null;
}
