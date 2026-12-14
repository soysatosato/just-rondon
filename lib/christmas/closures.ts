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
 * 確かめられなかった館(2026-12-14 の時点で、ケンジントン宮殿、スタジオツアー、
 * ザ・シャード、シーライフ)は外してある。12-14 に見たときも、スタジオツアーは
 * 日付を選ぶ暦だけ、ザ・シャードはその日の時間だけで、シーライフの営業時間の
 * ページは404、ケンジントン宮殿(hrp.org.uk)は403だった。大英図書館とコートールドは
 * 11月に、ソーン美術館は12月に2026年の案内が出たので足した。11月28日に開館した
 * ロンドン・ミュージアム(スミスフィールド)は12-14 に足した。年末の営業は12月に
 * かけても出るので、見つけたら足すこと。
 *
 * キュー(kew.org)とハンプトン・コート(hrp.org.uk)、ロイヤル・ミュージアムズ・
 * グリニッジの一部、Royal Mail は WebFetch が403を返すので、2026-10-18 は
 * 検索エンジン経由の写しで確かめた。2026-11-30 に公式ページを読み直せた館は
 * checkedAt を RECHECKED にした。大英博物館・NPG・IWM の3館・交通博物館・
 * HRP・Merlin のサポート・ZSL・キューは403で読めず、10-18 の確認のまま。
 * ウェストミンスター寺院も 11-30 は403で、11-15 の確認のまま。2026-12-14 の
 * 見直しでも、この顔ぶれは403のままだった。
 */

const CHECKED = "2026-10-18";
/** 2026-11-30 と 12-14 に公式ページを読み直して、変わっていないことを確かめた。 */
const RECHECKED = "2026-12-14";
const DEC_24_26 = ["12-24", "12-25", "12-26"];

const IWM: SeasonSource = { label: "IWM London", url: "https://www.iwm.org.uk/visits/iwm-london" };
const TATE: SeasonSource = {
  label: "Tate – Frequently asked questions(テートの全館)",
  url: "https://www.tate.org.uk/about-us/frequently-asked-questions",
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
    source: { label: "British Museum – Visit", url: "https://www.britishmuseum.org/visit" },
    checkedAt: CHECKED,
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
    checkedAt: CHECKED,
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
    places: [{ museum: "victoria-and-albert-museum", relation: "here" }],
    source: {
      label: "V&A – Visit V&A South Kensington",
      url: "https://www.vam.ac.uk/south-kensington/visit",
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
    checkedAt: CHECKED,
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
    checkedAt: CHECKED,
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
    checkedAt: CHECKED,
  },
  {
    id: "london-museum-docklands",
    name: "ドックランズ博物館",
    group: "museum",
    closed: DEC_24_26,
    openOtherDays: true,
    places: [{ museum: "london-museum-docklands", relation: "here" }],
    source: {
      label: "London Museum Docklands – Need to know",
      url: "https://www.londonmuseum.org.uk/docklands/visit/need-to-know/",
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
      "改修のための全館の休館。本初子午線の中庭は2027年夏に再開する予定で、改修全体は2028年春に終わる予定。",
    ],
    places: [
      { spot: "royal-observatory-greenwich", relation: "here" },
      { museum: "royal-observatory-greenwich", relation: "here" },
    ],
    source: {
      label: "Royal Museums Greenwich – Royal Observatory transformation",
      url: "https://www.rmg.co.uk/royal-observatory/transformation",
    },
    checkedAt: "2026-11-11",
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
    checkedAt: RECHECKED,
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
      "12月は火曜も開き、1〜23日はおおむね18:00まで開く。7・14・21日の月曜は休み。",
      "27〜30日と1月2・3日は10:00〜17:00に開く。1月4・5日は休み。",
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
      url: "https://www.soane.org/visit",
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
    places: [
      { museum: "london-museum-smithfield", relation: "here" },
      { spot: "london-museum-smithfield", relation: "here" },
    ],
    source: {
      label: "London Museum – Visit",
      url: "https://www.londonmuseum.org.uk/visit/",
    },
    checkedAt: "2026-12-14",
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
    checkedAt: CHECKED,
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
    checkedAt: CHECKED,
  },
  {
    id: "westminster-abbey",
    name: "ウェストミンスター寺院",
    group: "sight",
    closed: [],
    worshipOnly: ["12-25"],
    notes: ["日曜も礼拝のためだけに開き、観光の見学はできない。"],
    places: [{ spot: "westminster-abbey", relation: "here" }],
    source: { label: "Westminster Abbey – FAQ", url: "https://www.westminster-abbey.org/faq" },
    checkedAt: "2026-11-15",
  },
  {
    id: "st-pauls-cathedral",
    name: "セント・ポール大聖堂",
    group: "sight",
    closed: [],
    season: 2026,
    notes: [
      "24日23:00からの深夜の聖餐式と、25日11:00からの聖餐式、15:00からの夕べの祈りには、無料・券なしで加われる。",
      "年末年始の観光の見学の時間は、まだ案内されていない(12月は見学の時間が変わることがある、としている)。",
    ],
    places: [{ spot: "st-pauls-cathedral", relation: "here" }],
    source: {
      label: "St Paul's Cathedral – Advent and Christmas",
      url: "https://www.stpauls.co.uk/christmas",
    },
    checkedAt: RECHECKED,
  },
  {
    id: "london-eye",
    name: "ロンドン・アイ",
    group: "sight",
    closed: ["12-25"],
    notes: ["1月には毎年、点検のための休みがある。"],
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
    places: [{ spot: "london-dungeon", relation: "here" }],
    source: {
      label: "Merlin London – When can I visit The London Dungeon?",
      url: "https://support.londoneye.com/hc/en-us/articles/213228725-When-can-I-visit-The-London-Dungeon-",
    },
    checkedAt: CHECKED,
  },
  {
    id: "shreks-adventure",
    name: "シュレック・アドベンチャー",
    group: "sight",
    closed: ["12-25"],
    places: [{ spot: "shreks-adventure-london", relation: "here" }],
    source: {
      label: "Merlin London – When can I visit Shrek's Adventure London?",
      url: "https://support.londoneye.com/hc/en-us/articles/10738678107933-When-can-I-visit-Shrek-s-Adventure-London",
    },
    checkedAt: CHECKED,
  },
  {
    id: "london-zoo",
    name: "ロンドン動物園",
    group: "sight",
    closed: ["12-25"],
    openOtherDays: true,
    places: [{ spot: "london-zoo", relation: "here" }],
    source: {
      label: "ZSL London Zoo – Opening Times",
      url: "https://www.zsl.org/zsl-london-zoo/visitor-information/opening-times",
    },
    checkedAt: CHECKED,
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
    checkedAt: CHECKED,
  },
  {
    id: "hampton-court-maze",
    name: "ハンプトン・コート宮殿の迷路",
    group: "sight",
    closed: DEC_24_26,
    places: [{ spot: "hampton-court-palace", relation: "here" }],
    source: {
      label: "Historic Royal Palaces – The Maze",
      url: "https://www.hrp.org.uk/hampton-court-palace/whats-on/the-maze/",
    },
    checkedAt: CHECKED,
  },
  {
    id: "planetarium",
    name: "ピーター・ハリソン・プラネタリウム",
    group: "sight",
    closed: [],
    closedFrom: "2025-09-08",
    notes: ["天文台の改修に先立つ休館で、再開の日は発表されていない。"],
    places: [{ spot: "peter-harrison-planetarium-greenwich", relation: "here" }],
    source: {
      label: "Royal Museums Greenwich – Royal Observatory closures",
      url: "https://www.rmg.co.uk/royal-observatory/plan-your-visit/closures",
    },
    checkedAt: CHECKED,
  },

  /* ---------------- 店・市場 ---------------- */
  {
    /*
      個々の店の告知ではなく法律。イングランドとウェールズでは、床面積
      280㎡を超える店はクリスマス当日に開けない(日曜でも平日でも)。
    */
    id: "large-shops",
    name: "デパートなどの大型店",
    group: "shop",
    closed: ["12-25"],
    notes: [
      "床面積が280㎡を超える店は、法律でクリスマス当日に開けない(2004年クリスマス営業法)。",
    ],
    places: [
      { spot: "harrods-london", relation: "here" },
      { spot: "selfridges-london", relation: "here" },
      { spot: "liberty-london", relation: "here" },
      { spot: "fortnum-and-mason", relation: "here" },
      { spot: "hamleys-regent-street", relation: "here" },
    ],
    source: {
      label: "legislation.gov.uk – Christmas Day (Trading) Act 2004 解説",
      url: "https://www.legislation.gov.uk/ukpga/2004/26/notes",
    },
    checkedAt: CHECKED,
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
  const hours = closure.hours?.find((h) => h.day === monthDay);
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
