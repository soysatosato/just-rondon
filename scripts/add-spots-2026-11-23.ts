/**
 * 2026-11-23 の鮮度点検で見つかった、来場者数の多いのにサイトに無かった4か所を
 * 観光スポットとして追加する。
 *
 *   npx tsx scripts/add-spots-2026-11-23.ts            # 何が起きるか表示＋描画チェック
 *   npx tsx scripts/add-spots-2026-11-23.ts --apply    # 投入
 *
 * 冪等。slug で upsert し、読み物(AttractionStory)は作り直す。
 *
 * ------------------------------------------------------------------
 * なぜこの4か所なのか
 * ------------------------------------------------------------------
 * ALVA(英国観光施設協会)の2025年の来場者数で、ロンドンの施設と既存の
 * 観光スポット・美術館を突き合わせ、無かったものを拾った。
 *   https://www.alva.org.uk/details.cfm?p=423
 *     6位  Southbank Centre (building)      3,423,648
 *     65位 The National Theatre               656,115
 *     226位 WWT London                         147,397
 *     250位 Eltham Palace and Gardens          106,135
 * サウスバンク・センターのうちヘイワード・ギャラリーだけは美術館
 * (hayward-gallery)にある。ここではセンター全体を扱う。
 *
 * ------------------------------------------------------------------
 * SOURCES(2026-11-23 に確認)
 * ------------------------------------------------------------------
 * サウスバンク・センター(公式は 403 のため、公式ドメインに絞った検索の抜粋と Wikipedia)
 *   https://www.southbankcentre.co.uk/venues/royal-festival-hall/   ホワイエは券なしで入れる
 *   https://en.wikipedia.org/wiki/Southbank_Centre
 *     「It comprises the three main performance spaces」(RFH・QEH・パーセル・ルーム)と
 *     ヘイワード・ギャラリー、国立詩歌図書館。1951年の英国祭が始まり。
 *     地下の空間は「hailed as the birthplace of British skateboarding」
 *   https://en.wikipedia.org/wiki/Royal_Festival_Hall
 *     1951年5月開館、英国祭の建物で残る唯一の恒久建築、1988年に戦後の建物で初めてグレードI
 *   開館時間は公式の会場ページ(火〜日 10〜23時・月休み)とアクセス案内(月火は18時まで)が
 *   食い違うので、閉まる時刻と休みの曜日は書かない。
 *
 * ナショナル・シアター(公式は 403 のため、公式ドメインに絞った検索の抜粋と Wikipedia)
 *   https://www.nationaltheatre.org.uk/your-visit/things-to-do/theatre-tours/
 *     ガイドツアー 約75分・£19.50、敷地内の大道具・小道具・背景画の工房を見る
 *   https://en.wikipedia.org/wiki/Royal_National_Theatre
 *     「a design by architects Sir Denys Lasdun and Peter Softley」、1976〜77年に順に開場、
 *     オリヴィエ1,160席・リトルトン890席・ドーフマン400席、ドーフマンは旧コッテスロー
 *     (2014年に改名)、1988年のチャールズ皇太子の「原子力発電所」発言
 *   登録建造物の等級は記事どうしで食い違うので書かない。
 *
 * エルサム宮殿(イングリッシュ・ヘリテージ)
 *   https://www.english-heritage.org.uk/visit/places/eltham-palace-and-gardens/
 *     「Open Sat-Sun, 10am-4pm (last entry at 3.30pm)」、「In 1936, eccentric millionaires
 *     Stephen and Virginia Courtauld decided to build their magnificent art deco mansion」、
 *     「the 1470s Great Hall」「where Henry VIII spent his childhood」、
 *     「Mottingham railway station is a 15-minute walk away」、
 *     「Court Yard, Eltham, Greenwich, London, SE9 5NP」、リフトは休止中
 *   https://www.english-heritage.org.uk/link/511062fb0cca428bb3f6fc4a22563907.aspx
 *     (団体料金と開館日 2026/27)冬は 11/2〜12/23 の土日 10〜16時
 *   https://www.visitgreenwich.org.uk/things-to-do/eltham-palace-and-gardens-p1372121
 *     2027/2/12〜28 は毎日 10〜16時
 *   料金: 公式の料金表が抜き出せなかった。https://www.ianvisits.co.uk/venues/eltham-palace/
 *     (2026年5月確認)の大人£17.00 を「£17〜」として入れ、子どもは空欄。
 *   https://en.wikipedia.org/wiki/Eltham_Palace  キツネザルのマー・ジョン、コートールド兄弟
 *
 * WWT ロンドン湿地センター
 *   https://www.wwt.org.uk/wetland-centres/london/plan-your-visit/opening-times
 *     「We're open 7 days a week, 364 days a year.」冬(時計を戻してから)10:00〜16:30、
 *     最終入場は閉園1時間前、「Closed on Christmas Day.」
 *   https://www.wwt.org.uk/wetland-centres/london/plan-your-visit/tickets
 *     事前購入 大人£17.10・子ども(3〜17歳)£11.12(寄付なし)、当日 £19.00 / £12.35
 *   https://www.wwt.org.uk/wetland-centres/london/plan-your-visit/directions
 *     Barnes・Barnes Bridge 駅から各徒歩約20分、Red Lion のバス停から5分、
 *     「Hammersmith bridge is closed for refurbishment works.」
 *     「WWT London, Queen Elizabeth Walk, Barnes, London, SW13 9WT」
 *   https://en.wikipedia.org/wiki/WWT_London_Wetland_Centre
 *     2000年5月開園、バーン・エルムズの4つの使われなくなったヴィクトリア朝の貯水池、
 *     「more than 100 acres」、野鳥にサンカノゴイ
 *
 * 座標は郵便番号の代表点(postcodes.io)。最寄駅はロイヤル・フェスティバル・ホールと
 * ナショナル・シアターが TfL の徒歩経路、エルサムと湿地センターは公式の案内
 * (TfL の半径1.5km 以内に駅が無いか、郵便番号の代表点が建物から離れているため)。
 *
 * 本文の約束は add-spots-2026-11.ts と同じ。事実(料金・開館・所要)は読み物に
 * 書かない。閉じの ** を句読点・閉じ括弧の直後に置かない。
 */

import "dotenv/config";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PrismaClient } from "@prisma/client";
import { imageColumns, resolveCommonsImage } from "./lib/commons";

const prisma = new PrismaClient();
const APPLY = process.argv.includes("--apply");
const CHECKED = new Date("2026-11-23T12:00:00Z");

type Story = { kind: "context" | "history" | "trivia" | "highlight" | "practical"; heading: string; body: string };

type Spot = {
  image: string;
  slug: string;
  name: string;
  engName: string;
  tagline: string;
  summary: string;
  address: string;
  lat: number;
  lng: number;
  website: string;
  category: string;
  recommendLevel: number;
  isFree: boolean;
  isForKids: boolean;
  mustSee: boolean;
  priceAdult: string | null;
  priceChild: string | null;
  durationText: string;
  nearestStation: string;
  openingHours: string;
  closedWeekdays: number[];
  closedDaysCheckedAt: Date;
  closedNote: string | null;
  area: string;
  stories: Story[];
};

const SPOTS: Spot[] = [
  {
    image: "File:Royal Festival Hall 2011-edit.jpg",
    slug: "southbank-centre",
    name: "サウスバンク・センター",
    engName: "Southbank Centre",
    tagline: "1951年の英国祭から始まった、テムズ川南岸の音楽と芸術の複合施設",
    summary:
      "テムズ川の南岸、ウォータールー橋の西側に並ぶ、ロイヤル・フェスティバル・ホール、クイーン・エリザベス・ホール、パーセル・ルーム、ヘイワード・ギャラリー、国立詩歌図書館をまとめた施設。2025年の来場者は340万人を超え、英国の観光施設で6番目に多い。公演の券が無くても、ロイヤル・フェスティバル・ホールのホワイエ(ロビー)には誰でも入れる。",
    address: "Belvedere Road, London SE1 8XX, UK",
    // 郵便番号 SE1 8XX(ロイヤル・フェスティバル・ホール)の代表点(postcodes.io)。
    lat: 51.505768,
    lng: -0.1168,
    website: "https://www.southbankcentre.co.uk/",
    category: "entertainment",
    recommendLevel: 3,
    isFree: true,
    isForKids: false,
    mustSee: false,
    priceAdult: "無料(公演・展覧会は有料)",
    priceChild: "無料(公演・展覧会は有料)",
    durationText: "1時間前後(建物と川沿いを歩く場合)",
    nearestStation: "Waterloo駅 徒歩4分",
    openingHours: "ホワイエは10:00から(閉まる時刻は曜日と催しで変わる)",
    closedWeekdays: [],
    closedDaysCheckedAt: CHECKED,
    closedNote: "貸切や催しの準備で、建物の一部または全体を閉める日がある(公式サイトで確認)",
    area: "southbank",
    stories: [
      {
        kind: "history",
        heading: "戦後の祭りのために建った、ひとつだけ残った建物",
        body: `1951年、戦争の傷がまだ残るロンドンで、国の復興を祝う**英国祭**(フェスティバル・オブ・ブリテン)が開かれた。会場になったのが、当時は倉庫や工場が並んでいたテムズ川の南岸である。

祭りのために建った建物のほとんどは、閉幕後に取り壊された。恒久的な建物として残ったのは、1951年5月に開いた**ロイヤル・フェスティバル・ホール**だけだった。のちに戦後の建物として初めて、英国の登録建造物で最も高い等級のグレードIに指定されている。

1960年代の終わりには、隣にクイーン・エリザベス・ホール、パーセル・ルーム、ヘイワード・ギャラリーが加わった。打ち放しのコンクリートを積み重ねたブルータリズムの建物で、好き嫌いがはっきり分かれる見た目である。`,
      },
      {
        kind: "context",
        heading: "券が無くても入れる、川沿いの広い居間",
        body: `ロイヤル・フェスティバル・ホールのホワイエは、公演の券を持っていなくても入れる。ソファや机のある広いロビーに、パソコンを開く人、子ども連れ、川を眺めて休む人が集まっていて、ロンドンの人にとっては**屋根のある広場**に近い。

建物の中には、無料で入れる国立詩歌図書館もある。クイーン・エリザベス・ホールの下の、柱の並ぶ半地下の空間は、英国のスケートボード発祥の地と呼ばれる場所で、いまもスケーターが集まっている。

冬には川沿いにウィンター・マーケットが並び、建物の前の遊歩道はロンドン・アイからテート・モダンまで歩くときの通り道になる。中に入らなくても、前を通ることになる場所である。`,
      },
    ],
  },
  {
    image: "File:National Theatre, London - 2025-01-25.jpg",
    slug: "national-theatre-london",
    name: "ナショナル・シアター",
    engName: "National Theatre",
    tagline: "3つの劇場をもつ、テムズ川南岸のコンクリートの国立劇場",
    summary:
      "テムズ川の南岸、ウォータールー橋の東側にある国立劇場。建築家デニス・ラスダンの設計で1976年から順に開き、オリヴィエ、リトルトン、ドーフマンの3つの劇場で一年じゅう芝居とミュージカルを上演している。観劇のほかに、舞台の裏側や工房を見て回るガイドツアー(約75分)がある。",
    address: "Upper Ground, London SE1 9PX, UK",
    // 郵便番号 SE1 9PX の代表点(postcodes.io)。
    lat: 51.506866,
    lng: -0.11406,
    website: "https://www.nationaltheatre.org.uk/",
    category: "entertainment",
    recommendLevel: 3,
    isFree: false,
    isForKids: false,
    mustSee: false,
    priceAdult: "£19.50(ガイドツアー)",
    priceChild: null,
    durationText: "ガイドツアー約75分",
    nearestStation: "Waterloo駅 徒歩5分",
    openingHours: "ガイドツアーは日時指定(公式サイトで予約)",
    closedWeekdays: [],
    closedDaysCheckedAt: CHECKED,
    closedNote: null,
    area: "southbank",
    stories: [
      {
        kind: "history",
        heading: "「原子力発電所」と呼ばれた劇場",
        body: `いまの建物は、建築家**デニス・ラスダン**とピーター・ソフトリーの設計で、1976年から77年にかけて3つの劇場が順に開いた。打ち放しのコンクリートを水平に重ねた姿は、英国のブルータリズム建築の代表とされる。

見た目は昔から評判が割れてきた。1988年には当時のチャールズ皇太子が、この建物を「ロンドンのど真ん中に原子力発電所を建てる巧妙なやり方」と評している。その一方で、テラスやロビーが川に向かって何層にも開いた造りを好む人も多く、いまでは南岸の風景の一部になっている。

劇場は3つある。客席が扇形に舞台を囲む約1,160席のオリヴィエ、額縁の舞台をもつ約890席のリトルトン、約400席の小さなドーフマン。ドーフマンは、2014年の改装までコッテスローと呼ばれていた。`,
      },
      {
        kind: "context",
        heading: "芝居を観なくても、裏側は見られる",
        body: `国立劇場は、舞台装置や小道具を劇場の中で作っている。ガイドツアーでは、大道具を組む木工の工房、小道具の工房、背景画を描く工房など、ふだんは見えない場所を回る。上演中の作品の舞台装置が作られている最中に当たることもある。

芝居を観るなら、英語が分からない旅行者でも追いやすいのは、音楽や動きの多い作品である。どの劇場でも上演のたびに作品が替わるので、旅行の日程が決まったら、その週に何がかかっているかを公式サイトで確かめる。`,
      },
    ],
  },
  {
    image: "File:Eltham Palace (25098625346).jpg",
    slug: "eltham-palace-and-gardens",
    name: "エルサム宮殿",
    engName: "Eltham Palace and Gardens",
    tagline: "中世の王の大広間に、1930年代の富豪がアール・デコの館をつないだ屋敷",
    summary:
      "ロンドン南東部エルサムにある、イングリッシュ・ヘリテージの屋敷。1470年代に建った王の大広間に、富豪のスティーヴンとヴァージニアのコートールド夫妻が1930年代に建てたアール・デコの館がつながっている。ヘンリー8世が子ども時代を過ごした宮殿でもある。冬は土日だけ開く。",
    address: "Court Yard, Eltham, London SE9 5NP, UK",
    // 郵便番号 SE9 5NP の代表点(postcodes.io)。
    lat: 51.445864,
    lng: 0.052161,
    website: "https://www.english-heritage.org.uk/visit/places/eltham-palace-and-gardens/",
    category: "historic",
    recommendLevel: 4,
    isFree: false,
    isForKids: false,
    mustSee: false,
    priceAdult: "£17〜",
    priceChild: null,
    durationText: "2時間前後",
    nearestStation: "Mottingham駅 徒歩15分",
    openingHours: "冬(11月〜)は土日 10:00〜16:00(最終入場15:30)",
    closedWeekdays: [0, 1, 2, 3, 4],
    closedDaysCheckedAt: CHECKED,
    closedNote:
      "冬は土日だけ開く。2027年2月12〜28日(学校の休み)は毎日開く予定。年末年始は日によって変わるので公式サイトで確認",
    area: "",
    stories: [
      {
        kind: "history",
        heading: "王の宮殿と、富豪の館",
        body: `エルサムは、中世から王家が使った宮殿だった。いまも残る**大広間**は1470年代にエドワード4世が建てたもので、のちのヘンリー8世はここで子ども時代を過ごしている。けれどテューダー朝の王たちが川沿いのグリニッジの宮殿を好むようになると、エルサムは使われなくなり、建物の多くが失われた。

1930年代、この場所を借りたのが、繊維業で財を成したコートールド家の**スティーヴンとヴァージニア**の夫妻である。二人は残っていた大広間を修復し、そこへつなげる形で、当時いちばん新しいアール・デコ様式の館を建てた。完成は1936年。スティーヴンの兄サミュエルは、ロンドンのコートールド・ギャラリーの名の元になった美術品の収集家である。`,
      },
      {
        kind: "trivia",
        heading: "キツネザルにも部屋があった",
        body: `館に入るとまず、天井の丸いガラスの天窓から光が落ちる、円形の玄関ホールに出る。壁は木の化粧板で覆われ、豪華客船の内装を思わせる造りになっている。

夫妻はワオキツネザルを飼っていて、名前を**マー・ジョン**といった。館の上の階には、このキツネザルのための暖房つきの部屋まであった。中世の王の広間と、1930年代の富豪の暮らしが、同じ屋根の下で続いている。`,
      },
    ],
  },
  {
    image: "File:London Wetland Centre Building, Barnes, UK - Diliff.jpg",
    slug: "wwt-london-wetland-centre",
    name: "WWT ロンドン湿地センター",
    engName: "WWT London Wetland Centre",
    tagline: "ヴィクトリア朝の貯水池を湿地に戻した、川沿いの野鳥の保護区",
    summary:
      "ロンドン南西部バーンズのテムズ川の湾曲部にある、野鳥と湿地の保護区。使われなくなった4つの貯水池を湿地に作り変え、2000年に開いた。100エーカー(約40ヘクタール)を超える敷地に池と葦原が広がり、観察小屋から野鳥を眺められる。カワウソもいる。",
    address: "Queen Elizabeth Walk, Barnes, London SW13 9WT, UK",
    // 郵便番号 SW13 9WT の代表点(postcodes.io)。
    lat: 51.477141,
    lng: -0.235721,
    website: "https://www.wwt.org.uk/wetland-centres/london",
    category: "garden",
    recommendLevel: 3,
    isFree: false,
    isForKids: true,
    mustSee: false,
    priceAdult: "£17.10〜(事前購入)",
    priceChild: "£11.12〜(3〜17歳・事前購入)",
    durationText: "2〜3時間",
    nearestStation: "Barnes駅 徒歩20分(バスなら Red Lion から徒歩5分)",
    openingHours: "冬(10月末〜3月)10:00〜16:30(最終入場15:30)",
    closedWeekdays: [],
    closedDaysCheckedAt: CHECKED,
    closedNote: "12月25日は休園。12月24日は15:00まで",
    area: "",
    stories: [
      {
        kind: "history",
        heading: "貯水池を、湿地に戻す",
        body: `この場所には、ヴィクトリア朝に造られた4つの貯水池が並んでいた。水道の設備として役目を終えたあと、野鳥と湿地の保護団体**WWT**(野鳥湿地トラスト)が、コンクリートの池を掘り直し、浅瀬や葦原、草地のある湿地に作り変えた。

開園は2000年5月。大都市の中に、人の手で一から湿地を作った例として知られている。入口の前には、WWTを創設した自然保護家ピーター・スコットの像が立っている。`,
      },
      {
        kind: "context",
        heading: "冬に来る鳥を見る",
        body: `池のほとりにはいくつもの観察小屋があり、窓から静かに野鳥を眺められる。冬は北から渡ってきたカモの仲間が池に集まる季節で、葦原では珍しいサンカノゴイが見られることもある。

鳥のほかに、カワウソの飼育場もある。駅から遠く、敷地も広いので、半日を充てるつもりで行くと落ち着いて回れる。ハマースミス橋が改修で閉まっているため、ハマースミス側から来るときはバスか、川沿いの小道を歩くことになる。`,
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* 描画チェック                                                        */
/* ------------------------------------------------------------------ */

function rendersRawBold(md: string): boolean {
  if (!md.includes("**")) return false;
  const html = renderToStaticMarkup(React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, md));
  return html.includes("**");
}

const MD = /\*\*|\[.+?\]\(.+?\)/;

function check(): string[] {
  const bad: string[] = [];
  for (const spot of SPOTS) {
    for (const s of spot.stories) {
      s.body.split(/\n\n+/).forEach((p, i) => {
        if (rendersRawBold(p)) bad.push(`${spot.slug} / ${s.heading} 第${i + 1}段落`);
      });
    }
    for (const [k, v] of Object.entries({
      tagline: spot.tagline,
      summary: spot.summary,
      openingHours: spot.openingHours,
      closedNote: spot.closedNote ?? "",
    })) {
      if (MD.test(v)) bad.push(`${spot.slug} / ${k} にマークダウン`);
    }
    // 日本語の本文に半角英単語が紛れていないか(attraction-story-writing-rules)。
    for (const t of [spot.summary, ...spot.stories.map((s) => s.body)]) {
      const words = t.match(/[A-Za-z]{3,}/g)?.filter((w) => !["WWT"].includes(w));
      if (words?.length) bad.push(`${spot.slug} 半角英単語: ${words.join(", ")}`);
    }
  }
  return bad;
}

async function main() {
  const problems = check();
  if (problems.length > 0) {
    problems.forEach((p) => console.error(`✗ ${p}`));
    process.exitCode = 1;
    return;
  }

  const images = await Promise.all(SPOTS.map((s) => resolveCommonsImage(s.image)));
  images.forEach((img, i) => {
    if (!img) throw new Error(`Commons の画像を解決できなかった: ${SPOTS[i].image}`);
  });

  console.log(APPLY ? "== 投入 ==\n" : "== ドライラン(--apply で投入) ==\n");

  for (const [i, spot] of SPOTS.entries()) {
    const img = images[i]!;
    const clash = await prisma.attraction.findFirst({
      where: { name: spot.name, slug: { not: spot.slug } },
      select: { slug: true },
    });
    if (clash) throw new Error(`name が ${clash.slug} と衝突する`);
    const existing = await prisma.attraction.findUnique({ where: { slug: spot.slug }, select: { id: true } });
    console.log(
      `${spot.name} (${spot.slug}) ${existing ? "既存を更新" : "新規"} / 読み物${spot.stories.length}本 ` +
        `${spot.stories.reduce((n, s) => n + s.body.length, 0)}字 / 画像 ${img.credit}`,
    );
    if (!APPLY) continue;

    const { stories, image: _file, ...cols } = spot;
    const row = await prisma.attraction.upsert({
      where: { slug: spot.slug },
      create: { ...cols, ...imageColumns(img), image: img.url },
      update: { ...cols, ...imageColumns(img), image: img.url },
      select: { id: true },
    });
    await prisma.$transaction([
      prisma.attractionStory.deleteMany({ where: { attractionId: row.id } }),
      prisma.attractionStory.createMany({
        data: stories.map((s, n) => ({
          attractionId: row.id,
          kind: s.kind,
          heading: s.heading,
          body: s.body,
          displayOrder: n + 1,
          // 移行スクリプトが触らない目印(attraction-story-source-guard)。
          source: "authored",
        })),
      }),
    ]);
    console.log(`  → ${spot.slug} を投入`);
  }
  if (!APPLY) console.log("\n--apply を付けると投入します。");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
