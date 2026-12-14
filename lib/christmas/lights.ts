import type { SeasonItem } from "./types";

/**
 * 通りの灯り。点灯日は各通りの公式発表で確かめたものだけ。
 *
 * コヴェント・ガーデンとトラファルガー広場はマーケット比較のデータ
 * (markets.ts)が持っていて、特集では hubKind で「灯り」の段に置く。
 * ここに同じ場所を二重に書かないこと。
 *
 * 灯りの終わる日はどこも発表しない(例年1月上旬に外される)ので、
 * end は書かない。暦では「終わりは未発表」として出る。
 *
 * 毎年秋にやること: 各通りの公式サイトで点灯日を確かめ、editions に1件足す。
 */

const CHECKED = "2026-11-30";

export const christmasLights: SeasonItem[] = [
  {
    slug: "carnaby-street",
    kind: "lights",
    title: "カーナビー・ストリートの飾り",
    shortTitle: "カーナビー・ストリート",
    engTitle: "Carnaby Street",
    summary:
      "1960年代に流行の発信地だった、歩行者専用の小路。年ごとに趣向を変えた吊り飾りが架かる。通りは200mほどで、数分で端から端まで歩ける。",
    station: "オックスフォード・サーカス駅",
    href: "/sightseeing/christmas-lights#carnaby-street",
    free: true,
    entry: "無料",
    usualTiming: "例年11月上旬に点灯",
    editions: [
      {
        year: 2026,
        start: "2026-11-04",
        label: "点灯は",
        notes: ["今年の飾りは、90年代を題材にした「Press Play on Christmas」。"],
        sources: [
          {
            label: "This is Soho – Carnaby Street Lights Switch On",
            url: "https://www.thisissoho.co.uk/christmas-in-soho/carnaby-street-light-switch-on/",
          },
        ],
        checkedAt: CHECKED,
      },
    ],
    places: [
      { spot: "liberty-london", relation: "nearby" },
      { spot: "hamleys-regent-street", relation: "nearby" },
    ],
  },
  {
    slug: "regent-street",
    kind: "lights",
    title: "リージェント・ストリートの灯り",
    shortTitle: "リージェント・ストリート",
    engTitle: "Regent Street",
    summary:
      "オックスフォード・サーカスからピカデリー・サーカスまで、ゆるく弧を描く大通りの頭上に、天使をかたどった光の飾りが連なる。2016年から続く、ロンドンのクリスマスの顔のような飾り。",
    station: "オックスフォード・サーカス駅、ピカデリー・サーカス駅",
    href: "/sightseeing/christmas-lights#regent-street",
    free: true,
    entry: "無料",
    usualTiming: "例年11月上旬に点灯",
    editions: [
      {
        year: 2026,
        start: "2026-11-05",
        label: "点灯は",
        notes: [
          "12月5日(土)は終日、通りが車両通行止めになる。",
          "2016年に始まった「スピリッツ・オブ・クリスマス」の飾りは今年で10周年。記念の新しい飾りが加わったが、中身は公式も明かしていない。",
        ],
        sources: [
          {
            label: "Regent Street – The Festive Spirits return for 2026",
            url: "https://www.regentstreetonline.com/news/festive-spirits-return-for-2026",
          },
        ],
        checkedAt: "2026-12-14",
      },
    ],
    places: [
      { spot: "hamleys-regent-street", relation: "here" },
      { spot: "piccadilly-circus", relation: "nearby" },
      { spot: "liberty-london", relation: "nearby" },
    ],
  },
  {
    slug: "oxford-street",
    kind: "lights",
    title: "オックスフォード・ストリートの灯り",
    shortTitle: "オックスフォード・ストリート",
    engTitle: "Oxford Street",
    summary:
      "マーブル・アーチからトッテナム・コート・ロードまで約2km続く、ロンドン一の買い物通り。通りの頭上いっぱいに飾りが架かる。",
    station: "ボンド・ストリート駅、オックスフォード・サーカス駅",
    href: "/sightseeing/christmas-lights#oxford-street",
    free: true,
    entry: "無料",
    usualTiming: "例年11月上旬に点灯",
    editions: [
      {
        year: 2026,
        start: "2026-11-09",
        label: "点灯は",
        notes: [
          "今年の灯りは、おなじみの星空の飾りにハリー・ポッターの飾りを重ねたもの。近くのハノーヴァー・スクエアには、ハリー・ポッターのツリーが1月5日まで立つ。",
          "ツリーには30分ごとに雪が降る(日〜水曜は11:00〜16:00、木〜土曜は11:00〜20:30)。",
          "オーチャード・ストリート(セルフリッジズの角)からグレート・ポートランド・ストリートまでの区間は、10月26日から車両通行止めになっている。",
        ],
        sources: [
          {
            label: "Oxford Street – Christmas Light Switch-On 2026",
            url: "https://www.oxfordstreet.co.uk/whats-happening/harry-potter-x-oxford-street-christmas-switch-on-event/",
          },
          {
            label: "Oxford Street – Harry Potter x Oxford Street Christmas",
            url: "https://www.oxfordstreet.co.uk/whats-happening/harry-potter-x-oxford-street-christmas/",
          },
          {
            label: "TfL – Oxford Street",
            url: "https://tfl.gov.uk/modes/driving/oxford-street",
          },
        ],
        checkedAt: "2026-12-14",
      },
    ],
    // 2026年は飾りの一部がハリー・ポッター仕様なので、関連のスポットにも出す。
    places: [
      { spot: "selfridges-london", relation: "here" },
      { spot: "harry-potter-shop-platform-934", relation: "related" },
      { spot: "leadenhall-market-london", relation: "related" },
    ],
  },
  {
    slug: "bond-street",
    kind: "lights",
    title: "ボンド・ストリートの灯り",
    shortTitle: "ボンド・ストリート",
    engTitle: "Bond Street",
    summary:
      "高級ブランドの路面店が並ぶメイフェアの通り。オックスフォード・ストリートから南へ折れるとすぐで、店先の飾りも見どころになる。",
    station: "ボンド・ストリート駅",
    href: "/sightseeing/christmas-lights#bond-street",
    free: true,
    entry: "無料",
    usualTiming: "例年11月中旬に点灯",
    editions: [
      {
        year: 2026,
        start: "2026-11-12",
        label: "点灯は",
        notes: ["王冠の宝石をかたどった今の飾り(クラウン・ジュエルズ)は、今年が最後になる。"],
        sources: [
          {
            label: "Bond Street – Bond Street's magical Christmas lights",
            url: "https://www.bondstreet.co.uk/articles/bond-streets-magical-christmas-lights",
          },
        ],
        checkedAt: CHECKED,
      },
    ],
  },
];
