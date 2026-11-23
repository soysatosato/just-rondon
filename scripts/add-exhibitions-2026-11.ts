/**
 * 主要館の開催中・開催間近の企画展を Exhibition に足す(美術館ページの「開催中の企画展」)。
 *
 *   npx tsx scripts/add-exhibitions-2026-11.ts           # 足す行を表示するだけ
 *   npx tsx scripts/add-exhibitions-2026-11.ts --apply   # DBへ反映
 *
 * 2026-11-23 の鮮度点検で、Exhibition が2025年9月に終わった広重展の1件だけで、
 * どの館のページにも企画展が出ていないと分かった。表示側
 * (components/museums/MuseumExhibitions.tsx)は会期の終わった行を出さないので、
 * 終わった展覧会は放っておいても消える。
 *
 * admission は大人の通常料金(£)。時間帯や曜日で変わるものは、いちばん
 * 標準的な料金を入れ、幅は説明文に書いた(表示は「£{admission}」の一行だけ)。
 *
 * 出典(2026-11-23 に確認):
 *   ナショナル・ギャラリー  https://www.nationalgallery.org.uk/about-us/press-and-media/press-releases-archive/van-eyck-the-portraits-2
 *                           「21 November 2026 – 11 April 2027」、
 *                           https://www.nationalgallery.org.uk/exhibitions/van-eyck-the-portraits 「From £18」
 *                           「Under 18s go free」「Members go free」
 *   V&A                     https://www.vam.ac.uk/exhibitions/constantinople-to-istanbul-one-city-two-empires
 *                           「Closes Sunday, 9 May 2027」「Weekday £25.00 / Weekend £27.00」、
 *                           開幕 2026-11-07 は https://www.ianvisits.co.uk/articles/saints-sultans-and-silks-visiting-the-vas-istanbul-exhibition-93802/
 *                           ほか(V&A の告知では Gallery 39 と North Court、200点超)
 *   テート・ブリテン        https://www.tate.org.uk/whats-on/tate-britain/vanessa-bell-and-duncan-grant
 *                           「12 November 2026 – 11 April 2027」「£20 / Free for Members」
 *   テート・モダン          https://www.tate.org.uk/whats-on/tate-modern/frida-kahlo-the-making-of-an-icon
 *                           「25 June 2026 – 3 January 2027」「£25 / Free for Members」
 *                           https://www.tate.org.uk/whats-on/tate-modern/julio-le-parc
 *                           「8 June 2026 – 3 May 2027」「£15 / Free for Members」
 *   ロイヤル・アカデミー    公式は 403。会期は https://www.artfund.org/explore/exhibitions/2026/11/21/peggy-guggenheim-in-london-the-making-of-a-collector
 *                           (21 November 2026 – 14 March 2027)、料金は https://www.timeout.com/london/art/peggy-guggenheim-in-london (£17)、
 *                           ヴェネツィアからの巡回は https://www.e-flux.com/announcements/6784906/peggy-guggenheim-in-london-the-making-of-a-collector
 *   デザイン博物館          https://designmuseum.org/exhibitions/the-nue-black-aesthetic
 *                           「6 November 2026 – 8 August 2027」「Adult: From £15.29」「MEMBERS GO FREE」
 *   自然史博物館            https://www.nhm.ac.uk/visit/exhibitions/wildlife-photographer-of-the-year.html
 *                           「16 October 2026 - 11 July 2027」、大人 off-peak £17 / 通常 £19 / peak £21
 *   大英博物館              公式は 403。バイユーのタペストリーは https://www.britishmuseum.org/exhibitions/bayeux-tapestry
 *                           (検索の抜粋)「10 September 2026 – 11 July 2027」Room 30、料金は
 *                           https://www.theartnewspaper.com/2026/05/21/british-museum-reveals-ticket-prices-for-bayeux-tapestry-exhibition
 *                           (通常£33・off-peak £27・super off-peak £25、40分の時間指定)。
 *                           韓国展は https://www.britishmuseum.org/about-us/press/press-releases/announcing-korea-exhibition
 *                           (2026-10-01〜2027-01-31)、料金£20 は https://www.ianvisits.co.uk/calendar/korea-431402/
 *
 * 説明文はプレーンテキスト(MuseumExhibitions は markdown を描画しない)。
 * 冪等。同じ館・同じ名前の行があれば会期と料金と説明を上書きする。
 */
import "dotenv/config";
import db from "../utils/db";

const APPLY = process.argv.includes("--apply");

type NewExhibition = {
  museumSlug: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  admission: number;
};

const EXHIBITIONS: NewExhibition[] = [
  {
    museumSlug: "national-gallery",
    name: "ファン・エイク：肖像画(Van Eyck: The Portraits)",
    description:
      "15世紀フランドルの画家ヤン・ファン・エイクの肖像画を、初めてすべて一堂に集める展覧会。料金には音声ガイドが含まれる。18歳未満と会員は無料。",
    startDate: "2026-11-21",
    endDate: "2027-04-11",
    admission: 18,
  },
  {
    museumSlug: "victoria-and-albert-museum",
    name: "コンスタンティノープルからイスタンブールへ(Constantinople to Istanbul: One City, Two Empires)",
    description:
      "ビザンツ帝国とオスマン帝国の都だった一つの街の1,600年を、200点を超える品でたどる展覧会。料金は平日£25、週末£27。会員は無料。",
    startDate: "2026-11-07",
    endDate: "2027-05-09",
    admission: 25,
  },
  {
    museumSlug: "tate-britain",
    name: "ヴァネッサ・ベルとダンカン・グラント：ブルームズベリーの内側(Vanessa Bell & Duncan Grant: Inside Bloomsbury)",
    description:
      "20世紀英国の画家ヴァネッサ・ベルとダンカン・グラントの300点を超える作品を集め、二人がサセックスの家チャールストンに構えたアトリエも再現する。会員は無料。",
    startDate: "2026-11-12",
    endDate: "2027-04-11",
    admission: 20,
  },
  {
    museumSlug: "tate-modern",
    name: "フリーダ：アイコンのつくられ方(Frida: The Making of an Icon)",
    description:
      "メキシコの画家フリーダ・カーロの作品と、その姿が世界的な象徴になっていった過程をたどる展覧会。2027年1月3日まで。会員は無料。",
    startDate: "2026-06-25",
    endDate: "2027-01-03",
    admission: 25,
  },
  {
    museumSlug: "tate-modern",
    name: "フリオ・ル・パルク：光、色、動き(Julio Le Parc: Light. Colour. Action.)",
    description:
      "アルゼンチン出身の美術家フリオ・ル・パルクの、70年にわたる光と色と動きの作品を集めた展覧会。会員は無料。",
    startDate: "2026-06-08",
    endDate: "2027-05-03",
    admission: 15,
  },
  {
    museumSlug: "royal-academy-of-arts",
    name: "ロンドンのペギー・グッゲンハイム：コレクターの誕生(Peggy Guggenheim in London: The Making of a Collector)",
    description:
      "美術収集家ペギー・グッゲンハイムが1938〜39年にロンドンで開いた最初の画廊「グッゲンハイム・ジュヌ」を取り上げる展覧会。ヴェネツィアのペギー・グッゲンハイム・コレクションから巡回してきた。",
    startDate: "2026-11-21",
    endDate: "2027-03-14",
    admission: 17,
  },
  {
    museumSlug: "design-museum",
    name: "ザ・ニュー・ブラック・エステティック(The Nue Black Aesthetic)",
    description:
      "現代の黒人デザイナーの仕事を紹介する展覧会。シャーリン・プレンペが監修し、100点を超える品を集める。会員は無料。",
    startDate: "2026-11-06",
    endDate: "2027-08-08",
    admission: 15.29,
  },
  {
    museumSlug: "natural-history-museum",
    name: "ワイルドライフ・フォトグラファー・オブ・ザ・イヤー(第62回)",
    description:
      "世界的な自然写真のコンテストの入賞作100点を見せる、毎年恒例の展覧会。料金は時間帯で変わり、空いている時間は£17から、学校休みの週末は£21。会員は無料。",
    startDate: "2026-10-16",
    endDate: "2027-07-11",
    admission: 19,
  },
  {
    museumSlug: "british-museum",
    name: "バイユーのタペストリー(The Bayeux Tapestry)",
    description:
      "1066年のノルマン人の征服を描いた、長さ約70メートルの刺繍の布がフランスから貸し出された特別展。入場は40分ごとの時間指定で、2026年中の券は売り切れている。料金は通常£33、空いている時間は£27または£25。",
    startDate: "2026-09-10",
    endDate: "2027-07-11",
    admission: 33,
  },
  {
    museumSlug: "british-museum",
    name: "韓国(Korea)",
    description:
      "2千年にわたる韓国の美術と文化を、故イ・ゴンヒ(李健熙)のコレクションの作品とともに見せる展覧会。2027年1月31日まで。",
    startDate: "2026-10-01",
    endDate: "2027-01-31",
    admission: 20,
  },
];

async function main() {
  let changed = 0;
  for (const e of EXHIBITIONS) {
    if (/\*\*/.test(e.description)) throw new Error(`説明文はプレーンテキスト: ${e.name}`);
    const museum = await db.museum.findUnique({ where: { slug: e.museumSlug }, select: { id: true, name: true } });
    if (!museum) throw new Error(`館が無い: ${e.museumSlug}`);
    const data = {
      museumId: museum.id,
      name: e.name,
      description: e.description,
      startDate: new Date(`${e.startDate}T00:00:00Z`),
      endDate: new Date(`${e.endDate}T00:00:00Z`),
      admission: e.admission,
    };
    const existing = await db.exhibition.findFirst({ where: { museumId: museum.id, name: e.name }, select: { id: true } });
    console.log(`${existing ? "~" : "+"} ${museum.name} / ${e.name} ${e.startDate}〜${e.endDate} £${e.admission}`);
    changed++;
    if (!APPLY) continue;
    if (existing) await db.exhibition.update({ where: { id: existing.id }, data });
    else await db.exhibition.create({ data });
  }
  console.log(`\n${APPLY ? "反映" : "表示のみ(--apply で反映)"}: ${changed}件`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
