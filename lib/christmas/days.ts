import type { SeasonSource } from "./types";

/**
 * 12月24日から1月1日までの、旅程に響く日の事実。
 *
 * 交通は TfL と National Rail の案内から。TfL のその年の年末年始の運行は
 * 例年11月下旬〜12月上旬に発表されるので(2025年は12月2日)、それまでは
 * 前の年の案内を出典にして「例年」と書く。2026-11-30 の時点で、TfL の
 * Christmas and New Year travel のページは2026年版に替わったが、中身は
 * 「24日〜1月3日は大半の路線と道路が開く」の1文だけで、日ごとの運行はまだ
 * 出ていない。発表が出たら出典と文面を直すこと。
 *
 * ここ(SPECIAL_DAYS)には毎年同じ決まりだけを書く。その年の工事による
 * 運休は RAIL_NOTICES に season つきで持つ(National Rail は11月に出す)。
 *
 * 美術館の休みはここに書かない。closures.ts の休館日から日ごとに数える。
 * 振替休日も書かない。gov.uk の祝日データ(lib/london-months/holidays.ts)から
 * 年ごとに出す(2026年はボクシング・デーが土曜で、28日の月曜が振替休日)。
 */

export type DayNote = { text: string; source?: SeasonSource };

export type SpecialDay = {
  /** "MM-DD" */
  monthDay: string;
  name: string;
  /** stop = 街が止まる日 / warn = 予定が崩れやすい日 / info = 催しの日 */
  tone: "stop" | "warn" | "info";
  /** 1行の要約。日めくりの札の見出しに出す。 */
  headline: string;
  transport: DayNote[];
  life: DayNote[];
  links?: { href: string; label: string }[];
};

const TFL_FESTIVE_2025: SeasonSource = {
  label: "TfL – 2025年の年末年始の運行",
  url: "https://tfl-newsroom.prgloo.com/news/majority-of-tfl-services-running-over-christmas-and-new-year-to-help-customers-make-the-most-of-london-this-festive-season",
};

const NATIONAL_RAIL_BANK_HOLIDAYS: SeasonSource = {
  label: "National Rail – Bank Holiday Information(Elizabeth line)",
  url: "https://www.nationalrail.co.uk/travel-information/bank-holiday-information-elizabeth-line/",
};

const NATIONAL_RAIL_CHRISTMAS: SeasonSource = {
  label: "National Rail – Christmas and New Year travel",
  url: "https://www.nationalrail.co.uk/travel-information/christmas/",
};

const NATIONAL_RAIL_HEATHROW_EXPRESS: SeasonSource = {
  label: "National Rail – Bank Holiday Information(Heathrow Express)",
  url: "https://www.nationalrail.co.uk/travel-information/bank-holiday-information-heathrow-express",
};

const NATIONAL_RAIL_GATWICK_EXPRESS: SeasonSource = {
  label: "National Rail – Bank Holiday Information(Gatwick Express)",
  url: "https://www.nationalrail.co.uk/travel-information/bank-holiday-information-gatwick-express",
};

const CHRISTMAS_TRADING_ACT: SeasonSource = {
  label: "legislation.gov.uk – Christmas Day (Trading) Act 2004 解説",
  url: "https://www.legislation.gov.uk/ukpga/2004/26/notes",
};

export const SPECIAL_DAYS: SpecialDay[] = [
  {
    monthDay: "12-24",
    name: "クリスマス・イブ",
    tone: "warn",
    headline: "交通は早じまい、主な美術館は休館",
    transport: [
      {
        text: "地下鉄・バスは動くが、例年いつもより早く終わる。",
        source: TFL_FESTIVE_2025,
      },
    ],
    life: [
      { text: "マーケットやリンクも、多くは夕方で早じまいする。" },
    ],
  },
  {
    monthDay: "12-25",
    name: "クリスマス",
    tone: "stop",
    headline: "地下鉄もバスも鉄道も止まる",
    transport: [
      {
        text: "地下鉄・バス・エリザベス線など、TfL の交通は例年ほぼすべて運休。動くのは貸自転車のサンタンデール・サイクルとタクシーくらいになる。",
        source: TFL_FESTIVE_2025,
      },
      {
        text: "鉄道も走らない。空港と市内を結ぶ列車も止まるので、この日に着く便は移動の手配が要る。",
        source: NATIONAL_RAIL_CHRISTMAS,
      },
    ],
    life: [
      {
        text: "デパートなど床面積280㎡を超える店は、法律でこの日は開けない。",
        source: CHRISTMAS_TRADING_ACT,
      },
      {
        text: "美術館・博物館も、マーケットとリンクも、ほとんどが休み。教会は礼拝のために開く(観光の見学ではなく、礼拝に加わる形になる)。",
      },
    ],
    links: [{ href: "/sightseeing/travel-tips#calendar", label: "旅の実用情報(25日の過ごし方)" }],
  },
  {
    monthDay: "12-26",
    name: "ボクシング・デー",
    tone: "warn",
    headline: "冬のセールの初日、交通は減便",
    transport: [
      {
        text: "地下鉄・バスは本数を減らして動く。エリザベス線など、運休する路線もある。",
        source: TFL_FESTIVE_2025,
      },
      {
        text: "鉄道はほとんどの路線が運休し、動く路線もごくわずか。",
        source: NATIONAL_RAIL_CHRISTMAS,
      },
    ],
    life: [{ text: "冬のセールの初日で、繁華街は混み合う。" }],
  },
  {
    monthDay: "12-31",
    name: "大晦日",
    tone: "info",
    headline: "年越し花火(チケット制)",
    transport: [],
    life: [
      {
        text: "テムズ川沿いの年越し花火はチケット制で、チケットの無い人は川沿いの会場に近づけない。夜は会場の周りの道路と駅に規制がかかる。",
      },
    ],
    links: [{ href: "/events/new-years-eve-fireworks", label: "ロンドンの年越し花火" }],
  },
  {
    monthDay: "01-01",
    name: "元日",
    tone: "info",
    headline: "元日のパレード、店は休みか短縮",
    transport: [],
    life: [
      { text: "店や飲食店は休みか短縮営業が多い。" },
    ],
    links: [{ href: "/events/new-years-day-parade", label: "元日のロンドン・パレード" }],
  },
];

/* ============================================================
 * その年だけの鉄道の運休と工事
 * ========================================================== */

/**
 * National Rail がその年の年末年始の案内で出した運休と工事。
 *
 * SPECIAL_DAYS の「例年」の書き方では、年ごとに場所の変わる工事が書けない
 * (2026年はヒースロー・エクスプレスが26〜30日に止まる)。日めくりの札・
 * 滞在日を入れる道具・25日のページの空港の欄が、日付で引いて出す。
 * 案内に書かれていることだけを入れ、地下鉄とバス(TfL)はここに入れない。
 *
 * 毎年11月にやること: National Rail の Christmas の案内と、エリザベス線・
 * ヒースロー・エクスプレス・ガトウィック・エクスプレスの祝日の案内を見て、
 * 旅行者に響くもの(空港との行き来、ロンドンの終着駅)を足す。
 */
export type RailNotice = {
  season: number;
  /** "YYYY-MM-DD"。from から to まで(両端を含む)。 */
  from: string;
  to: string;
  /** 1〜2文。札にそのまま出す。 */
  text: string;
  /** 空港との行き来に関わるもの。25日のページの空港の欄にも出す。 */
  airport?: boolean;
  sources: SeasonSource[];
  checkedAt: string;
};

export const RAIL_NOTICES: RailNotice[] = [
  {
    season: 2026,
    from: "2026-12-24",
    to: "2026-12-24",
    text: "鉄道も多くの路線がいつもより早く終わる。",
    sources: [NATIONAL_RAIL_CHRISTMAS],
    checkedAt: "2026-11-15",
  },
  {
    season: 2026,
    from: "2026-12-26",
    to: "2026-12-26",
    text: "エリザベス線は全線で運休。鉄道で動くのは、サザン、ロンドン・オーバーグラウンド、スタンステッド・エクスプレスなど一部の会社の一部の路線だけ。",
    airport: true,
    sources: [NATIONAL_RAIL_CHRISTMAS, NATIONAL_RAIL_BANK_HOLIDAYS],
    checkedAt: "2026-11-15",
  },
  {
    season: 2026,
    from: "2026-12-26",
    to: "2026-12-26",
    text: "ガトウィック・エクスプレスは運休。代わりにサザンの列車が、ヴィクトリア駅とガトウィック空港の間を1時間に1〜2本走る。",
    airport: true,
    sources: [NATIONAL_RAIL_GATWICK_EXPRESS],
    checkedAt: "2026-11-15",
  },
  {
    season: 2026,
    from: "2026-12-26",
    to: "2026-12-30",
    text: "ヒースロー・エクスプレスは、パディントン〜ヒースロー間の線路の工事で運休(31日から通常どおり)。",
    airport: true,
    sources: [NATIONAL_RAIL_HEATHROW_EXPRESS],
    checkedAt: "2026-11-15",
  },
  {
    season: 2026,
    from: "2026-12-27",
    to: "2026-12-30",
    text: "エリザベス線も、ヒースロー・レディング〜パディントン間が工事で運休。ヒースローとの行き来は地下鉄ピカデリー線になる。",
    airport: true,
    sources: [NATIONAL_RAIL_BANK_HOLIDAYS],
    checkedAt: "2026-11-15",
  },
  {
    season: 2026,
    from: "2026-12-27",
    to: "2027-01-03",
    text: "パディントン駅を発着する列車(西イングランド、南ウェールズ、テムズ・バレー方面)は、スラウ近くの工事で大きく変わる。日帰りの遠出は、乗る前に確かめる。",
    sources: [NATIONAL_RAIL_CHRISTMAS],
    checkedAt: "2026-11-15",
  },
];

/** その日("YYYY-MM-DD")に当てはまる鉄道の知らせ。 */
export function railNoticesOn(date: string): RailNotice[] {
  return RAIL_NOTICES.filter((notice) => notice.from <= date && date <= notice.to);
}

/** そのシーズンの鉄道の知らせ。 */
export function railNoticesFor(season: number): RailNotice[] {
  return RAIL_NOTICES.filter((notice) => notice.season === season);
}
