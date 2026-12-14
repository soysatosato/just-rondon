import type { SeasonSource } from "./types";

/**
 * 12月24日から1月1日までの、旅程に響く日の事実。
 *
 * 交通は TfL と National Rail の案内から。TfL のその年の年末年始の運行は
 * 例年11月下旬〜12月上旬に発表される(2025年は12月2日、2026年は12月1日)。
 * SPECIAL_DAYS は毎年同じ決まりなので、いちばん新しい TfL の案内を出典にして
 * 「例年」と書く。その年の案内が出たら、その年だけの運休と時刻を RAIL_NOTICES に
 * 足し、TFL_PUBLISHED_SEASONS にシーズン年を入れる(ページの「例年の書き方です」
 * の断り書きが消える)。
 *
 * ここ(SPECIAL_DAYS)には毎年同じ決まりだけを書く。その年の工事による
 * 運休は RAIL_NOTICES に season つきで持つ(National Rail は11月、TfL は
 * 12月初めに出す)。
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

/**
 * いちばん新しい TfL の年末年始の案内。毎年12月初めに差し替える。
 *
 * 2026年の発表ページ(tfl.gov.uk)は WebFetch では見出しと1文しか読めず、
 * 日ごとの運行は、公的機関の発表をそのまま転載する wired-gov.net の写し
 * (2026年12月2日)で読んだ(2026-12-04)。
 */
export const TFL_FESTIVE: SeasonSource = {
  label: "TfL – 2026年の年末年始の運行(2026年12月1日)",
  url: "https://tfl.gov.uk/info-for/media/press-releases/2026/december/tfl-ready-to-keep-london-moving-throughout-the-festive-season",
};

/** TfL がその年の年末年始の運行を発表し、RAIL_NOTICES に反映したシーズン。 */
const TFL_PUBLISHED_SEASONS = [2026];

/** そのシーズンの TfL の案内を読んで反映したか。ページの断り書きを切り替える。 */
export function tflFestivePublished(season: number): boolean {
  return TFL_PUBLISHED_SEASONS.includes(season);
}

/**
 * TfL のストライキの案内。ページは JavaScript で描くので WebFetch では
 * 見出ししか読めない。日時と文面は、同じ内容を返す TfL の公開 API
 * (api.tfl.gov.uk/Line/<路線>/Status/<日付>/to/<日付>)で、路線ごとの
 * 知らせとして読んだ(2026-12-14)。
 */
const TFL_STRIKES: SeasonSource = {
  label: "TfL – Strikes(ストライキの案内)",
  url: "https://tfl.gov.uk/campaign/strikes",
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
        source: TFL_FESTIVE,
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
        source: TFL_FESTIVE,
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
        source: TFL_FESTIVE,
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
 * その年だけの運休と工事(鉄道と TfL)
 * ========================================================== */

/**
 * National Rail と TfL がその年の年末年始の案内で出した運休と工事、時刻。
 *
 * SPECIAL_DAYS の「例年」の書き方では、年ごとに場所の変わる工事が書けない
 * (2026年はヒースロー・エクスプレスが26〜30日に止まる)。日めくりの札・
 * 滞在日を入れる道具・25日のページが、日付で引いて出す。案内に書かれている
 * ことだけを入れる。名前は RAIL_NOTICES のままだが、TfL の地下鉄・バス・
 * 長距離バスの発着の知らせも入れる(2026-12 から)。
 *
 * 毎年11月にやること: National Rail の Christmas の案内と、エリザベス線・
 * ヒースロー・エクスプレス・ガトウィック・エクスプレスの祝日の案内を見て、
 * 旅行者に響くもの(空港との行き来、ロンドンの終着駅)を足す。
 * 12月初めにやること: TfL の発表を見て、中心部と空港に響くものだけを足す
 * (郊外の区間の工事は1件ずつ書かず、ほかにもあると書くにとどめる)。
 *
 * 地下鉄のストライキも、TfL が案内しているものはここに入れる(2026-12 から)。
 * 12月24日〜1月1日の外の日付でも構わない。滞在日を入れる道具と、ハブの
 * 「この1週間」に出る。中止になったら消すこと。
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
  {
    season: 2026,
    from: "2026-12-24",
    to: "2026-12-24",
    text: "TfL の地下鉄・バスは18時ごろから本数が減り始める。",
    sources: [TFL_FESTIVE],
    checkedAt: "2026-12-04",
  },
  {
    season: 2026,
    from: "2026-12-25",
    to: "2026-12-25",
    text: "長距離バスは、ヴィクトリア・コーチ・ステーションからロンドンの空港や英国の主な都市、ヨーロッパへの便が一部だけ出る。",
    sources: [TFL_FESTIVE],
    checkedAt: "2026-12-04",
  },
  {
    season: 2026,
    from: "2026-12-26",
    to: "2026-12-26",
    text: "ロンドン・オーバーグラウンドはリバティ、ライオネス、サフラジェット、ウィーバーの4路線が運休し、ほかにも工事で止まる区間がある。夜通しの地下鉄(ナイト・チューブ)は、26日の夜から27日の朝は走らない。",
    sources: [TFL_FESTIVE],
    checkedAt: "2026-12-04",
  },
  {
    season: 2026,
    from: "2026-12-31",
    to: "2026-12-31",
    text: "TfL のほとんどの路線が夜通し走る。道路の規制は昼から始まり、一部は元日のパレードのあとまで続く。花火のチケットが無い人はヴィクトリア・エンバンクメントの辺りに来ないよう、TfL も呼びかけている。",
    sources: [TFL_FESTIVE],
    checkedAt: "2026-12-04",
  },
  {
    season: 2026,
    from: "2027-01-01",
    to: "2027-01-01",
    text: "1日の夜から2日の朝は、ナイト・チューブが走らない。",
    sources: [TFL_FESTIVE],
    checkedAt: "2026-12-04",
  },
  // 地下鉄の運転士のストライキ(RMT)。TfL の案内は4回とも同じ文面で、
  // 「全路線で乱れが出そうだが、大半の路線は動く見込み」。12月21日〜1月3日には無い。
  {
    season: 2026,
    from: "2026-12-17",
    to: "2026-12-18",
    text: "地下鉄の運転士のストライキ(17日12:00〜18日11:59)。TfL は、全路線で乱れが出そうだが、大半の路線は動く見込みとしている。エリザベス線・オーバーグラウンド・DLR・バスは対象外。",
    sources: [TFL_STRIKES],
    checkedAt: "2026-12-14",
  },
  {
    season: 2026,
    from: "2026-12-19",
    to: "2026-12-20",
    text: "地下鉄の運転士のストライキ(19日12:00〜20日11:59)。TfL は、全路線で乱れが出そうだが、大半の路線は動く見込みとしている。エリザベス線・オーバーグラウンド・DLR・バスは対象外。",
    sources: [TFL_STRIKES],
    checkedAt: "2026-12-14",
  },
  {
    season: 2026,
    from: "2027-01-04",
    to: "2027-01-05",
    text: "地下鉄の運転士のストライキ(4日12:00〜5日11:59)。TfL は、全路線で乱れが出そうだが、大半の路線は動く見込みとしている。エリザベス線・オーバーグラウンド・DLR・バスは対象外。",
    sources: [TFL_STRIKES],
    checkedAt: "2026-12-14",
  },
  {
    season: 2026,
    from: "2027-01-06",
    to: "2027-01-07",
    text: "地下鉄の運転士のストライキ(6日12:00〜7日11:59)。TfL は、全路線で乱れが出そうだが、大半の路線は動く見込みとしている。エリザベス線・オーバーグラウンド・DLR・バスは対象外。",
    sources: [TFL_STRIKES],
    checkedAt: "2026-12-14",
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
