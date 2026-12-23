import { seasonYear } from "./season";
import type { SeasonSource, VenueClosure } from "./types";

/**
 * 年末年始の休みと営業(12月24〜26日・31日・1月1日)。
 *
 * 公式サイトに書かれていることだけを載せる。早見表は、書かれている休みを
 * 「休」、短縮営業を「短」にし、休みでない日は openOtherDays が true の館
 * (公式が「◯日以外は毎日開く」と書いている館)だけ「開」にする。それ以外は
 * 「記載なし」のまま——書かれていない日を開館と言い切らない。
 *
 * 載せていない館は「休まない」という意味ではない。年末年始の扱いを公式に
 * 確かめられなかった館は外してある。
 *
 * 公式の営業時間のページが、日ごとの時間を暦のデータで持っている館がある。
 * 2026-12-23 に、ザ・シャード、スタジオツアー、Merlin の5館(ロンドン・アイ、
 * マダム・タッソー、ダンジョン、シーライフ、シュレック)をそこから取った。
 * Merlin の暦は、データに無い日を画面で「Closed」と出す。毎年11〜12月に、
 * まずこの暦を見ると早い(スタジオツアーの暦は翌年の年末まで出ている)。
 *
 * 確かめ方は2通りある。
 *   - 公式ページをそのまま読めた館
 *   - WebFetch が403を返すので、検索エンジンの写しで公式の文面を読んだ館
 *     (大英博物館、NPG、IWM の3館、交通博物館、HRP の3か所、セント・ポール、
 *     ZSL、キュー、ロイヤル・アカデミー、郵便博物館、王室コレクションの2か所、
 *     ハロッズ、フォートナム)
 *
 * デパートの時間は、オックスフォード・ストリートの公式サイトが12月初めに
 * 店ごとの一覧(Festive opening hours)を出す。毎年まずこれを見る。
 *
 * シャーロック・ホームズ博物館は12-14 に読めたが、12-23 は403だったので、
 * 12-14 の確認のまま。
 */

/** 2026-12-14 に読めて、12-23 は読めなかった館。 */
const CHECKED_1214 = "2026-12-14";
/** 2026-12-23 に公式の案内(写しを含む)で、変わっていないことを確かめた館。 */
const RECHECKED = "2026-12-23";
const DEC_24_26 = ["12-24", "12-25", "12-26"];

const IWM: SeasonSource = { label: "IWM London", url: "https://www.iwm.org.uk/visits/iwm-london" };
const TATE: SeasonSource = {
  label: "Tate – Frequently asked questions(テートの全館)",
  url: "https://www.tate.org.uk/about-us/frequently-asked-questions",
};

const OXFORD_STREET: SeasonSource = {
  label: "Oxford Street – Festive opening hours(店ごとの営業時間、2026年12月1日)",
  url: "https://www.oxfordstreet.co.uk/whats-happening/festive-opening-hours/",
};

const ROYAL_PARKS_NYE: SeasonSource = {
  label: "The Royal Parks – 大晦日の公園の閉鎖(2026年)",
  url: "https://www.royalparks.org.uk/get-in-touch/media-centre/news-press-releases/royal-parks-closing-times-over-new-years-eve-2026",
};

export const venueClosures: VenueClosure[] = [
  /* ---------------- 美術館・博物館 ---------------- */
  {
    id: "british-museum",
    name: "大英博物館",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "british-museum-london", relation: "here" },
      { museum: "british-museum", relation: "here" },
    ],
    // 金曜の夜間開館(20:30まで)は、1月1日(金)には無い。
    hours: [{ day: "01-01", text: "10:00〜17:00", season: 2026 }],
    source: { label: "British Museum – Visit", url: "https://www.britishmuseum.org/visit" },
    checkedAt: RECHECKED,
  },
  {
    id: "national-gallery",
    name: "ナショナル・ギャラリー",
    group: "museum",
    closed: [...DEC_24_26, "01-01"],
    openOtherDays: true,
    places: [
      { spot: "national-gallery-london", relation: "here" },
      { museum: "national-gallery", relation: "here" },
    ],
    source: {
      label: "National Gallery – Plan your visit",
      url: "https://www.nationalgallery.org.uk/visiting/plan-your-visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "national-portrait-gallery",
    name: "ナショナル・ポートレート・ギャラリー",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [{ museum: "national-portrait-gallery", relation: "here" }],
    source: { label: "National Portrait Gallery – FAQs", url: "https://www.npg.org.uk/about/faq/" },
    checkedAt: RECHECKED,
  },
  {
    id: "tate-modern",
    name: "テート・モダン",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "tate-modern", relation: "here" },
      { museum: "tate-modern", relation: "here" },
    ],
    source: TATE,
    checkedAt: RECHECKED,
  },
  {
    id: "tate-britain",
    name: "テート・ブリテン",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "tate-britain", relation: "here" },
      { museum: "tate-britain", relation: "here" },
    ],
    source: TATE,
    checkedAt: RECHECKED,
  },
  {
    id: "victoria-and-albert-museum",
    name: "V&A(ヴィクトリア&アルバート博物館)",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    // 金曜の夜間開館(22:00まで)は、1月1日(金)には無い。
    hours: [{ day: "01-01", text: "10:00〜17:45", season: 2026 }],
    places: [{ museum: "victoria-and-albert-museum", relation: "here" }],
    source: {
      label: "V&A – Visit V&A South Kensington",
      url: "https://www.vam.ac.uk/south-kensington/visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "va-east",
    name: "V&Aイースト(ミュージアムとストアハウス)",
    group: "museum",
    // 2館とも同じ案内。31日は木曜なので、ふだんなら22:00までのところ18:00で閉まる。
    closed: DEC_24_26,
    openOtherDays: true,
    hours: [
      { day: "12-31", text: "18:00まで", season: 2026 },
    ],
    places: [
      { museum: "va-east-museum", relation: "here" },
      { museum: "va-east-storehouse", relation: "here" },
    ],
    source: {
      label: "V&A – Visit V&A East Museum",
      url: "https://www.vam.ac.uk/east/museum/visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "young-va",
    name: "ヤングV&A",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "young-va-bethnal-green", relation: "here" },
      { museum: "young-va", relation: "here" },
    ],
    source: {
      label: "V&A – Visit Young V&A",
      url: "https://www.vam.ac.uk/young/visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "natural-history-museum",
    name: "自然史博物館",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "natural-history-museum", relation: "here" },
      { museum: "natural-history-museum", relation: "here" },
    ],
    source: { label: "Natural History Museum – Visit", url: "https://www.nhm.ac.uk/visit.html" },
    checkedAt: RECHECKED,
  },
  {
    id: "science-museum",
    name: "サイエンス・ミュージアム",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "science-museum", relation: "here" },
      { museum: "science-museum", relation: "here" },
    ],
    source: { label: "Science Museum – Visit", url: "https://www.sciencemuseum.org.uk/visit" },
    checkedAt: RECHECKED,
  },
  {
    id: "imperial-war-museum",
    name: "帝国戦争博物館",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "imperial-war-museum", relation: "here" },
      { museum: "imperial-war-museum", relation: "here" },
    ],
    source: IWM,
    checkedAt: RECHECKED,
  },
  {
    id: "churchill-war-rooms",
    name: "チャーチル戦争指令室",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [{ spot: "churchill-war-rooms", relation: "here" }],
    source: {
      label: "IWM – Churchill War Rooms",
      url: "https://www.iwm.org.uk/visits/churchill-war-rooms",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "raf-museum-london",
    name: "英国空軍博物館(ロンドン)",
    group: "museum",
    closed: [...DEC_24_26, "01-01"],
    openOtherDays: true,
    season: 2026,
    places: [{ museum: "royal-air-force-museum", relation: "here" }],
    source: {
      label: "RAF Museum London – Opening times",
      url: "https://www.rafmuseum.org.uk/london/plan-your-day/opening-times/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "wallace-collection",
    name: "ウォレス・コレクション",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [{ museum: "the-wallace-collection", relation: "here" }],
    source: { label: "The Wallace Collection – Visit", url: "https://www.wallacecollection.org/visit/" },
    checkedAt: RECHECKED,
  },
  {
    id: "kenwood-house",
    name: "ケンウッド・ハウス",
    group: "museum",
    // English Heritage の年末年始の案内に「27日〜1月3日は毎日開く」とある。
    closed: DEC_24_26,
    openOtherDays: true,
    season: 2026,
    notes: ["庭園は毎日開き、カフェの休みは25日だけ。"],
    places: [
      { spot: "kenwood-house-hampstead", relation: "here" },
      { museum: "kenwood-house", relation: "here" },
    ],
    source: {
      label: "English Heritage – Kenwood Prices and Opening Times",
      url: "https://www.english-heritage.org.uk/visit/places/kenwood/prices-and-opening-times/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "design-museum",
    name: "デザイン博物館",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    season: 2026,
    places: [{ museum: "design-museum", relation: "here" }],
    source: {
      label: "Design Museum – Opening hours",
      url: "https://designmuseum.org/plan-your-visit/opening-hours",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "london-transport-museum",
    name: "ロンドン交通博物館",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "london-transport-museum", relation: "here" },
      { museum: "london-transport-museum", relation: "here" },
    ],
    source: {
      label: "London Transport Museum – Christmas",
      url: "https://www.ltmuseum.co.uk/christmas",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "postal-museum",
    name: "郵便博物館(メール・レール)",
    group: "museum",
    closed: DEC_24_26,
    season: 2026,
    notes: ["ふだん休みの月曜も、28日は開く。"],
    places: [
      { spot: "postal-museum", relation: "here" },
      { museum: "postal-museum", relation: "here" },
    ],
    source: {
      label: "The Postal Museum – Visit us",
      url: "https://www.postalmuseum.org/visit-us/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "london-museum-docklands",
    name: "ドックランズ博物館",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [{ museum: "london-museum-docklands", relation: "here" }],
    source: {
      label: "London Museum Docklands – Visit",
      url: "https://www.londonmuseum.org.uk/docklands/visit/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "national-maritime-museum",
    name: "国立海洋博物館",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [{ museum: "national-maritime-museum", relation: "here" }],
    source: {
      label: "Royal Museums Greenwich – Plan your visit to the National Maritime Museum",
      url: "https://www.rmg.co.uk/national-maritime-museum/plan-your-visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "queens-house",
    name: "クイーンズ・ハウス",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "queens-house-greenwich", relation: "here" },
      { museum: "queens-house", relation: "here" },
    ],
    source: {
      label: "Royal Museums Greenwich – Plan your visit to the Queen's House",
      url: "https://www.rmg.co.uk/queens-house/plan-your-visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "cutty-sark",
    name: "カティサーク",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [
      { spot: "cutty-sark", relation: "here" },
      { museum: "cutty-sark", relation: "here" },
    ],
    source: {
      label: "Royal Museums Greenwich – Plan your visit to Cutty Sark",
      url: "https://www.rmg.co.uk/cutty-sark/plan-your-visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "royal-observatory",
    name: "グリニッジ天文台",
    group: "museum",
    closed: [],
    closedFrom: "2026-11-02",
    notes: [
      "改修のための全館の休館。本初子午線の中庭は2027年夏に再開する予定で(券の発売は2027年1月)、改修全体は2028年春までに終わる予定。",
    ],
    places: [
      { spot: "royal-observatory-greenwich", relation: "here" },
      { museum: "royal-observatory-greenwich", relation: "here" },
    ],
    source: {
      label: "Royal Museums Greenwich – Royal Observatory transformation",
      url: "https://www.rmg.co.uk/royal-observatory/transformation",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "sherlock-holmes-museum",
    name: "シャーロック・ホームズ博物館",
    group: "museum",
    closed: ["12-25"],
    openOtherDays: true,
    hours: [{ day: "12-24", text: "9:30〜16:00" }],
    places: [{ museum: "sherlock-holmes-museum", relation: "here" }],
    source: {
      label: "Sherlock Holmes Museum – Christmas Opening Hours",
      url: "https://www.sherlock-holmes.co.uk/christmas-opening-hours/",
    },
    checkedAt: CHECKED_1214,
  },
  {
    id: "charles-dickens-museum",
    name: "チャールズ・ディケンズ博物館",
    group: "museum",
    closed: ["12-25", "12-26", "01-01"],
    // 12月の案内は1日ずつ営業を書いていて、早見表の5日(24・25・26・31・1日)は
    // どれも載っている。31日は「10:00〜17:00に開く」なので、開として出す。
    openOtherDays: true,
    season: 2026,
    hours: [{ day: "12-24", text: "特別公開(予約制)" }],
    notes: [
      "24日はイブの特別公開(10:00〜18:00)で、ふつうの入館券では入れず、特別公開の券が要る。",
      "23日は18:00まで、27〜31日と1月2・3日は10:00〜17:00に開く。1月4・5日は休み。",
    ],
    places: [{ museum: "charles-dickens-museum", relation: "here" }],
    source: {
      label: "Charles Dickens Museum – Christmas opening hours",
      url: "https://dickensmuseum.com/pages/christmas-opening-hours",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "british-library",
    name: "大英図書館",
    group: "museum",
    // 12日・13日(土・日)はセント・パンクラスの建物ごと閉まる。27・28日も休み。
    closed: ["12-12", "12-13", "12-24", "12-25", "12-26", "12-27", "12-28", "01-01"],
    season: 2026,
    hours: [{ day: "12-31", text: "9:30〜17:00" }],
    notes: ["29・30日はふだんどおり開く。"],
    places: [{ museum: "british-library", relation: "here" }],
    source: {
      label: "British Library – Visit(Christmas and New Year opening times)",
      url: "https://www.bl.uk/visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "courtauld-gallery",
    name: "コートールド・ギャラリー",
    group: "museum",
    closed: ["12-25", "12-26"],
    season: 2026,
    hours: [
      { day: "12-24", text: "10:00〜15:00" },
      { day: "12-31", text: "10:00〜15:00" },
      { day: "01-01", text: "12:00〜18:00" },
    ],
    notes: ["1月2〜5日は19:00まで、6〜10日は20:00まで、ふだんより遅くまで開く。"],
    places: [
      { spot: "courtauld-gallery", relation: "here" },
      { museum: "courtauld-gallery", relation: "here" },
    ],
    source: {
      label: "The Courtauld – Plan your visit(Christmas and New Year 2026/27)",
      url: "https://courtauld.ac.uk/gallery/plan-your-visit/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "royal-academy-of-arts",
    name: "ロイヤル・アカデミー・オブ・アーツ",
    group: "museum",
    closed: DEC_24_26,
    season: 2026,
    hours: [
      { day: "12-31", text: "10:00〜18:00" },
      { day: "01-01", text: "12:00〜21:00" },
    ],
    notes: ["ふだん休みの月曜も、28日は開く。"],
    places: [
      { spot: "royal-academy-of-arts", relation: "here" },
      { museum: "royal-academy-of-arts", relation: "here" },
    ],
    source: {
      label: "Royal Academy of Arts – Opening times",
      url: "https://www.royalacademy.org.uk/page/opening-times",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "kings-gallery",
    name: "キングズ・ギャラリー(バッキンガム宮殿)",
    group: "museum",
    // 6月の一覧では25・26日だけだったが、10月の一覧で23〜26日に広がった。
    // 31日と1日を名指しした公式の案内は見つからないので「記載なし」のまま。
    closed: ["12-23", ...DEC_24_26],
    season: 2026,
    places: [
      { spot: "kings-gallery-buckingham-palace", relation: "here" },
      { museum: "kings-gallery", relation: "here" },
    ],
    source: {
      label: "Royal Collection Trust – Opening times and closure list(2026年10月8日、PDF)",
      url: "https://media.rct.uk/sites/default/files/2026-10/08-10-2026%20Opening%20times%20and%20closure%20list.pdf",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "sir-john-soanes-museum",
    name: "サー・ジョン・ソーンズ博物館",
    group: "museum",
    // ふだんは月・火曜が休み(祝日は開く)。年末の案内は「27日と30日〜1月3日は
    // ふだんどおり開く」と書いているので、早見表の31日と1日は開として出す。
    // 1月4〜12日は保存の作業で休む。
    closed: [
      "12-24",
      "12-25",
      "12-26",
      "12-28",
      "12-29",
      "01-04",
      "01-05",
      "01-06",
      "01-07",
      "01-08",
      "01-09",
      "01-10",
      "01-11",
      "01-12",
    ],
    openOtherDays: true,
    season: 2026,
    notes: ["27日と、30日〜1月3日はふだんどおり開く(10:00〜17:00)。1月4〜12日の休みは保存の作業のため。"],
    places: [
      { museum: "sir-john-soanes-museum", relation: "here" },
      { spot: "sir-john-soanes-museum", relation: "here" },
    ],
    source: {
      label: "Sir John Soane's Museum – Visit(Christmas and New Year Opening Hours)",
      url: "https://www.soane.org/your-visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "london-museum-smithfield",
    name: "ロンドン・ミュージアム(スミスフィールド)",
    group: "museum",
    closed: DEC_24_26,
    // 公式は「両館とも12月24〜26日は休み」と書き、開館時間は曜日ごとに毎日を
    // 示している(日〜木 10:00〜18:00、金・土 10:00〜23:00)。開館した年なので、
    // 毎年の決まりとは書かず season を付ける。
    openOtherDays: true,
    season: 2026,
    hours: [{ day: "01-01", text: "10:00〜18:00" }],
    notes: ["1月1日(金)と2日(土)は夜間開館がなく、18:00で閉まる。金・土の23:00までの開館は1月8日から。"],
    places: [
      { museum: "london-museum-smithfield", relation: "here" },
      { spot: "london-museum-smithfield", relation: "here" },
    ],
    source: {
      label: "London Museum – Visit",
      url: "https://www.londonmuseum.org.uk/visit/",
    },
    checkedAt: RECHECKED,
  },

  /* ---------------- 名所・眺め・動物 ---------------- */
  {
    id: "tower-of-london",
    name: "ロンドン塔",
    group: "sight",
    closed: [...DEC_24_26, "01-01"],
    openOtherDays: true,
    places: [{ spot: "tower-of-london", relation: "here" }],
    source: {
      label: "Historic Royal Palaces – Tower of London opening and closing times",
      url: "https://www.hrp.org.uk/tower-of-london/visit/opening-and-closing-times/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "tower-bridge",
    name: "タワーブリッジ(内部の見学)",
    group: "sight",
    closed: DEC_24_26,
    openOtherDays: true,
    hours: [{ day: "01-01", text: "10:00から" }],
    places: [{ spot: "london-tower-bridge", relation: "here" }],
    source: {
      label: "Tower Bridge – Visitor information",
      url: "https://www.towerbridge.org.uk/plan-your-visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "hms-belfast",
    name: "HMS ベルファスト",
    group: "sight",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [{ spot: "hms-belfast", relation: "here" }],
    source: { label: "IWM – HMS Belfast", url: "https://www.iwm.org.uk/visits/hms-belfast" },
    checkedAt: RECHECKED,
  },
  {
    id: "westminster-abbey",
    name: "ウェストミンスター寺院",
    group: "sight",
    closed: [],
    season: 2026,
    // 公式の「開館時間と料金」の暦に、見学できる日と時間が1日ずつ入っている。
    // 24日と25日、日曜(27日・1月3日)は見学の時間が無く、礼拝だけ。
    worshipOnly: ["12-24", "12-25"],
    hours: [
      { day: "12-26", text: "10:00〜15:00" },
      { day: "12-31", text: "9:30〜15:30" },
      { day: "01-01", text: "10:00〜15:30" },
    ],
    notes: [
      "23日の見学は12:00まで。28〜31日は9:30〜15:30、1月2日は9:00〜15:00に見学できる。",
      "日曜(27日と1月3日)も礼拝のためだけに開き、観光の見学はできない。",
    ],
    places: [{ spot: "westminster-abbey", relation: "here" }],
    source: {
      label: "Westminster Abbey – Opening times and prices",
      url: "https://www.westminster-abbey.org/visit-us/opening-times-and-prices",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "st-pauls-cathedral",
    name: "セント・ポール大聖堂",
    group: "sight",
    closed: [],
    season: 2026,
    // 見学の時間が変わる日をまとめた公式のPDF(2026年8月〜2027年2月)から。
    // 31日は何も書かれていないので「記載なし」のまま。
    worshipOnly: ["12-25"],
    hours: [
      { day: "12-24", text: "最終入場13:15" },
      { day: "12-26", text: "9:00から" },
      { day: "01-01", text: "9:00から" },
    ],
    notes: [
      "24日23:00からの深夜の聖餐式と、25日11:00からの聖餐式、15:00からの夕べの祈りには、無料・券なしで加われる。",
      "日曜(27日と1月3日)は礼拝だけで、観光の見学はできない。",
    ],
    places: [{ spot: "st-pauls-cathedral", relation: "here" }],
    source: {
      label: "St Paul's Cathedral – Planned closures(2026年8月〜2027年2月、PDF)",
      url: "https://www.stpauls.co.uk/sites/default/files/2026-08/st_pauls_cathedral_planned_closures_august_2026_-_february_2027.pdf",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "london-eye",
    name: "ロンドン・アイ",
    group: "sight",
    closed: ["12-25"],
    // 31日は、日ごとの暦では14:00、年越し花火の案内のページでは15:00まで。
    // 早いほうを出し、もう一方も書いておく。
    hours: [
      { day: "12-24", text: "10:00〜17:30", season: 2026 },
      { day: "12-26", text: "10:00〜20:30", season: 2026 },
      { day: "12-31", text: "9:30〜14:00(15:00までとする公式の案内もある)", season: 2026 },
      { day: "01-01", text: "10:00〜20:30", season: 2026 },
    ],
    notes: ["1月には毎年、点検のための休みがある(2027年は1月11〜24日)。"],
    places: [{ spot: "london-eye", relation: "here" }],
    source: {
      label: "London Eye – Opening & Closing Times",
      url: "https://www.londoneye.com/plan-your-visit/before-you-visit/opening-hours/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "sky-garden",
    name: "スカイガーデン",
    group: "sight",
    closed: ["12-25"],
    // 31日の早じまいは2026年の貸切の催しのため。その年の休みの表なので season を付ける。
    season: 2026,
    hours: [
      { day: "12-24", text: "18:00まで" },
      { day: "12-31", text: "16:00まで" },
    ],
    notes: [
      "31日は貸切の催しのため16:00で閉まる。",
      "1月4日(月)は点検の日で、18:30まで閉まる。",
    ],
    places: [{ spot: "sky-garden-london", relation: "here" }],
    source: {
      label: "Sky Garden – Closure Dates",
      url: "https://skygarden.london/sky-garden-closure-dates/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "madame-tussauds",
    name: "マダム・タッソー",
    group: "sight",
    closed: ["12-25"],
    openOtherDays: true,
    hours: [
      { day: "12-24", text: "9:00〜16:00(最終入場14:00)", season: 2026 },
      { day: "12-26", text: "10:00〜20:00(最終入場18:00)", season: 2026 },
      { day: "12-31", text: "9:00〜20:00(最終入場18:00)", season: 2026 },
      { day: "01-01", text: "10:00〜19:00(最終入場17:00)", season: 2026 },
    ],
    places: [{ spot: "madame-tussauds-london", relation: "here" }],
    source: {
      label: "Madame Tussauds London – Opening Times",
      url: "https://www.madametussauds.com/london/plan-your-visit/before-you-visit/opening-hours/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "london-dungeon",
    name: "ロンドン・ダンジョン",
    group: "sight",
    closed: ["12-25"],
    hours: [
      { day: "12-24", text: "10:00〜15:00", season: 2026 },
      { day: "12-26", text: "11:00〜17:00", season: 2026 },
      { day: "12-31", text: "10:00〜15:00", season: 2026 },
      { day: "01-01", text: "11:00〜17:00", season: 2026 },
    ],
    places: [{ spot: "london-dungeon", relation: "here" }],
    source: {
      label: "The London Dungeon – Opening Hours",
      url: "https://www.thedungeons.com/london/plan-your-visit/before-you-visit/opening-hours/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "shreks-adventure",
    name: "シュレック・アドベンチャー",
    group: "sight",
    closed: ["12-25"],
    hours: [
      { day: "12-24", text: "10:00〜15:00", season: 2026 },
      { day: "12-26", text: "11:00〜16:00", season: 2026 },
      { day: "12-31", text: "10:00〜15:00", season: 2026 },
      { day: "01-01", text: "11:00〜16:00", season: 2026 },
    ],
    places: [{ spot: "shreks-adventure-london", relation: "here" }],
    source: {
      label: "Shrek's Adventure! London – Opening & Closing Times",
      url: "https://www.shreksadventure.com/plan-your-visit/before-you-visit/opening-hours/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "sea-life-london",
    name: "シーライフ・ロンドン水族館",
    group: "sight",
    closed: ["12-25"],
    season: 2026,
    hours: [
      { day: "12-24", text: "10:00〜16:00(最終入場15:00)" },
      { day: "12-26", text: "11:00〜18:00(最終入場17:00)" },
      { day: "12-31", text: "10:00〜16:00(最終入場15:00)" },
      { day: "01-01", text: "11:00〜19:00(最終入場18:00)" },
    ],
    places: [{ spot: "sea-life-london-aquarium", relation: "here" }],
    source: {
      label: "SEA LIFE London – Opening Hours",
      url: "https://www.visitsealife.com/london/plan-your-visit/before-you-visit/opening-hours/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "warner-bros-studio-tour",
    name: "スタジオツアー(ハリー・ポッター)",
    group: "sight",
    // 公式の暦は2027年の年末まで出ていて、2026年も2027年も25・26日が休み。
    closed: ["12-25", "12-26"],
    hours: [
      { day: "12-24", text: "8:30〜18:00(最後の回は14:30)", season: 2026 },
      { day: "12-31", text: "8:30〜18:00(最後の回は14:30)", season: 2026 },
      { day: "01-01", text: "10:30〜20:00(最後の回は16:00)", season: 2026 },
    ],
    places: [{ spot: "warner-bros-studio-tour-harry-potter", relation: "here" }],
    source: {
      label: "Warner Bros. Studio Tour London – Opening Times",
      url: "https://www.wbstudiotour.co.uk/plan-your-visit/opening-times/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "london-zoo",
    name: "ロンドン動物園",
    group: "sight",
    closed: ["12-25"],
    openOtherDays: true,
    places: [{ spot: "london-zoo", relation: "here" }],
    source: {
      label: "London Zoo – Opening Times",
      url: "https://www.londonzoo.org/plan-your-visit/opening-times",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "kew-gardens",
    name: "キュー・ガーデン(昼の庭園)",
    group: "sight",
    closed: ["12-24", "12-25"],
    openOtherDays: true,
    notes: ["夜のクリスマス・アット・キューは24日も21:00まで開く(25日は休み)。"],
    places: [{ spot: "kew-gardens-london", relation: "here" }],
    source: {
      label: "Kew – Opening and closing times",
      url: "https://www.kew.org/kew-gardens/visit-kew-gardens/opening-and-closing-times",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "hampton-court-palace",
    name: "ハンプトン・コート宮殿",
    group: "sight",
    closed: DEC_24_26,
    season: 2026,
    notes: ["26日は庭の一部(ウィルダネス)だけ開き、宮殿と迷路は休み。27〜30日は19:30まで開く(最後の入場17:30)。"],
    places: [{ spot: "hampton-court-palace", relation: "here" }],
    source: {
      label: "Historic Royal Palaces – Hampton Court Palace opening and closing times",
      url: "https://www.hrp.org.uk/hampton-court-palace/visit/opening-and-closing-times/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "kensington-palace",
    name: "ケンジントン宮殿",
    group: "sight",
    closed: DEC_24_26,
    season: 2026,
    notes: ["27日は10:00〜16:00に開く(最終入場15:00)。"],
    places: [{ spot: "kensington-palace", relation: "here" }],
    source: {
      label: "Historic Royal Palaces – Kensington Palace opening and closing times",
      url: "https://www.hrp.org.uk/kensington-palace/visit/opening-and-closing-times/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "windsor-castle",
    name: "ウィンザー城",
    group: "sight",
    // 31日と1日は開く曜日だが、公式の案内に「開く」とまでは書かれていないので「記載なし」のまま。
    closed: ["12-23", ...DEC_24_26],
    season: 2026,
    notes: ["ふだんは火・水曜が休みで、29日の火曜は開く。31日(木)と1月1日(金)は、休館の一覧に入っていない。"],
    places: [{ spot: "windsor-castle", relation: "here" }],
    source: {
      label: "Royal Collection Trust – Opening times and closure list(2026年10月8日、PDF)",
      url: "https://media.rct.uk/sites/default/files/2026-10/08-10-2026%20Opening%20times%20and%20closure%20list.pdf",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "the-view-from-the-shard",
    name: "ザ・シャード(展望台)",
    group: "sight",
    closed: DEC_24_26,
    season: 2026,
    hours: [
      { day: "12-31", text: "10:00〜17:00" },
      { day: "01-01", text: "11:00〜19:00" },
    ],
    notes: ["ふだん休みの月・火曜も、28・29日は開く(11:00〜19:00)。入場は閉まる1時間前まで。"],
    places: [{ spot: "the-view-from-the-shard", relation: "here" }],
    source: {
      label: "The View from The Shard – Opening Times(営業のカレンダー)",
      url: "https://www.theviewfromtheshard.com/opening-times/",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "primrose-hill",
    name: "プリムローズ・ヒル",
    group: "sight",
    closed: ["12-31"],
    season: 2026,
    hours: [{ day: "01-01", text: "6:00から" }],
    notes: ["年越しの人出に備えて、12月30日20:00から1月1日6:00まで閉まる。"],
    places: [
      { spot: "primrose-hill", relation: "here" },
      { spot: "regents-park", relation: "nearby" },
    ],
    source: ROYAL_PARKS_NYE,
    checkedAt: RECHECKED,
  },
  {
    id: "greenwich-park",
    name: "グリニッジ・パーク",
    group: "sight",
    closed: [],
    season: 2026,
    hours: [{ day: "12-31", text: "18:00ごろに門が閉まる" }],
    places: [{ spot: "greenwich-park", relation: "here" }],
    source: ROYAL_PARKS_NYE,
    checkedAt: RECHECKED,
  },
  {
    id: "st-jamess-park",
    name: "セント・ジェームズ・パーク",
    group: "sight",
    closed: [],
    season: 2026,
    hours: [{ day: "12-31", text: "17:00から東側に入れない" }],
    places: [{ spot: "st-jamess-park", relation: "here" }],
    source: ROYAL_PARKS_NYE,
    checkedAt: RECHECKED,
  },
  {
    id: "planetarium",
    name: "ピーター・ハリソン・プラネタリウム",
    group: "sight",
    closed: [],
    closedFrom: "2025-09-08",
    notes: ["天文台の改修に先立つ休館で、再開の日は発表されていない。そのあいだの上映は国立海洋博物館で行う。"],
    places: [{ spot: "peter-harrison-planetarium-greenwich", relation: "here" }],
    source: {
      label: "Royal Museums Greenwich – Royal Observatory closures",
      url: "https://www.rmg.co.uk/royal-observatory/plan-your-visit/closures",
    },
    checkedAt: RECHECKED,
  },

  /* ---------------- 店・市場 ---------------- */
  {
    id: "harrods",
    name: "ハロッズ",
    group: "shop",
    closed: ["12-25"],
    hours: [
      { day: "12-24", text: "10:00〜17:00", season: 2026 },
      { day: "12-26", text: "10:00〜21:00", season: 2026 },
      { day: "12-27", text: "11:30〜18:00(12:00までは見て回るだけ)", season: 2026 },
      { day: "12-31", text: "10:00〜19:00", season: 2026 },
      { day: "01-01", text: "12:00〜21:00", season: 2026 },
    ],
    places: [{ spot: "harrods-london", relation: "here" }],
    source: {
      label: "Harrods – Plan Your Visit to Store",
      url: "https://www.harrods.com/en-gb/c/plan-your-visit",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "selfridges",
    name: "セルフリッジズ",
    group: "shop",
    closed: ["12-25"],
    hours: [
      { day: "12-24", text: "9:00〜17:30", season: 2026 },
      { day: "12-26", text: "9:00〜22:00", season: 2026 },
      { day: "12-31", text: "9:00〜20:00", season: 2026 },
      { day: "01-01", text: "10:00〜21:00", season: 2026 },
    ],
    places: [{ spot: "selfridges-london", relation: "here" }],
    source: OXFORD_STREET,
    checkedAt: RECHECKED,
  },
  {
    id: "liberty",
    name: "リバティ",
    group: "shop",
    closed: ["12-25"],
    hours: [
      { day: "12-24", text: "9:00〜17:00", season: 2026 },
      { day: "12-26", text: "10:00〜20:00", season: 2026 },
      { day: "12-27", text: "11:30〜18:00(12:00までは見て回るだけ)", season: 2026 },
      { day: "12-31", text: "10:00〜20:00", season: 2026 },
      { day: "01-01", text: "11:00〜20:00", season: 2026 },
    ],
    places: [{ spot: "liberty-london", relation: "here" }],
    source: {
      label: "Liberty – Directions & Opening Hours",
      url: "https://www.libertylondon.com/uk/information-hub",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "fortnum-and-mason",
    name: "フォートナム・アンド・メイソン(ピカデリー)",
    group: "shop",
    closed: ["12-25", "12-26"],
    season: 2026,
    hours: [
      { day: "12-24", text: "9:00〜18:00" },
      { day: "12-31", text: "10:00〜18:00" },
      { day: "01-01", text: "11:00〜19:00" },
    ],
    places: [{ spot: "fortnum-and-mason", relation: "here" }],
    source: {
      label: "Fortnum & Mason – Piccadilly",
      url: "https://www.fortnumandmason.com/piccadilly",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "john-lewis-oxford-street",
    name: "ジョン・ルイス(オックスフォード・ストリート)",
    group: "shop",
    closed: ["12-25", "12-26", "01-01"],
    season: 2026,
    hours: [
      { day: "12-24", text: "10:00〜18:00" },
      { day: "12-31", text: "10:00〜18:00" },
    ],
    places: [],
    source: OXFORD_STREET,
    checkedAt: RECHECKED,
  },
  {
    id: "bicester-village",
    name: "ビスター・ヴィレッジ",
    group: "shop",
    closed: ["12-25"],
    hours: [
      { day: "12-24", text: "9:00〜17:00", season: 2026 },
      { day: "12-26", text: "8:00〜21:00", season: 2026 },
      { day: "12-27", text: "9:00〜20:00(高級ブランドの多くは11:30〜18:00)", season: 2026 },
      { day: "12-31", text: "9:00〜17:00", season: 2026 },
      { day: "01-01", text: "10:00〜20:00", season: 2026 },
    ],
    places: [{ spot: "bicester-village", relation: "here" }],
    source: {
      label: "Bicester Village – Opening Hours",
      url: "https://www.thebicestercollection.com/bicester-village/en/opening-hours/",
    },
    checkedAt: RECHECKED,
  },
  {
    /*
      個々の店の告知ではなく法律。イングランドとウェールズでは、床面積
      280㎡を超える店はクリスマス当日に開けない(日曜でも平日でも)。
      店ごとの時間は上の行。ここの places には、自分の行が無い店と、その年
      だけの行(season つき)しか無い店を入れる。
    */
    id: "large-shops",
    name: "デパートなどの大型店",
    group: "shop",
    closed: ["12-25"],
    notes: [
      "床面積が280㎡を超える店は、法律でクリスマス当日に開けない(2004年クリスマス営業法)。",
    ],
    places: [
      { spot: "fortnum-and-mason", relation: "here" },
      { spot: "hamleys-regent-street", relation: "here" },
    ],
    source: {
      label: "legislation.gov.uk – Christmas Day (Trading) Act 2004 解説",
      url: "https://www.legislation.gov.uk/ukpga/2004/26/notes",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "borough-market",
    name: "バラ・マーケット",
    group: "shop",
    closed: ["12-25", "12-26", "12-27", "01-01"],
    season: 2026,
    hours: [
      { day: "12-24", text: "8:00〜15:00" },
      { day: "12-31", text: "10:00〜15:00" },
    ],
    notes: [
      "11月30日から12月いっぱいは、日曜を含めて毎日開く(25〜27日を除く)。23日は18:00まで。",
      "1月2日からふだんの営業に戻る。",
    ],
    places: [{ spot: "borough-market", relation: "here" }],
    source: {
      label: "Borough Market – Festive opening times 2026",
      url: "https://boroughmarket.org.uk/events/bank-holiday-opening-times/",
    },
    checkedAt: RECHECKED,
  },
];

/** 早見表の段の名前と並び。 */
export const CLOSURE_GROUPS: { key: VenueClosure["group"]; label: string }[] = [
  { key: "museum", label: "美術館・博物館" },
  { key: "sight", label: "名所・眺め・動物" },
  { key: "shop", label: "店・市場" },
];

/** その年の案内がその日に当てはまるか(season の無い決まりは毎年当てはまる)。 */
function inSeason(closure: VenueClosure, date: string): boolean {
  return closure.season === undefined || closure.season === seasonYear(date);
}

/** その年に使う「その日だけの時間」(season の無い時間は毎年使う)。 */
export function hoursFor(closure: VenueClosure, year: number) {
  return (closure.hours ?? []).filter((h) => h.season === undefined || h.season === year);
}

/** 長期休館の期間中か。 */
export function isLongTermClosed(closure: VenueClosure, date: string): boolean {
  return (
    !!closure.closedFrom &&
    date >= closure.closedFrom &&
    (!closure.reopens || date < closure.reopens)
  );
}

/**
 * その場所が date の時点で長期休館中なら、その休館を返す。
 *
 * 季節の帯(SeasonBand)は10月〜1月上旬にしか出ないので、帯だけに頼ると、
 * 1月以降の館ページは休館中でも開館時間を出し続ける。館ページの「本日」の
 * 欄は季節に関係なくここから引く。対象は relation が "here" の場所だけ
 * (近くの館が閉まっていることは、その館の休みではない)。
 */
export function longTermClosureFor(
  place: { spot?: string; museum?: string },
  date: string,
): VenueClosure | null {
  return (
    venueClosures.find(
      (closure) =>
        isLongTermClosed(closure, date) &&
        closure.places.some(
          (p) =>
            p.relation === "here" &&
            ((!!place.museum && p.museum === place.museum) ||
              (!!place.spot && p.spot === place.spot)),
        ),
    ) ?? null
  );
}

/** その日("YYYY-MM-DD")に休むか。 */
export function isClosedOn(closure: VenueClosure, date: string): boolean {
  if (isLongTermClosed(closure, date)) return true;
  return inSeason(closure, date) && closure.closed.includes(date.slice(5));
}

export type HolidayCell =
  | { kind: "closed"; longTerm: boolean }
  | { kind: "short"; text: string }
  | { kind: "worship" }
  | { kind: "open" }
  | { kind: "unknown" };

/** 早見表の1マス。 */
export function holidayCell(closure: VenueClosure, date: string): HolidayCell {
  if (isClosedOn(closure, date)) {
    return { kind: "closed", longTerm: isLongTermClosed(closure, date) };
  }
  if (!inSeason(closure, date)) return { kind: "unknown" };
  const monthDay = date.slice(5);
  if (closure.worshipOnly?.includes(monthDay)) return { kind: "worship" };
  const hours = hoursFor(closure, seasonYear(date)).find((h) => h.day === monthDay);
  if (hours) return { kind: "short", text: hours.text };
  return closure.openOtherDays ? { kind: "open" } : { kind: "unknown" };
}

/**
 * ある日に休む館。longTerm を false にすると、改修などの長期休館を外す
 * (日めくりの札に毎日同じ館が並ばないように)。
 */
export function closedOn(date: string, { longTerm = true } = {}): VenueClosure[] {
  return venueClosures.filter(
    (c) => isClosedOn(c, date) && (longTerm || !isLongTermClosed(c, date)),
  );
}
