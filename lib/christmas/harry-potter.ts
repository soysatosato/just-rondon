import type { SeasonSource } from "./types";

/**
 * 「ハリー・ポッターの冬」の、その年だけの事実(新しい店、ドラマの配信)。
 *
 * スタジオツアーの冬の催し(ホグワーツ・イン・ザ・スノー)とオックスフォード・
 * ストリートの灯りは happenings.ts と lights.ts が持つ。ここにはそのどちらにも
 * 入らない、日付つきの出来事だけを置く。season のシーズンにだけ出る。
 */

export type HpWinterFact = {
  title: string;
  /** 2〜3文。年に依存する事実なので、年を書いてよい。 */
  body: string;
  season: number;
  href?: string;
  sources: SeasonSource[];
  checkedAt: string;
};

export const HP_WINTER_FACTS: HpWinterFact[] = [
  {
    title: "オックスフォード・ストリートに英国最大の公式店",
    body: "2026年11月4日、オックスフォード・ストリート134〜140番地(ザ・リボン)に、英国でいちばん大きいハリー・ポッターの公式ショップが開きました。2フロアにわたってダイアゴン横丁を思わせる造りで、バタービールを出す飲食の一角もあります。公式の店は、キングス・クロス駅の店に次いで英国で2つめです。",
    season: 2026,
    sources: [
      {
        label: "Express & Star(PA)– UK's largest Harry Potter shop to open in central London",
        url: "https://www.expressandstar.com/uk-news/uks-largest-harry-potter-shop-to-open-in-central-london-8899383",
      },
      {
        label: "Oxford Street – The Harry Potter Shop Oxford Street Opens Today!",
        url: "https://www.oxfordstreet.co.uk/whats-happening/the-harry-potter-shop-oxford-street-opens-today/",
      },
    ],
    checkedAt: "2026-11-15",
  },
  {
    title: "ドラマ版がクリスマスに始まる",
    body: "HBOのドラマ『ハリー・ポッター』の第1シーズン(全8話)は、2026年12月25日に最初の2話が配信されます。世界で同時に公開され、ロンドンでは25日の朝8時から(日本は17時から)、2026年3月に英国で始まった配信サービス HBO Max で見られます。残りの6話は、英国では1月4日から2月8日までの毎週月曜、午前1時に1話ずつ配信されます。",
    season: 2026,
    // 配信の時刻と毎週の予定は Variety の報道から。米国では日曜の夜(1月3日〜2月7日)で、
    // 英国ではその時刻が月曜の午前1時になる。
    sources: [
      {
        label: "Variety – Harry Potter HBO release dates for all 8 episodes",
        url: "https://variety.com/2026/tv/global/harry-potter-hbo-release-dates-episodes-1236961724/",
      },
      {
        label: "Deseret News – Harry Potter HBO series release schedule(2026年12月1日、Variety の報道から)",
        url: "https://www.deseret.com/entertainment/2026/12/01/harry-potter-hbo-series-release-schedule/",
      },
      {
        label: "TechRadar – HBO Max Harry Potter TV show release date",
        url: "https://www.techradar.com/streaming/hbo-max/hbo-max-dropped-the-harry-potter-tv-show-trailer-after-its-uk-launch-and-the-shows-magical-release-date-will-delight-potterheads",
      },
      {
        label: "TheWrap – HBO Max sets UK and Ireland start date(2026年2月9日)",
        url: "https://www.thewrap.com/media-platforms/tv/hbo-max-uk-ireland-start-date-harry-potter-series/",
      },
    ],
    checkedAt: "2026-12-23",
  },
];
