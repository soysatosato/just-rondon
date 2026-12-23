import type { SeasonSource } from "@/lib/christmas/types";

/**
 * お正月特集(/events/new-year)の、年ごとに変わる事実。
 *
 * クリスマス特集と同じく、公式の発表で確かめたものだけを、出典と確かめた日を
 * 付けて年ごとに持つ。本文には来年もそのまま通用することだけを書く。
 * どのシーズンを出すかは lib/christmas の seasonYear(1月は前の年の12月の側)。
 *
 * 毎年秋にやること:
 *   1. 日本郵便の「◯年用年賀はがき等の発行概要」(例年8月末)で、年賀状の
 *      引受開始日と、元日に届ける差出日の目安を確かめて NENGA_EDITIONS に足す。
 *      2027年用で 12月15日→20日、12月25日→27日に変わった。前の年の日付を
 *      そのまま使わないこと。
 *   2. 郵便局のプリントサービスの料金と投函代行の案内を確かめて PRINT_EDITIONS に足す。
 *   3. Royal Mail の国際郵便の料金(例年4月と10月に変わる)と、日本までの日数の目安を
 *      確かめて UK_POST_EDITIONS に足す。
 */

/** 日本郵便の年賀状の扱い(その年の発表)。 */
export type NengaEdition = {
  /** 年賀状を出す年(12月の側)。2026 は2027年用。 */
  season: number;
  /** 年賀はがきの販売期間。 */
  saleFrom: string;
  saleTo: string;
  /** 年賀状の引受開始日。これより前に出したものは、ふつうの郵便として年内に届く。 */
  acceptFrom: string;
  /** 元日に届けるための差出日の目安。 */
  postBy: string;
  /** 三が日のうち、年賀状を配達する日。 */
  deliveryDays: string[];
  /** 年賀はがき1枚の値段(円)。 */
  cardPrice: number;
  sources: SeasonSource[];
  checkedAt: string;
};

const JAPAN_POST_2027: SeasonSource = {
  label: "日本郵便 – 2027(令和9)年用年賀はがき等の発行概要(2026年8月31日)",
  url: "https://files.japanpost.jp/assets/34d9d11432734cfaa759e78fe395b688/159168aef19d465baf3350d358e46fa9/20260831_02_06.pdf",
};

export const NENGA_EDITIONS: NengaEdition[] = [
  {
    season: 2026,
    saleFrom: "2026-11-02",
    saleTo: "2027-01-15",
    acceptFrom: "2026-12-20",
    postBy: "2026-12-27",
    deliveryDays: ["2027-01-01", "2027-01-03"],
    cardPrice: 85,
    sources: [JAPAN_POST_2027],
    checkedAt: "2026-12-23",
  },
];

export function nengaFor(season: number): NengaEdition | null {
  return NENGA_EDITIONS.find((edition) => edition.season === season) ?? null;
}

/**
 * 郵便局のプリントサービス(日本郵便のネット印刷)の、宛名印刷と投函代行。
 *
 * 公式の案内(年賀状のページ、配送・納期、おうちポスト、支払い方法、会員登録、
 * ご注文の流れ)を読んで確かめた。海外から注文できるか、海外の住所や電話番号で
 * 会員登録できるかは、どのページにも書かれていない。ページでもそう書く。
 *
 * 配送・納期の表は、投函代行の欄が注文日の3行をまたいでいる。2026-12-05 には
 * 11月24日〜12月23日の投函日を読み落としていたが、12-23 に表の作りを確かめると、
 * 9月1日〜12月23日の注文がまとめて「12/20〜12/27までに投函」だった。
 */
export type PrintEdition = {
  season: number;
  /** 宛名印刷と投函代行を使うときの基本料金(円、税込)。 */
  baseFee: number;
  /** 宛名印刷1枚あたり(円、税込)。 */
  perAddress: number;
  /**
   * 元日に届く投函代行の、注文の締め切り日(13:00、日本時間)。ロンドンではその日の
   * 朝4時に終わるので、この日からは「締め切った」と案内する。
   */
  orderBy: string;
  /** 投函代行で、年賀状をいつポストに入れるか。1〜3文。日付と時刻は日本時間。 */
  postingNote: string;
  /** 宛名印刷を付けない注文の出荷。家族に宛名書きと投函を頼むときの目安。1〜2文。 */
  shippingNote: string;
  /** 使える支払い方法。 */
  payments: string[];
  /** 注文日と投函日の表があるページ。 */
  postingSource: SeasonSource;
  sources: SeasonSource[];
  checkedAt: string;
};

const PRINT_SHOP = "https://print.shop.post.japanpost.jp";
const PRINT_DELIVERY: SeasonSource = {
  label: "郵便局のプリントサービス – 配送・納期(投函代行の投函日)",
  url: `${PRINT_SHOP}/guide/order5`,
};

export const PRINT_EDITIONS: PrintEdition[] = [
  {
    season: 2026,
    baseFee: 1100,
    perAddress: 31,
    orderBy: "2026-12-23",
    postingNote:
      "元日に届くよう12月20〜27日に投函されるのは、12月23日13:00(日本時間)までに注文した分です。そのあとの注文は投函が27日を過ぎるので、元日に届かないことがあります(24・25日の注文は4日後、26〜28日は30日まで、12月29日〜1月4日は1月5日までに投函)。宛名印刷の受け付けは1月15日18:00までです。",
    shippingNote:
      "宛名印刷を付けない注文は、12月28日までなら翌日に出荷されます(1,100円の「特急仕上げ」を付けると当日。どちらも13:00を過ぎた注文は翌日の受け付け)。会員登録をしなくても注文でき、届け先を指定できます。",
    payments: [
      "クレジットカード(VISA・Mastercard・Diners・JCB・American Express、一括払いのみ)",
      "PayPay",
      "コンビニ前払い・銀行の前払い(日本の店舗や口座から)",
    ],
    postingSource: PRINT_DELIVERY,
    sources: [
      { label: "郵便局のプリントサービス – 年賀状印刷", url: `${PRINT_SHOP}/nenga` },
      PRINT_DELIVERY,
      { label: "郵便局のプリントサービス – おうちポスト(投函代行)", url: `${PRINT_SHOP}/guide/atena5` },
      { label: "郵便局のプリントサービス – お支払い方法", url: `${PRINT_SHOP}/guide/order4` },
      { label: "郵便局のプリントサービス – 会員登録", url: `${PRINT_SHOP}/guide/order10` },
      { label: "郵便局のプリントサービス – ご注文の流れ", url: `${PRINT_SHOP}/guide/order1` },
    ],
    checkedAt: "2026-12-23",
  },
];

export function printFor(season: number): PrintEdition | null {
  return PRINT_EDITIONS.find((edition) => edition.season === season) ?? null;
}

/**
 * イギリスから日本へ出すときの、Royal Mail の料金と日数。
 *
 * royalmail.com は WebFetch が403を返す。2026-12-23 は検索エンジンの写しで、公式の
 * 料金表(2026年10月5日から)と日本の案内のページを読んだ。どちらも100gまでの手紙が
 * £3.60で、日本の案内には「6〜7営業日」とある。
 *
 * クリスマス向けの日本宛ての最終投函日は、公式の写しでも数字を読めていない。
 * ページには日付を書かず、調べ方だけを書く。
 */
export type UkPostEdition = {
  season: number;
  /** International Standard で、100gまでの手紙・はがき1通(ポンド)。 */
  standardLetter: number;
  /** この料金の適用が始まった日。 */
  priceFrom: string;
  /** 日本に着くまでの目安。「6〜7営業日」。 */
  days: string;
  /** 松の内(1月7日)までに着かせるための、イギリスでの投函の目安。当サイトの計算。 */
  matsunouchiBy: string;
  /** その年の暦で数えた、着く日の目安。当サイトの計算で、保証される日ではない。 */
  arrivalNote: string;
  /** 日数の目安が載っているページ。 */
  daysSource: SeasonSource;
  sources: SeasonSource[];
  checkedAt: string;
};

const ROYAL_MAIL_JAPAN: SeasonSource = {
  label: "Royal Mail – 日本への郵便の案内(日数の目安と料金)",
  url: "https://www.royalmail.com/sending/international/country-guides/japan",
};

export const UK_POST_EDITIONS: UkPostEdition[] = [
  {
    season: 2026,
    standardLetter: 3.6,
    priceFrom: "2026-10-05",
    days: "6〜7営業日",
    // 英国の祝日(12月25日・28日、1月1日)と土日を除いて数えた。
    // 12月23日に出すと 24・29・30・31日、1月4・5・6日と数えて1月5〜6日。
    // 24日なら1月6〜7日、29日なら1月7〜8日。
    matsunouchiBy: "2026-12-24",
    arrivalNote:
      "英国の祝日と土日を除いて数えると、12月24日に出したものは1月6〜7日ごろ、29日に出したものは1月7〜8日ごろに着きます(当サイトの計算で、保証される日ではありません)。年内にはもう届かないので、松の内(1月7日まで)に間に合わせるなら24日までに出してください。",
    daysSource: ROYAL_MAIL_JAPAN,
    sources: [
      ROYAL_MAIL_JAPAN,
      {
        label: "Royal Mail – Our prices(2026年10月5日からの料金表)",
        url: "https://www.royalmail.com/sites/royalmail.com/files/2026-10/our-prices-october-2026-v1.pdf",
      },
    ],
    checkedAt: "2026-12-23",
  },
];

export function ukPostFor(season: number): UkPostEdition | null {
  return UK_POST_EDITIONS.find((edition) => edition.season === season) ?? null;
}

/**
 * イギリス側の出し方の、年に依存しない出典。宛名の書き方と税関の書類は
 * Post Office(英国の郵便局)の案内で確かめた。
 */
export const UK_POST_SOURCES = {
  postOfficeInternational: {
    label: "Post Office – How to send post internationally(宛名と税関の書類)",
    url: "https://www.postoffice.co.uk/mail/send-post-internationally",
  },
  postOfficeLastPosting: {
    label: "Post Office – Christmas last posting dates(国を選ぶと出る)",
    url: "https://www.postoffice.co.uk/last-posting-dates",
  },
  royalMailLastPosting: {
    label: "Royal Mail – Christmas last posting dates",
    url: "https://www.royalmail.com/christmas/last-posting-dates",
  },
  royalMailPrices: {
    label: "Royal Mail – Prices(国際郵便の料金)",
    url: "https://www.royalmail.com/current-postage-prices",
  },
  royalMailIncidents: {
    label: "Royal Mail – International Incident Bulletin(国際郵便の遅れの知らせ)",
    url: "https://www.royalmail.com/international-incident-bulletin",
  },
} satisfies Record<string, SeasonSource>;

/**
 * 特集全体を最後に見直した日。年賀状・年越し花火・元日の項目を公式で
 * 見直したら直す。ページの「基準と出典」と JSON-LD の dateModified に出す。
 */
export const NEW_YEAR_CHECKED = "2026-12-23";
