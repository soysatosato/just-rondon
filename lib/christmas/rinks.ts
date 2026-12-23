import type { SeasonItem } from "./types";

/**
 * 屋外のスケートリンク。会期と料金は主催者の公式発表で確かめたものだけ。
 *
 * レスター・スクエアとバタシー発電所のリンクはマーケット比較のデータ
 * (markets.ts)が持っていて、特集では hubKind で「リンク」の段に置く。
 *
 * ハンプトン・コート宮殿の公式ページ(hrp.org.uk)は WebFetch が403を返すので、
 * 会期はリンクの運営会社のサイト、時間はリッチモンドの観光局
 * (visitrichmond.co.uk)で確かめた(2026-12-23)。料金はどちらにも出ておらず、
 * 券売の See Tickets も読めなかったので、書いていない。
 *
 * グリニッジのクイーンズ・ハウスのリンクは 2026-12-23 に足した。
 */

export const christmasRinks: SeasonItem[] = [
  {
    slug: "somerset-house-skate",
    kind: "rink",
    title: "サマセット・ハウスのスケートリンク",
    shortTitle: "サマセット・ハウス",
    engTitle: "Skate at Somerset House",
    summary:
      "18世紀の官庁の建物に囲まれた中庭が、冬だけ屋外のリンクになる。滑るには日時指定の券が要るが、中庭から眺めるだけなら無料。",
    station: "テンプル駅",
    href: "/sightseeing/somerset-house",
    free: false,
    entry: "有料(日時指定)",
    usualTiming: "例年11月中旬〜1月中旬",
    editions: [
      {
        year: 2026,
        start: "2026-11-11",
        end: "2027-01-10",
        price: "大人£13〜£28.50、子ども(12歳以下)£11〜£18.75(1枚につき手数料£1.50)",
        christmasDay: "closed",
        booking: {
          status: "9月25日から発売中",
          url: "https://somersethouse.org.uk/whats-on/skate-somerset-house",
        },
        notes: [
          "12月24日と31日は最後の回が17:00から。26日と1月1日は12:00から。27〜30日は9:00から、最後の回は22:00から。",
        ],
        sources: [
          {
            label: "Somerset House – Skate",
            url: "https://somersethouse.org.uk/whats-on/skate-somerset-house",
          },
          {
            label: "Somerset House – Skate times, tickets & FAQs",
            url: "https://somersethouse.org.uk/skate-times-tickets-faqs",
          },
          {
            label: "Somerset House – Skate 2026/27 のお知らせ",
            url: "https://www.somersethouse.org.uk/press/skate-at-somerset-house-with-virgin-holidays-returns-for-an-unforgettable-festive-season",
          },
        ],
        checkedAt: "2026-12-23",
      },
    ],
    places: [{ spot: "somerset-house", relation: "here" }],
  },
  {
    slug: "hampton-court-ice-rink",
    kind: "rink",
    title: "ハンプトン・コート宮殿のスケートリンク",
    shortTitle: "ハンプトン・コート宮殿",
    engTitle: "Hampton Court Palace Ice Rink",
    summary:
      "ヘンリー8世の宮殿の前に出る屋外のリンク。中心部から電車で35分ほどかかるが、赤れんがの宮殿を背に滑れる。",
    station: "ハンプトン・コート駅(鉄道)",
    href: "/sightseeing/hampton-court-palace",
    free: false,
    entry: "有料(宮殿の入場券とは別)",
    usualTiming: "例年11月下旬〜1月上旬",
    editions: [
      {
        year: 2026,
        start: "2026-11-20",
        end: "2027-01-03",
        hours: "最初の回が10:00、最後の回が20:00(時間ごとの入れ替え制)",
        christmasDay: "closed",
        booking: {
          status: "日時指定の券を、リンクの公式サイトで予約する",
          url: "https://hamptoncourtpalaceicerink.co.uk/",
        },
        notes: [
          "リンクの券に宮殿の入場は含まれない。",
          "12月26日は列車が走らない。27・28日は工事でウォータールー駅からの直通が無く、サービトン駅とのあいだを1時間に1本走るだけになる。",
        ],
        sources: [
          {
            label: "Hampton Court Palace Ice Rink(公式サイト)",
            url: "https://www.hamptoncourtpalaceicerink.co.uk/",
          },
          {
            label: "Historic Royal Palaces – Hampton Court Palace ice rink",
            url: "https://www.hrp.org.uk/hampton-court-palace/whats-on/hampton-court-palace-ice-rink/",
          },
          {
            label: "Visit Richmond – Hampton Court Palace Ice Rink",
            url: "https://www.visitrichmond.co.uk/events/hampton-court-palace-ice-rink-p2010711",
          },
        ],
        checkedAt: "2026-12-23",
      },
    ],
    places: [{ spot: "hampton-court-palace", relation: "here" }],
  },
  {
    slug: "queens-house-ice-rink",
    kind: "rink",
    title: "クイーンズ・ハウスのスケートリンク(グリニッジ)",
    shortTitle: "クイーンズ・ハウス(グリニッジ)",
    engTitle: "The Queen's House Ice Rink",
    summary:
      "グリニッジの白い館、クイーンズ・ハウスの前に出る屋外のリンク。カティサークやグリニッジ・パークと同じ日に回れる。",
    station: "カティ・サーク駅(DLR)",
    href: "/museums/queens-house",
    free: false,
    entry: "有料(日時指定)",
    usualTiming: "例年11月中旬〜1月上旬",
    editions: [
      {
        year: 2026,
        start: "2026-11-18",
        end: "2027-01-03",
        price: "大人(13歳以上)£15〜£24、子ども(3〜12歳)£10〜£20、家族券£55〜£59(スケート靴の貸し出し込み)",
        christmasDay: "closed",
        booking: {
          status: "日時指定の券を、リンクの公式サイトで予約する",
          url: "https://thequeenshouseicerink.com/opening-times-prices/",
        },
        notes: ["1回45分まで。開く時間は日によって違い、予約のページに出る。"],
        sources: [
          {
            label: "The Queen's House Ice Rink – Opening Times & Prices",
            url: "https://thequeenshouseicerink.com/opening-times-prices/",
          },
          {
            label: "The Queen's House Ice Rink – FAQ",
            url: "https://thequeenshouseicerink.com/faq/",
          },
        ],
        checkedAt: "2026-12-23",
      },
    ],
    places: [
      { spot: "queens-house-greenwich", relation: "here" },
      { museum: "queens-house", relation: "here" },
      { spot: "cutty-sark", relation: "nearby" },
      { museum: "cutty-sark", relation: "nearby" },
    ],
  },
];
