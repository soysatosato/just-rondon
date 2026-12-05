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
    checkedAt: "2026-12-05",
  },
];

export function nengaFor(season: number): NengaEdition | null {
  return NENGA_EDITIONS.find((edition) => edition.season === season) ?? null;
}

/**
 * 郵便局のプリントサービス(日本郵便のネット印刷)の、宛名印刷と投函代行。
 *
 * 2026-12-05 に公式の案内(年賀状のページ、配送・納期、おうちポスト、支払い方法、
 * 会員登録)を読んで確かめた。海外から注文できるか、海外の住所や電話番号で
 * 会員登録できるかは、どのページにも書かれていない。ページでもそう書く。
 */
export type PrintEdition = {
  season: number;
  /** 宛名印刷と投函代行を使うときの基本料金(円、税込)。 */
  baseFee: number;
  /** 宛名印刷1枚あたり(円、税込)。 */
  perAddress: number;
  /** 投函代行で、年賀状をいつポストに入れるか。1〜2文。 */
  postingNote: string;
  /** 使える支払い方法。 */
  payments: string[];
  sources: SeasonSource[];
  checkedAt: string;
};

const PRINT_SHOP = "https://print.shop.post.japanpost.jp";

export const PRINT_EDITIONS: PrintEdition[] = [
  {
    season: 2026,
    baseFee: 1100,
    perAddress: 31,
    postingNote:
      "11月23日までの注文は、元日に届くよう12月20日〜27日に投函される。12月24日以降の注文は投函が27日を過ぎ(24・25日の注文は4日後、26〜28日の注文は30日までに投函)、元日に届かないことがある。11月24日〜12月23日の注文の投函日は、公式の表で確かめる。",
    payments: [
      "クレジットカード(VISA・Mastercard・Diners・JCB・American Express、一括払いのみ)",
      "PayPay",
      "コンビニ前払い・銀行の前払い(日本の店舗や口座から)",
    ],
    sources: [
      { label: "郵便局のプリントサービス – 年賀状印刷", url: `${PRINT_SHOP}/nenga` },
      { label: "郵便局のプリントサービス – 配送・納期(投函代行の投函日)", url: `${PRINT_SHOP}/guide/order5` },
      { label: "郵便局のプリントサービス – おうちポスト(投函代行)", url: `${PRINT_SHOP}/guide/atena5` },
      { label: "郵便局のプリントサービス – お支払い方法", url: `${PRINT_SHOP}/guide/order4` },
      { label: "郵便局のプリントサービス – 会員登録", url: `${PRINT_SHOP}/guide/order10` },
    ],
    checkedAt: "2026-12-05",
  },
];

export function printFor(season: number): PrintEdition | null {
  return PRINT_EDITIONS.find((edition) => edition.season === season) ?? null;
}

/**
 * イギリス側の出し方の出典。Royal Mail の公式ページ(料金表・クリスマスの
 * 推奨最終投函日)は WebFetch が403を返し、2026-12-05 に数字を確かめられ
 * なかった。そのため料金と日本宛ての投函日はページに書かず、調べ方を案内する。
 * 宛名の書き方と税関の書類は Post Office(英国の郵便局)の案内で確かめた。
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
} satisfies Record<string, SeasonSource>;

/**
 * 特集全体を最後に見直した日。年賀状・年越し花火・元日の項目を公式で
 * 見直したら直す。ページの「基準と出典」と JSON-LD の dateModified に出す。
 */
export const NEW_YEAR_CHECKED = "2026-12-05";
