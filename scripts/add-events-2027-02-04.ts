/**
 * 2027年2〜4月の行事を Event に足す(「2月のロンドン」/events/february など月のページの一覧)。
 *
 *   npx tsx scripts/add-events-2027-02-04.ts           # 足す行を表示するだけ
 *   npx tsx scripts/add-events-2027-02-04.ts --apply   # DBへ反映
 *
 * 2026-11-23 の鮮度点検で、Event の2027年が1月の4件だけだと分かった。旅行の
 * 計画は2〜3か月前に立つので、2〜4月を先に足す。月のページは、その年の行事が
 * 1件でもあればそれだけを出す(utils/actions/months.ts)ので、2026年の行は
 * 2027年の行が入った月から表に出なくなる。
 *
 * 入れるのは日付が確かなものだけ(add-events-2027-01.ts と同じ)。
 *   - 主催者・公的機関が日付を出しているもの:
 *       シックス・ネイションズ  https://www.sixnationsrugby.com/en/m6n (開幕 2/5 アイルランド対イングランド)
 *                               イングランドのホーム3試合は https://www.rugbyworld.com/countries/england-countries/england-rugby-union-fixtures-170554
 *                               と https://www.skysports.com/rugby-union/news/12040/13517225/ (2026-03-09 発表の日程)
 *       BAFTA 映画賞             https://www.bafta.org/media-centre/press-releases/2027-film-awards-opens-for-entries/
 *                               「Sunday 21 February 2027」、会場は未発表
 *       聖パトリックの祭り       https://www.london.gov.uk/events/st-patricks-day 「Date: Sunday 14 March 2027」12:00-18:00
 *       イースターの祝日         https://www.gov.uk/bank-holidays (3/26 Good Friday、3/29 Easter Monday)
 *       アイディアル・ホーム     https://www.idealhomeshow.co.uk/ 「2 - 11 April 2027, Olympia, London」
 *       ボートレース             https://www.theboatrace.org 「Sunday 11 April 2027, with races at 15.40 and 16.40」
 *       ヴァイサキ               https://www.london.gov.uk/events 「Sat, Apr 17 2027, 12 - 6pm」
 *       ロンドンマラソン         https://www.londonmarathonevents.co.uk/london-marathon 「on Saturday 24 and Sunday 25 April 2027」
 *   - 暦で決まるもの: バレンタイン(2/14)、聖デイヴィッドの日(3/1)、国際女性デー(3/8)、
 *     聖パトリックの日(3/17)、セント・ジョージの日(4/23)。パンケーキ・デー(2/9)と
 *     母の日(3/7)は、gov.uk の聖金曜日 3/26 から出る復活祭 3/28 に合わせて決まる。
 *     夏時間の始まりは法律で3月の最終日曜(3/28)。
 *
 * 見送ったもの(発表されたら足す):
 *   - 旧正月の祝賀(チャイナタウン・トラファルガー広場): 市長の催し一覧に2027年の日付が無い
 *   - キュー・ガーデンズの蘭の祭典: 公式が 403 で読めず、日付は Londonist の記事だけ
 *   - ロンドン・ファッション・ウィーク(2月): 英国ファッション協会の日程が未発表
 *   - セント・ジョージズ・デーの祭り(トラファルガー広場): 市長の催し一覧に無い
 *   - ラマダン: 月の観測で決まり、確かな日付を出せない
 *
 * 説明文は2026年の行から写さずに書き直した。太字は使わない。
 * 冪等。同じ題で同じ開始日の行があれば飛ばす。
 */
import "dotenv/config";
import db from "../utils/db";

const APPLY = process.argv.includes("--apply");

type NewEvent = {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  displayOrder: number;
  website?: string;
  venue?: string;
  area?: string;
  isFree?: boolean;
  priceInfo?: string;
};

const EVENTS: NewEvent[] = [
  // ---------------------------------------------------------------- 2月
  {
    title: "Guinness Men's Six Nations（シックス・ネイションズ・ラグビー）",
    description:
      "イングランド、スコットランド、ウェールズ、アイルランド、フランス、イタリアの6か国によるラグビーの国別対抗戦。2027年は2月5日(金)のアイルランド対イングランド(ダブリン)で開幕する。イングランドのホーム戦はトゥイッケナムのアリアンツ・スタジアムで3試合あり、2月14日(日)がフランス戦、2月20日(土)がイタリア戦、最終日の3月13日(土)がスコットランド戦。試合の時刻は変わることがある。",
    startDate: "2027-02-05",
    endDate: "2027-03-13",
    displayOrder: 1,
    website: "https://www.sixnationsrugby.com/en/m6n",
    venue: "アリアンツ・スタジアム(トゥイッケナム)ほか",
    area: "トゥイッケナム",
  },
  {
    title: "Shrove Tuesday / Pancake Day（パンケーキ・デー）",
    description:
      "四旬節が始まる前の火曜日で、英国では家でパンケーキを焼いて食べる日。レモン汁と砂糖をかけるのが定番。日付は復活祭に合わせて毎年変わり、2027年は2月9日。",
    startDate: "2027-02-09",
    endDate: "2027-02-09",
    displayOrder: 2,
  },
  {
    title: "Valentine's Day（バレンタインデー）",
    description:
      "英国では、恋人や夫婦がカードや花を贈り合う日。チョコレートを女性から贈る習慣は無い。レストランは特別メニューを出し、早くから予約で埋まる。2027年は日曜日。",
    startDate: "2027-02-14",
    endDate: "2027-02-14",
    displayOrder: 3,
  },
  {
    title: "EE BAFTA Film Awards（英国アカデミー映画賞）",
    description:
      "英国映画テレビ芸術アカデミー(BAFTA)の映画賞の授賞式。2027年は第80回で、2月21日(日)にロンドンで開かれる。会場はまだ発表されていない。ノミネートの発表は1月19日。",
    startDate: "2027-02-21",
    endDate: "2027-02-21",
    displayOrder: 4,
    website: "https://www.bafta.org/media-centre/press-releases/2027-film-awards-opens-for-entries/",
  },
  // ---------------------------------------------------------------- 3月
  {
    title: "St David's Day（聖デイヴィッドの日）",
    description:
      "ウェールズの守護聖人、聖デイヴィッドの日。ウェールズでは胸にラッパズイセンやリーキ(西洋ネギ)を付ける習慣がある。祝日ではない。",
    startDate: "2027-03-01",
    endDate: "2027-03-01",
    displayOrder: 1,
  },
  {
    title: "Mothering Sunday（マザリング・サンデー、英国の母の日）",
    description:
      "四旬節の第4日曜日で、英国の母の日。5月の米国や日本の母の日とは日付が違う。日付は復活祭に合わせて毎年変わり、2027年は3月7日。花屋が混み、レストランの昼食は予約で埋まりやすい。",
    startDate: "2027-03-07",
    endDate: "2027-03-07",
    displayOrder: 2,
  },
  {
    title: "International Women's Day（国際女性デー）",
    description:
      "国連が定めた、女性の権利と社会での役割を考える日。美術館や劇場、書店などが関連の催しを開くことがある。祝日ではない。",
    startDate: "2027-03-08",
    endDate: "2027-03-08",
    displayOrder: 3,
  },
  {
    title: "St Patrick's Day Festival（聖パトリックデー・フェスティバル）",
    description:
      "ロンドン市長が主催する、アイルランドの音楽と文化の祭り。2027年は3月14日(日)の12時〜18時に、トラファルガー広場で開かれる。入場無料。",
    startDate: "2027-03-14",
    endDate: "2027-03-14",
    displayOrder: 4,
    website: "https://www.london.gov.uk/events/st-patricks-day",
    venue: "トラファルガー広場",
    area: "ウェストミンスター",
    isFree: true,
  },
  {
    title: "St Patrick's Day（聖パトリックデー）",
    description:
      "アイルランドの守護聖人、聖パトリックの日。イングランドでは祝日ではないが、アイリッシュ・パブは緑の飾りで混み合う。2027年は水曜日。",
    startDate: "2027-03-17",
    endDate: "2027-03-17",
    displayOrder: 5,
  },
  {
    title: "Easter（イースター）",
    description:
      "キリストの復活を祝う祭日。2027年は3月26日の聖金曜日と、3月29日のイースター・マンデーが祝日(バンクホリデー)。この4日間は、休む店や営業時間を短くする施設があり、鉄道や地下鉄の工事が入ることも多い。3月28日(日)の未明には時計が1時間進み、夏時間になる。",
    startDate: "2027-03-26",
    endDate: "2027-03-29",
    displayOrder: 6,
    website: "https://www.gov.uk/bank-holidays",
  },
  // ---------------------------------------------------------------- 4月
  {
    title: "Ideal Home Show（アイディアル・ホーム・ショー）",
    description:
      "1908年から続く、住まいと暮らしの道具の見本市。台所用品や家具、庭の道具などの展示と販売が、オリンピア・ロンドンの会場に並ぶ。2027年は4月2〜11日。入場は有料で、15歳未満は大人と一緒なら無料。",
    startDate: "2027-04-02",
    endDate: "2027-04-11",
    displayOrder: 1,
    website: "https://www.idealhomeshow.co.uk/",
    venue: "オリンピア・ロンドン",
    area: "ケンジントン",
    priceInfo: "有料(15歳未満は大人と一緒なら無料)",
  },
  {
    title: "The Boat Race（ザ・ボートレース）",
    description:
      "オックスフォード大学とケンブリッジ大学の対抗ボートレース。テムズ川のパトニーからモートレイクまでを漕ぐ。2027年は4月11日(日)で、レースは15:40と16:40。女子のレースが始まってから100年目にあたる。川岸で見るのは無料。",
    startDate: "2027-04-11",
    endDate: "2027-04-11",
    displayOrder: 2,
    website: "https://www.theboatrace.org",
    venue: "テムズ川(パトニー〜モートレイク)",
    area: "パトニー",
    isFree: true,
  },
  {
    title: "Vaisakhi on the Square（ヴァイサキ・オン・ザ・スクエア）",
    description:
      "シク教の新年の祭り、ヴァイサキを祝う市長主催の催し。2027年は4月17日(土)の12時〜18時に、トラファルガー広場で開かれる。入場無料。",
    startDate: "2027-04-17",
    endDate: "2027-04-17",
    displayOrder: 3,
    website: "https://www.london.gov.uk/events",
    venue: "トラファルガー広場",
    area: "ウェストミンスター",
    isFree: true,
  },
  {
    title: "St George's Day（セント・ジョージの日）",
    description:
      "イングランドの守護聖人、聖ジョージの日。祝日ではないが、パブなどでイングランドの旗(白地に赤い十字)を見かける。",
    startDate: "2027-04-23",
    endDate: "2027-04-23",
    displayOrder: 4,
  },
  {
    title: "TCS London Marathon（ロンドンマラソン）",
    description:
      "ブラックヒースをスタートし、バッキンガム宮殿前のザ・マルでゴールするマラソン大会。2027年は初めて4月24日(土)と25日(日)の2日間にわたって開かれ、合わせて10万人が走る予定。コース沿いで見るのは無料だが、当日は周辺の道路が通行止めになる。",
    startDate: "2027-04-24",
    endDate: "2027-04-25",
    displayOrder: 5,
    website: "https://www.londonmarathonevents.co.uk/london-marathon",
    isFree: true,
  },
];

async function main() {
  let added = 0;
  for (const e of EVENTS) {
    if (e.description.includes("**")) throw new Error(`太字は使わない: ${e.title}`);
    const start = new Date(`${e.startDate}T00:00:00Z`);
    const exists = await db.event.findFirst({ where: { title: e.title, startDate: start } });
    if (exists) {
      console.log(`= ${e.startDate} ${e.title}(済み)`);
      continue;
    }
    console.log(`+ ${e.startDate}〜${e.endDate} ${e.title}`);
    added++;
    if (APPLY) {
      await db.event.create({
        data: {
          title: e.title,
          description: e.description,
          startDate: start,
          endDate: new Date(`${e.endDate}T00:00:00Z`),
          displayOrder: e.displayOrder,
          website: e.website ?? null,
          venue: e.venue ?? null,
          area: e.area ?? null,
          isFree: e.isFree ?? false,
          priceInfo: e.priceInfo ?? null,
        },
      });
    }
  }
  console.log(`\n${APPLY ? "反映" : "表示のみ(--apply で反映)"}: ${added}件`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
