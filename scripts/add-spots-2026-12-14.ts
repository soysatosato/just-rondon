/**
 * 2026-12-14 の追加候補の調査で「優先・中」とした2か所を観光スポットとして追加する。
 *
 *   npx tsx scripts/add-spots-2026-12-14.ts            # 何が起きるか表示＋描画チェック
 *   npx tsx scripts/add-spots-2026-12-14.ts --apply    # 投入
 *
 * 冪等。slug で upsert し、読み物(AttractionStory)と回り方(AttractionVisitStep)は
 * 作り直す。
 *
 * ------------------------------------------------------------------
 * なぜこの2か所なのか
 * ------------------------------------------------------------------
 * ライトルーム: これまで演目を1本ずつ観光スポットにしていた(the-moonwalkers-london、
 *   prehistoric-planet-london。どちらも会期が終わって非公開)。演目は数か月で入れ替わるので、
 *   会場を1本にして、演目は読み物の1節で扱う。旧 slug は lib/sightseeing/renamed-slugs.js で
 *   こちらへ送る(プリヒストリック・プラネットは2027年3月に同じ会場へ戻ってくる)。
 * アブサード・シティ: 2026年10月15日にウェストフィールド・ロンドンに開いた大型の没入型施設。
 *
 * ------------------------------------------------------------------
 * SOURCES(2026-12-14 に確認)
 * ------------------------------------------------------------------
 * ライトルーム(公式 https://lightroom.uk/ と各演目のページ)
 *   12 Lewis Cubitt Square, London N1C 4DY。キングス・クロス・セント・パンクラス駅から約10分、
 *   コール・ドロップス・ヤードの北。
 *   月 10:00〜17:30、火 9:30〜17:30、水〜金 10:00〜21:00、土 9:30〜21:00、日 10:00〜17:30、
 *   最終入場は閉館の1時間前。
 *   大人£25から(演目と日時で変わる)、3歳未満は無料、オンライン予約の手数料£2。
 *   16歳未満は大人の同伴が要る。高さ11メートルの壁4面と床に映す。座っても立っても見られる。
 *   59プロダクションズとロンドン・シアター・カンパニーの共同事業。
 *   これまでの演目: デイヴィッド・ホックニー(2023年2月の開館時)、ザ・ムーンウォーカーズ
 *   (2023年12月)、ヴォーグ(2024年11月)、プリヒストリック・プラネット(2025年7月)。
 *   いまの演目: ウォレスとグルミットほかアードマン作品の「Larger Than Life」(2026年10月〜
 *   2027年2月21日)、「David Bowie: You're Not Alone」(2026年4月〜2027年4月10日)、
 *   予定: 「Matisse: Joy」(2027年1月27日から)、「Prehistoric Planet: Discovering Dinosaurs」
 *   (2027年3月27日〜6月6日、約50分)。
 *
 * アブサード・シティ(公式 https://london.wakethetiger.com/ の FAQ・所在地・アフター・アワーズ)
 *   Unit 5001, Ariel Way, Shepherd's Bush, London W12 7GA。ウェストフィールド・ロンドンの
 *   1階(英国式。日本の2階)、マークス&スペンサーの隣。
 *   最寄駅: Shepherd's Bush(セントラル線)、White City(セントラル線)、Wood Lane・
 *   Shepherd's Bush Market(ハマースミス&シティ線)。分数は公式に無いので書かない。
 *   「a self-guided, non-linear experience, where you can spend 2-3 hours exploring」
 *   3歳未満は無料。13歳以上はひとりで入れ、13歳未満は18歳以上の大人の同伴が要る。
 *   ベビーカーは中に入れない(入口に置き場)。完全キャッシュレス。持ち込みの飲食は不可。
 *   小さな荷物とコートは有料ロッカー、大きな荷物は預けられない。
 *   大人だけの夜の回「After Hours」は18歳以上・別の券。
 *   開館時間: ウェストフィールドの掲載
 *   https://www.westfield.com/en/united-kingdom/london/entertainment/wake-the-tiger/86369
 *   「Until the end of the year … Monday to Saturday: 11am - 8pm (last entry 6pm). Sunday:
 *   11am - 7pm (last entry 5pm).」2027年からの時間はまだ出ていない。
 *   料金: 公式の券は予約の画面(Weezevent)でしか金額を出さない。検索エンジンに残る公式の
 *   表示が「Tickets from just £21* (+ booking fee). Prices subject to availability.」、
 *   Time Out の掲載が£22.95〜£39.95。早く予約した時間枠ほど安い(公式)。
 *   開業日 2026年10月15日、ブームタウン(音楽祭)の制作陣による、ブリストルが1号:
 *   https://www.timeout.com/london/news/absurd-city-immersive-experience-westfield-opening-date-tickets-072126
 *   https://www.shortlist.com/entertainment/a-huge-new-immersive-experience-from-the-producers-of-boomtown-is-heading-to-london
 *   https://www.visitlondon.com/blog/wake-the-tiger-london
 *
 * 座標は郵便番号の代表点(postcodes.io)。
 *
 * 本文の約束は add-spots-2026-11-23.ts と同じ。事実(料金・開館・所要)は読み物に
 * 書かない(演目の会期だけは例外で、節の見出しに時点を入れる)。
 * 閉じの ** を句読点・閉じ括弧の直後に置かない。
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
const CHECKED = new Date("2026-12-14T12:00:00Z");

type Story = { kind: "context" | "history" | "trivia" | "highlight" | "practical"; heading: string; body: string };
type Step = { kind: "arrival" | "highlight" | "missable" | "tip"; title: string; body: string };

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
  closedDaysCheckedAt: Date | null;
  closedNote: string | null;
  area: string | null;
  stories: Story[];
  visitFlow: Step[];
};

const SPOTS: Spot[] = [
  {
    image: "File:Lightroom 12 Lewis Cubitt Square 2024-11-04.jpg",
    slug: "lightroom-kings-cross",
    name: "ライトルーム",
    engName: "Lightroom",
    tagline: "高さ11メートルの壁4面と床に映像を映す、キングス・クロスの没入型の劇場",
    summary:
      "キングス・クロスのコール・ドロップス・ヤードの北に、2023年に開いた映像の劇場。四方の壁と床いっぱいに映像を映し、観客は座っても歩きながらでも見られる。演目は数か月ごとに入れ替わり、デイヴィッド・ホックニーの絵、月面着陸、雑誌ヴォーグ、恐竜などを扱ってきた。",
    address: "12 Lewis Cubitt Square, London N1C 4DY, UK",
    // 郵便番号 N1C 4DY の代表点(postcodes.io)。
    lat: 51.537235,
    lng: -0.126431,
    website: "https://lightroom.uk/",
    category: "entertainment",
    recommendLevel: 3,
    isFree: false,
    isForKids: true,
    mustSee: false,
    priceAdult: "£25〜(演目と日時で変わる。オンライン予約は手数料£2)",
    priceChild: "演目によって変わる(3歳未満は無料)",
    durationText: "1時間前後(演目1本)",
    nearestStation: "King's Cross St Pancras駅 徒歩10分",
    openingHours: "10:00〜17:30(水〜土は21:00まで。火・土は9:30から。最終入場は閉館の1時間前)",
    closedWeekdays: [],
    closedDaysCheckedAt: CHECKED,
    closedNote: null,
    area: null,
    stories: [
      {
        kind: "context",
        heading: "スクリーンの前ではなく、映像の中に座る",
        body: `入ると、天井の高い四角い部屋がひとつあるだけである。高さ11メートルの壁の4面と床に映像が映り、どこを向いても画面になる。前方の舞台を見る映画館や劇場と違って、観客は映像に囲まれて座る。

座って見てもいいし、立って歩き回ってもいい。床に映る映像の上を歩くと、**自分の足元まで絵の一部**になる。

演目は1本1時間前後で、数か月ごとに入れ替わる。同じ部屋で、ある季節は画家の筆の跡を、別の季節は月面や白亜紀の森を見せる。行く前に、いま何がかかっているかを確かめるところから始まる場所である。`,
      },
      {
        kind: "history",
        heading: "劇場の人たちが作った、映像の部屋",
        body: `ライトルームを作ったのは、テムズ川沿いのブリッジ・シアターを運営する**ロンドン・シアター・カンパニー**と、舞台やオリンピックの式典の映像を手がけてきた**59プロダクションズ**である。芝居を作る側が、俳優のいない劇場を建てたことになる。

2023年2月、最初の演目はデイヴィッド・ホックニーだった。画家本人の語りとともに、その絵を壁いっぱいに映した。年末には俳優トム・ハンクスが語る月面着陸の演目が続き、2024年には雑誌ヴォーグの歴史、2025年には恐竜のドキュメンタリーを題材にした。

キングス・クロスは、もとは鉄道の貨物と石炭の置き場だった一帯である。2010年代に再開発が進み、石炭の荷降ろし場はコール・ドロップス・ヤードという買い物の通りに変わった。ライトルームはその北の端、新しく建った建物の足元にある。`,
      },
      {
        kind: "context",
        heading: "2026年12月時点の演目",
        body: `- **ウォレスとグルミット**ほか、アードマンのアニメを題材にした映像ショー。2027年2月21日まで
- **デヴィッド・ボウイ**の映像ショー。2027年4月10日まで
- **マティス**の切り絵を題材にした演目。2027年1月27日から
- **プリヒストリック・プラネット**(恐竜)の再演。2027年3月27日から6月6日まで

券は演目ごとの日時指定で、料金も演目と日時で変わる。`,
      },
    ],
    visitFlow: [
      {
        kind: "arrival",
        title: "キングス・クロス駅から北へ10分",
        body: "キングス・クロス・セント・パンクラス駅から、グラナリー・スクエアを抜けて北へ歩きます。コール・ドロップス・ヤードの先、ルイス・キュービット・スクエアに面した建物の足元に、赤い大きな看板の入口があります。",
      },
      {
        kind: "highlight",
        title: "部屋の真ん中寄りで見る",
        body: "映像は四方の壁と床に出るので、壁際にいると後ろが見えません。部屋の真ん中寄りに座るか、ときどき立ち位置を変えると全体が視界に入ります。床に映る映像の上を歩くのも、ここならではの見方です。",
      },
      {
        kind: "tip",
        title: "券は演目ごとの日時指定",
        body: "券は演目1本ずつ、日時を指定して買います。演目は数か月で入れ替わり、同じ時期に2本かかっていることもあるので、行く日に見たいものがかかっているかを公式で確かめてから取ってください。16歳未満は大人の同伴が要ります。",
      },
    ],
  },
  {
    image: "File:Westfield White City - geograph.org.uk - 8247506.jpg",
    slug: "absurd-city-wake-the-tiger",
    name: "アブサード・シティ(ウェイク・ザ・タイガー)",
    engName: "Wake The Tiger: Absurd City",
    tagline: "扉の先を自分で選んで進む、ショッピングセンターの2フロアを使った没入型の遊び場",
    summary:
      "ウェストフィールド・ロンドンの中に2026年10月に開いた、歩き回る型の没入型施設。2フロアに5つの地区と100を超える空間があり、決まった順路はない。扉や抜け道を選びながら奇妙な街を探検する。英国の音楽祭ブームタウンの制作陣がブリストルで始めたもので、ロンドンは2か所目。子どもから大人まで入れ、13歳以上はひとりでも入れる。",
    address: "Unit 5001, Ariel Way, Westfield London, Shepherd's Bush, London W12 7GA, UK",
    // 郵便番号 W12 7GA の代表点(postcodes.io)。
    lat: 51.507459,
    lng: -0.222272,
    website: "https://london.wakethetiger.com/",
    category: "entertainment",
    recommendLevel: 3,
    isFree: false,
    isForKids: true,
    mustSee: false,
    priceAdult: "£21〜(日時と予約の早さで変わる。予約手数料が別)",
    priceChild: "3歳未満は無料(子どもの料金は予約の画面で確認)",
    durationText: "2〜3時間",
    nearestStation: "Wood Lane駅・White City駅・Shepherd's Bush駅(どれもウェストフィールド・ロンドンの隣)",
    openingHours:
      "2026年末までは 月〜土 11:00〜20:00・日 11:00〜19:00(最終入場は閉館の2時間前)。2027年からの時間は未発表",
    closedWeekdays: [],
    // 2027年からの営業が出ていないので、休みの曜日は「確かめた」にしない。
    closedDaysCheckedAt: null,
    closedNote: null,
    area: null,
    stories: [
      {
        kind: "context",
        heading: "順路のない、架空の街をひとつ歩く",
        body: `アブサード・シティは、ショッピングセンターの2フロアに作られた架空の街である。5つの地区に100を超える空間があり、**決まった順路がない**。扉を開け、通路をくぐり、階段を上り下りして、どこへ進むかを自分で選ぶ。

部屋ごとに作りがまったく違い、隠れた扉や抜け道もある。同じ時間に入った人でも、出てくるまでに通った場所がばらばらになる。2回目に行くと、前に見つけられなかった部屋に出ることがある。

中には、ワンダーグラウンドという名前のバーと食堂がある。歩き疲れたらここで休んで、また探検に戻る。決まった筋を追うのではなく、**自分のペースで歩き回る**施設である。`,
      },
      {
        kind: "history",
        heading: "音楽祭の作り手が、ブリストルから持ってきた",
        body: `ウェイク・ザ・タイガーは、イングランド南部のハンプシャーで開かれてきた夏の音楽祭**ブームタウン**の制作陣が始めた施設である。ブームタウンは、会場の丘に映画のセットのような架空の街を建てることで知られ、その作り込みを屋内に持ち込んだのがウェイク・ザ・タイガーになる。

1号はブリストルにあり、ロンドンは2か所目にあたる。2026年10月15日、シェパーズ・ブッシュのウェストフィールド・ロンドンの中に開いた。自分たちでは遊園地をもじって「アメイズメント・パーク」(驚きの遊園地)と呼んでいる。

ショッピングセンターの空き区画を体験型の施設に変える動きは、ロンドンでほかにも続いている。東のウェストフィールド・ストラットフォード・シティには、2027年2月に没入型の街ファントム・ピークが移ってくる。`,
      },
    ],
    visitFlow: [
      {
        kind: "arrival",
        title: "マークス&スペンサーの隣から入る",
        body: "入口はウェストフィールド・ロンドンの1階(英国式の数え方。日本でいう2階)、マークス&スペンサーの隣です。ショッピングセンターの中は広いので、館内の案内図でマークス&スペンサーを目印に歩くと迷いません。",
      },
      {
        kind: "tip",
        title: "ベビーカーと大きな荷物は持ち込めない",
        body: "中は通路が狭く、ベビーカーは入口の置き場に預けます。赤ちゃんは抱っこ紐で連れて入るのが勧められています。コートや小さな荷物は有料のロッカーに入りますが、スーツケースのような大きな荷物は預けられません。支払いはカードだけで、現金は使えません。",
      },
      {
        kind: "tip",
        title: "13歳未満は大人と一緒に",
        body: "13歳以上はひとりで入れますが、13歳未満は18歳以上の大人と一緒に回る決まりです。夜は大人だけの回(18歳以上、別の券)が開く日があります。",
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
      if (rendersRawBold(s.body)) bad.push(`${spot.slug} / ${s.heading} 全体`);
    }
    for (const [k, v] of Object.entries({
      tagline: spot.tagline,
      summary: spot.summary,
      openingHours: spot.openingHours,
      closedNote: spot.closedNote ?? "",
      ...Object.fromEntries(spot.visitFlow.map((s, i) => [`visitFlow[${i}]`, s.title + s.body])),
    })) {
      if (MD.test(v)) bad.push(`${spot.slug} / ${k} にマークダウン`);
    }
    // 日本語の本文に半角英単語が紛れていないか(attraction-story-writing-rules)。
    for (const t of [spot.summary, ...spot.stories.map((s) => s.body), ...spot.visitFlow.map((s) => s.body)]) {
      const words = t.match(/[A-Za-z]{3,}/g);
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
    const museumClash = await prisma.museum.findUnique({ where: { slug: spot.slug }, select: { slug: true } });
    if (museumClash) throw new Error(`slug が美術館 ${museumClash.slug} と衝突する`);
    const existing = await prisma.attraction.findUnique({ where: { slug: spot.slug }, select: { id: true } });
    console.log(
      `${spot.name} (${spot.slug}) ${existing ? "既存を更新" : "新規"} / 読み物${spot.stories.length}本 ` +
        `${spot.stories.reduce((n, s) => n + s.body.length, 0)}字 / 回り方${spot.visitFlow.length} / 画像 ${img.credit}`,
    );
    if (!APPLY) continue;

    const { stories, visitFlow, image: _file, ...cols } = spot;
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
      prisma.attractionVisitStep.deleteMany({ where: { attractionId: row.id } }),
      prisma.attractionVisitStep.createMany({
        data: visitFlow.map((s, n) => ({
          attractionId: row.id,
          kind: s.kind,
          title: s.title,
          body: s.body,
          displayOrder: n + 1,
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
