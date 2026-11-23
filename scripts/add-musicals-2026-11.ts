/**
 * /musicals に、上演中の新作1本と2027年に開幕する6本、その劇場のうち
 * 未登録だった2館を追加する(2026-11-23)。
 *
 *   npx tsx scripts/add-musicals-2026-11.ts                 # 何が起きるか表示＋太字の描画チェック
 *   npx tsx scripts/add-musicals-2026-11.ts --apply         # 投入
 *   npx tsx scripts/add-musicals-2026-11.ts --apply --slug=miss-saigon
 *
 * 冪等。Theatre / Musical とも slug で upsert する。
 *
 * ------------------------------------------------------------------
 * なぜこの7作品なのか
 * ------------------------------------------------------------------
 * 2026-11-23 の鮮度点検で、Official London Theatre(SOLT)・londontheatre.co.uk・
 * WhatsOnStage の一覧と既存42作品を突き合わせた。1/3〜1/9 に8作品が終演する
 * ので、その後を埋める作品のページが要る。
 *
 *   上演中   プライド(ブリッジ劇場、2026/11/12〜)
 *   2027年   ダーティ・ダンシング(1/19) / ビリー・エリオット(2/12) /
 *            きみに読む物語(3/10) / キューティ・ブロンド(3/22) /
 *            ミス・サイゴン(5/13) / チャーリーとチョコレート工場(6/4)
 *
 * 開幕前の6作品も isOnShow = true にしてある(add-musicals-2026-09.ts と同じ
 * 理由: false にすると劇場ページで「過去の上演作品」に並ぶ)。開幕日は
 * lib/musicals/runs.ts の opens に入れたので、一覧のカードと作品ページには
 * 「◯月◯日開幕」と出る。トップの棚は mustSee だけを読むので、開幕前の作品は
 * 出ない(mustSee = false)。
 *
 * 見送ったもの:
 *   - Redcliffe(クライテリオン、2027/1/28〜4/17): 筋が公式の2行(18世紀
 *     ブリストルの実話、ウィリアムと船乗りリチャード)しか無く、あらすじと
 *     結末を書けない。https://officiallondontheatre.com/show/redcliffe-111478329/
 *   - Little Dancer(ヘイマーケット、2027/2/15〜3/27): 6週間だけで、舞台の
 *     筋の詳細が公表されていない。
 *   - The Greatest Showman(ドルリー・レーン)・Nanny McPhee(オールドウィッチ):
 *     ロンドンの日程が未発表(londontheatre.co.uk「No performances are
 *     currently on sale」)。
 *
 * ------------------------------------------------------------------
 * 劇場名の注意
 * ------------------------------------------------------------------
 * シャフツベリー劇場は2027年2月からジュディ・デンチ劇場に改名する。
 * 『アベニューQ』の千秋楽(2027/1/3)までは旧名なので Theatre の行は旧名の
 * まま。『きみに読む物語』の本文と画像は開幕時の新名で書いた。改名の日が
 * 来たら Theatre(slug: shaftesbury)の name / nameJa を直すこと。
 *   https://www.whatsonstage.com/news/shaftesbury-theatre-to-be-renamed-the-judi-dench-theatre_1725120/
 *   https://www.londontheatre.co.uk/show/48434-the-notebook (「Venue: Judi Dench Theatre」)
 *
 * ------------------------------------------------------------------
 * 事実の出典(2026-11-23 に確認)
 * ------------------------------------------------------------------
 * 会期・上演時間・推奨年齢は作品ごとに出典URLを真横に書いた。各作品とも
 * 製作側の公式サイトを見つけられなかったので、website には Official London
 * Theatre(劇場協会 SOLT の公式)の作品ページを入れた。
 * 上演時間・推奨年齢は、出典どうしが食い違うもの(OLT「未定」と LT の数字
 * など)は null(未確認)にした。休憩の長さは公式に分数が無いので全作 null。
 *
 * 筋は、原作の小説・映画と既存の上演(ブロードウェイ・ロンドン初演)で
 * 確かめられる範囲だけを書いた。新演出で場面の順が変わることがあるので、
 * 細かい演出(舞台装置・曲順)には触れていない。
 *
 * ------------------------------------------------------------------
 * 画像
 * ------------------------------------------------------------------
 * 公式のキービジュアルは使わず、scripts/render-musical-cards.tsx で書き出した
 * 題字カード(public/images/musicals/<slug>.png)にした。理由はそちらの冒頭。
 *
 * ------------------------------------------------------------------
 * 本文の書き方(add-musicals-2026-09.ts と同じ約束)
 * ------------------------------------------------------------------
 *   - storyHook / scenes(→description) / storyEnding / 劇場の3節は markdown
 *   - summary / blurb / tagline / highlights / appeals.body / oneLiner は
 *     プレーンテキスト(markdown 不可)
 *   - scenes はクライマックスの手前で止め、結末は storyEnding に置く
 *   - 閉じの ** の直前に句読点・閉じ括弧を置かない。ドライランで
 *     react-markdown に通して、生の ** が残らないことを確かめる
 */

import "dotenv/config";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PrismaClient } from "@prisma/client";
import type { MusicalAppeal, MusicalCharacter } from "../components/musicals/story";
import { cardPath } from "./render-musical-cards";

const prisma = new PrismaClient();

/** 上演状況と上演時間などを確かめた日。lastVerifiedAt / factsVerifiedAt に入る。 */
const VERIFIED_AT = new Date("2026-11-23T12:00:00Z");

type NewTheatre = {
  slug: string;
  name: string;
  nameJa: string;
  address: string;
  lat: number;
  lng: number;
  nearestStation: string;
  capacity: number;
  operator: string;
  intro: string;
  seatingNotes: string | null;
  visitNotes: string;
};

type EnglishForm = "sung-through" | "dialogue-heavy" | "balanced" | "non-verbal";

type NewMusical = {
  slug: string;
  name: string;
  engName: string;
  theatreSlug: string;
  tagline: string;
  summary: string;
  blurb: string;
  highlights: string[];
  original: string;
  website: string;
  recommendLevel: number;
  runtimeMinutes: number | null;
  minAgeGuidance: number | null;
  englishForm: EnglishForm;
  englishNote: string;
  storyHook: string;
  characters: MusicalCharacter[];
  appeals: MusicalAppeal[];
  scenes: string;
  storyEnding: string;
};

// ====================================================================
// 劇場
// ====================================================================

const THEATRES: NewTheatre[] = [
  {
    // https://www.londontheatre.co.uk/venues/the-bridge-theatre
    //   「3 Potters Fields Park」「SE1 2SG」「900 capacity」、
    //   「Nicholas Hytner and Nick Starr founded the London Theatre Company」
    // https://en.wikipedia.org/wiki/Bridge_Theatre (2017年10月開場、舞台の形を組み替えられる)
    // 座標は郵便番号 SE1 2SG の代表点(postcodes.io)、最寄駅は TfL の徒歩経路。
    slug: "bridge-theatre",
    name: "Bridge Theatre",
    nameJa: "ブリッジ劇場",
    address: "3 Potters Fields Park, London SE1 2SG, UK",
    lat: 51.504066,
    lng: -0.077288,
    nearestStation: "London Bridge (Northern, Jubilee) 徒歩10分",
    capacity: 900,
    operator: "ロンドン・シアター・カンパニー",
    intro: `タワー・ブリッジの南のたもと、ポッターズ・フィールズ公園に面した新しいビルの中にある劇場です。国立劇場の芸術監督だったニコラス・ハイトナーと、同じく国立劇場の幹部だったニック・スターが立ち上げたロンドン・シアター・カンパニーが、2017年に開きました。

客席は約900席。**作品ごとに舞台と客席の形を組み替えられる造り**で、正面に舞台を置く普通の形のほか、客席が舞台を囲む形や、立ち見の観客が舞台の上を動き回る形で上演されることもあります。ウェスト・エンドの劇場街からは離れていますが、新作や話題の演出がよくかかる劇場です。`,
    seatingNotes: null,
    visitNotes: `- 最寄りはロンドン・ブリッジ駅で、川沿いをタワー・ブリッジの方へ10分ほど歩きます。
- 劇場の前からはタワー・ブリッジと対岸のロンドン塔が近くに見えます。開演前に川沿いを歩くと、夜景がそのまま見られます。
- ウェスト・エンドの劇場街からは離れています。終演後の食事は、ロンドン・ブリッジ駅の周りかバラ・マーケットの方が店を見つけやすい場所です。`,
  },
  {
    // https://officiallondontheatre.com/venue/london-coliseum/
    //   「St Martin's Ln, London, WC2N 4ES」「a capacity of 2,359」「home to The English National Opera」、
    //   Leicester Square / Charing Cross まで 350m
    // https://en.wikipedia.org/wiki/London_Coliseum
    //   「It has 2,359 seats – the largest capacity of any theatre in London.」、
    //   1904年開場、設計フランク・マッチャム、屋上の地球儀、ENO の本拠地
    // 座標は郵便番号 WC2N 4ES の代表点(postcodes.io)、最寄駅は TfL の徒歩経路。
    slug: "london-coliseum",
    name: "London Coliseum",
    nameJa: "ロンドン・コロシアム",
    address: "St Martin's Ln, London WC2N 4ES, UK",
    lat: 51.509912,
    lng: -0.12627,
    nearestStation: "Charing Cross (Northern, Bakerloo) 徒歩3分 / Leicester Square 徒歩5分",
    capacity: 2359,
    operator: "イングリッシュ・ナショナル・オペラ",
    intro: `セント・マーティンズ・レーンに建つ、**ロンドンでいちばん席数の多い劇場**です(2,359席)。1904年に、劇場建築で知られるフランク・マッチャムの設計で開場しました。屋上の塔の上で回る地球儀が目印です。

ふだんはイングリッシュ・ナショナル・オペラの本拠地で、冬にはイングリッシュ・ナショナル・バレエの『くるみ割り人形』もかかります。オペラのシーズンの合間に、ミュージカルが期間を区切って上演されます。`,
    seatingNotes: null,
    visitNotes: `- トラファルガー広場から北へ歩いて数分。ナショナル・ギャラリーの東側の裏手にあたります。
- 客席は4層あり、上の階ほど舞台から遠くなります。いちばん上の階からは、オペラグラスがあると表情まで見えます。
- 席数が多いぶん、開演前と休憩中のロビーやトイレは混みます。時間に余裕をもって入るのが確実です。`,
  },
];

// ====================================================================
// 作品
// ====================================================================

const MUSICALS: NewMusical[] = [
  // ------------------------------------------------------------------
  // プライド
  // https://officiallondontheatre.com/show/pride-111469360/
  //   「Pride opens on 12th November 2026 and is currently scheduled to run until 8th May 2027.」
  //   「record-breaking sold-out runs at Cardiff's Sherman Theatre and London's National Theatre」
  //   「an original soundtrack of songs inspired by pop, rock, disco and the rich Welsh choral tradition」
  // https://www.londontheatre.co.uk/show/47806-pride-bridge-theatre
  //   「2hr 40 min. Incl. 1 interval」「Ages 12+」
  // https://www.whatsonstage.com/news/pride-musical-announces-full-bridge-theatre-company_1735013/
  //   「with a book and lyrics by Stephen Beresford」「developed and directed by Matthew Warchus」
  // 史実(LGSM、デュレイス渓谷、Pits and Perverts、1985年の労働党大会、マーク・アシュトンの死):
  //   https://en.wikipedia.org/wiki/Lesbians_and_Gays_Support_the_Miners
  //   https://en.wikipedia.org/wiki/Mark_Ashton_(activist)
  //   https://en.wikipedia.org/wiki/Pride_(2014_film)
  // ------------------------------------------------------------------
  {
    slug: "pride-the-musical",
    name: "プライド",
    engName: "Pride",
    theatreSlug: "bridge-theatre",
    tagline: "1984年の炭鉱ストを、ロンドンのゲイとレズビアンが支えた実話",
    summary:
      "1984年、炭鉱ストライキのさなか。ロンドンの若い活動家マーク・アシュトンは仲間と募金を始め、受け取ってくれる炭鉱の村を探して南ウェールズの谷にたどり着きます。2014年の映画『パレードへようこそ』の脚本家スティーヴン・ベレスフォードと監督マシュー・ウォーチャスが、自ら舞台にした新作ミュージカル。カーディフと国立劇場での完売公演を経て、2026年11月12日からブリッジ劇場で上演中です(予約は2027年5月8日まで)。",
    blurb: "どこにも受け取ってもらえない募金箱と、ウェールズの小さな村。笑って泣ける英国の実話。",
    highlights: ["映画『パレードへようこそ』の舞台化", "1984年の炭鉱ストの実話", "ウェールズの合唱の伝統を取り入れた音楽"],
    original: "2014年の映画『パレードへようこそ』(原題 Pride)と、その元になった実話",
    website: "https://officiallondontheatre.com/show/pride-111469360/",
    recommendLevel: 4,
    runtimeMinutes: 160,
    minAgeGuidance: 12,
    englishForm: "balanced",
    englishNote:
      "台詞と歌が半々で、ウェールズ訛りの英語と、1980年代の政治の言葉がたくさん出てきます。映画『パレードへようこそ』を先に観ておくと、筋を追うのがずっと楽になります。",
    storyHook: `1984年、イングランドとウェールズの炭鉱で、閉山に反対するストライキが続いていました。政府は一歩も引かず、新聞はストを叩き、炭鉱の家族は給料のない冬を迎えようとしています。

ロンドンの若い活動家**マーク・アシュトン**は、ある日ふと気づきます。警察に追い回され、新聞に叩かれ、政府から敵とみなされている——それは自分たちゲイやレズビアンが、いつも受けてきた扱いと同じではないか。

マークは仲間と「炭鉱労働者を支援するレズビアンとゲイの会」を立ち上げ、街頭で募金を始めます。ところが集まったお金を、組合はなかなか受け取ろうとしません。そこで彼らは、**炭鉱の村へ直接届ける**ことにします。

行き先は、南ウェールズの谷にある炭鉱の村。都会のゲイの若者たちと、保守的な炭鉱の村の人々。**出会うはずのなかった二つの集団の、実際にあった話です**。`,
    characters: [
      {
        name: "マーク・アシュトン",
        role: "会の創設者",
        oneLiner: "北アイルランド育ちの若い活動家。言葉より先に体が動き、周りを巻き込んでいく。",
      },
      {
        name: "ジョナサン",
        role: "会の仲間",
        oneLiner: "若い仲間たちより一回り年上の俳優。村の人々の前でも臆さず、場の空気を変えてしまう。",
      },
      {
        name: "ダイ",
        role: "村の代表",
        oneLiner: "村から最初にロンドンへやって来る男。差し出された手を、ためらわずに握り返す。",
      },
      {
        name: "グウェン",
        role: "村の年配の女性",
        oneLiner: "村の古株。都会から来た若者たちに、誰よりも先に興味を示す。",
      },
      {
        name: "モーリーン",
        role: "村の住人",
        oneLiner: "村の評判を気にして、ゲイやレズビアンからの支援を受け入れることに強く反対する。",
      },
      {
        name: "シャン",
        role: "炭鉱労働者の妻",
        oneLiner: "ストの中で、自分にも声を上げる力があることに気づいていく。",
      },
    ],
    appeals: [
      {
        kind: "trivia",
        title: "映画を作った二人が、自分で舞台にした",
        body: "台本と作詞は、映画の脚本を書いたスティーヴン・ベレスフォード。演出は映画の監督で、ミュージカル『マチルダ』の演出家としても知られるマシュー・ウォーチャスです。映画と同じ二人が、同じ実話を今度は歌で語り直しています。",
      },
      {
        kind: "trivia",
        title: "カーディフと国立劇場で完売してから",
        body: "最初の上演は、物語の舞台に近いカーディフのシャーマン劇場。次がロンドンの国立劇場で、どちらも完売しました。そのあと、約900席のブリッジ劇場に移ってきています。",
      },
      {
        kind: "trivia",
        title: "会も村も、実在した",
        body: "「炭鉱労働者を支援するレズビアンとゲイの会」は実在し、南ウェールズのデュレイス渓谷の炭鉱の村々を支援しました。1984年12月には、カムデンのエレクトリック・ボールルームで支援のための慈善コンサートを開いています。",
      },
      {
        kind: "highlight",
        title: "ウェールズの合唱が、音楽の芯になっている",
        body: "公式は音楽を、ポップ、ロック、ディスコ、そしてウェールズの合唱の伝統から生まれた新曲と紹介しています。炭鉱の村の人々の歌と、ロンドンの若者たちのダンス音楽が、同じ舞台でぶつかり合います。",
      },
    ],
    scenes: `## 物語の前半：届け先を探して

### 1984年、ロンドン
- 炭鉱ストが長引くなか、マークは仲間と街頭で募金を始める。
- 「炭鉱労働者を支援するレズビアンとゲイの会」が生まれるが、集めたお金の受け取り手が見つからない。

### 谷の村へ
- 会は電話をかけ続け、南ウェールズの谷の炭鉱の村とつながる。
- 村からダイがロンドンへやって来て、会の仲間たちの前で礼を述べる。

## 物語の後半：村とロンドン

### 村を訪ねる
- 会のメンバーが村を訪ねる。迎える人々の反応は、戸惑いから好奇心までさまざま。
- グウェンたちは若者たちを面白がり、少しずつ打ち解けていく。モーリーンは反発を強める。

### 冬
- 新聞が会の支援を面白おかしく書き立て、村の中に亀裂が入る。
- 会はロンドンで、炭鉱の村のための大きな慈善コンサートを開く。`,
    storyEnding: `物語の結末は、史実と同じです。

1985年3月、ストライキは炭鉱側の敗北で終わります。村の人々が勝ち取れたものは、ほとんどありませんでした。

それでも、つながりは残ります。その年の夏、ロンドンのプライド・パレードの先頭には、南ウェールズの炭鉱労働者たちが組合の旗を掲げて現れます。そしてその秋の労働党大会では、同性愛者の権利を支持する決議が初めて通ります。それを後押ししたのは、炭鉱労働者の組合の票でした。

マーク・アシュトンは1987年、26歳で亡くなります。助け合ったのは、ほんの一年のことでした。`,
  },

  // ------------------------------------------------------------------
  // ダーティ・ダンシング
  // https://www.londontheatre.co.uk/show/48269-dirty-dancing
  //   「Dates: 19 January 2027 - 24 April 2027」「limited West End season」
  //   「2hr 15min. Incl. 1 interval」「Ages 14+. Under 16s must be accompanied ...」
  //   「28 Old Compton Street, London, W1D 4HS」(プリンス・エドワード劇場)
  // 台本エレノア・バーグスタイン、2006〜2011年オールドウィッチ劇場、主役が歌わない作り:
  //   https://en.wikipedia.org/wiki/Dirty_Dancing_(musical)
  // 筋(1963年、ケラーマンズ、17歳のベイビー): https://en.wikipedia.org/wiki/Dirty_Dancing
  // ------------------------------------------------------------------
  {
    slug: "dirty-dancing",
    name: "ダーティ・ダンシング",
    engName: "Dirty Dancing",
    theatreSlug: "prince-edward",
    tagline: "1963年夏の避暑地で、医者の娘とダンス講師が出会う",
    summary:
      "1963年の夏、家族と避暑地のリゾートを訪れた17歳のベイビーは、ダンス講師のジョニーと出会います。1987年の映画の脚本家エレノア・バーグスタインが自ら舞台にした作品で、映画のおなじみの曲とラストのリフトの場面が見どころ。プリンス・エドワード劇場で2027年1月19日から4月24日までの期間限定です。",
    blurb: "「誰もベイビーを隅っこに座らせない」。映画の名場面を、客席の目の前で。",
    highlights: ["1987年の映画の舞台化", "おなじみの曲とラストのリフト", "2027年1〜4月の期間限定"],
    original: "1987年の映画『ダーティ・ダンシング』(脚本エレノア・バーグスタイン)",
    website: "https://www.londontheatre.co.uk/show/48269-dirty-dancing",
    recommendLevel: 3,
    runtimeMinutes: 135,
    minAgeGuidance: 14,
    englishForm: "dialogue-heavy",
    englishNote:
      "登場人物が歌って筋を進める普通のミュージカルとは違い、映画の場面と曲をそのまま舞台に移した芝居に近い作品です。主役の二人はほとんど歌わず、曲の多くは場面に重ねて流れます。筋は映画とほぼ同じなので、映画を観ておけば英語が分からなくても追えます。",
    storyHook: `1963年の夏。ニューヨーク州の山あいにある避暑地のリゾート、ケラーマンズ。医師の父に連れられて家族でやって来た17歳のフランシス、通称**ベイビー**は、平和部隊に入って世界を良くしたいと本気で考えている、まっすぐな娘です。

ある夜、彼女は従業員の宿舎で開かれている秘密のパーティーに迷い込みます。そこで踊られていたのは、客の前では決して見せない、体を寄せ合う激しいダンス。その中心にいたのが、リゾートのダンス講師**ジョニー・キャッスル**でした。

客と従業員、医者の娘と労働者の息子。越えてはいけない線の向こう側で、**ベイビーはひと夏で大人になっていきます**。`,
    characters: [
      {
        name: "ベイビー(フランシス・ハウスマン)",
        role: "主人公",
        oneLiner: "正しいことをしたいと信じて疑わない17歳。父の自慢の娘でいることに、少し窮屈さも感じている。",
      },
      {
        name: "ジョニー・キャッスル",
        role: "ダンス講師",
        oneLiner: "労働者の家に育ったリゾートのダンス講師。客からは都合よく扱われ、自分を安く見積もっている。",
      },
      {
        name: "ペニー・ジョンソン",
        role: "ジョニーのパートナー",
        oneLiner: "ジョニーと組んで踊るダンサー。ある秘密を抱えて、行き場をなくしている。",
      },
      {
        name: "ジェイク・ハウスマン",
        role: "ベイビーの父",
        oneLiner: "医師。娘を誰より信頼しているからこそ、裏切られたと感じたときの怒りも大きい。",
      },
      {
        name: "リサ",
        role: "ベイビーの姉",
        oneLiner: "おしゃれと恋に夢中の姉。妹とは何かと反りが合わない。",
      },
    ],
    appeals: [
      {
        kind: "trivia",
        title: "映画の脚本家が、自分で舞台にした",
        body: "舞台版の台本は、映画の脚本を書いたエレノア・バーグスタインが手がけています。ロンドンでは2006年にオールドウィッチ劇場で開幕し、5年近く上演されました。",
      },
      {
        kind: "highlight",
        title: "最後のリフトのために、全部がある",
        body: "練習で一度も決まらなかったリフトが、最後のショーで決まるかどうか。物語はそこへ向かって組み立てられています。おなじみの「タイム・オブ・マイ・ライフ」が流れる場面で、客席が沸く作品です。",
      },
      {
        kind: "highlight",
        title: "冬から春だけの期間限定",
        body: "プリンス・エドワード劇場での上演は、2027年1月19日から4月24日までの期間限定です。同じ劇場では、5月から『ミス・サイゴン』の新演出が始まります。",
      },
    ],
    scenes: `## 物語の前半：秘密のダンス

### ケラーマンズの夏
- ハウスマン一家がリゾートに到着する。ベイビーは従業員の宿舎のパーティーで、ジョニーの踊りを目にする。
- ジョニーのパートナーのペニーが妊娠していて、相手はリゾートのウェイターだと分かる。

### 代わりの踊り手
- ベイビーは父から理由を言わずにお金を借り、ペニーの手術代にあてる。
- 手術の日は、ペニーとジョニーがほかのホテルで踊る予定の日と重なっていた。ベイビーが代わりに踊ることになる。
- ジョニーとの特訓が始まる。リフトだけは、どうしても決まらない。

## 物語の後半：父の怒り

### ショーの夜と、その後
- 本番をなんとか乗り切った夜、ペニーが危険な状態に陥り、ベイビーは父を呼ぶ。
- 父はペニーを助けるが、ジョニーのせいだと思い込み、ベイビーに彼と会うことを禁じる。
- ベイビーとジョニーは、隠れて会い続ける。`,
    storyEnding: `リゾートで盗難騒ぎが起き、ジョニーに疑いがかかります。ベイビーは家族の前で、その夜はジョニーと一緒にいたと打ち明け、彼の潔白を証明します。けれど客の娘と関係を持ったことが知られ、ジョニーはリゾートを解雇されます。

夏の最終日、恒例のショーの夜。去ったはずのジョニーが戻ってきて、隅の席に座らされていたベイビーの前に立ちます。「誰もベイビーを隅っこには座らせない」。

二人は「タイム・オブ・マイ・ライフ」に乗って踊り、練習で一度も決まらなかったリフトを、ついに決めます。父はジョニーの本当の姿を知って彼を認め、客も従業員も、一緒になって踊り出します。`,
  },

  // ------------------------------------------------------------------
  // ビリー・エリオット
  // https://www.londontheatre.co.uk/show/46308-billy-elliot-the-musical
  //   「Dates: From 12 February 2027」、予約は「until Sat 31 Jul 2027」、
  //   「Ages 8+. Children under the age of 4 will not be admitted.」、
  //   「as the original creative team and a new cast come together」
  // https://officiallondontheatre.com/show/billy-elliot-the-musical-111472396/
  //   「Ten years after it last played to audiences in its original home of London ...」、
  //   上演時間「To be confirmed」
  // 作曲エルトン・ジョン、台本・作詞リー・ホール、2005〜2016年ヴィクトリア・パレス劇場、
  // 初演は3人の少年が交代、エルトン・ジョンがカンヌで映画を観て舞台化を持ちかけた:
  //   https://en.wikipedia.org/wiki/Billy_Elliot_the_Musical
  // ------------------------------------------------------------------
  {
    slug: "billy-elliot-the-musical",
    name: "ビリー・エリオット",
    engName: "Billy Elliot the Musical",
    theatreSlug: "adelphi",
    tagline: "ストライキの炭鉱町で、バレエに出会った11歳の少年",
    summary:
      "1984年、炭鉱ストライキのさなかのイングランド北東部。ボクシング教室に通う11歳のビリーは、同じ体育館のバレエ教室に紛れ込み、踊ることに夢中になります。エルトン・ジョンが作曲、リー・ホールが台本と作詞を手がけた英国のミュージカルで、2016年にロンドンで閉幕してから約10年ぶりに、初演の制作陣と新しいキャストで戻ってきます。アデルフィ劇場で2027年2月12日開幕(予約は7月31日まで)。",
    blurb: "父と兄はストの最前線。少年は、こっそり踊っている。",
    highlights: ["エルトン・ジョン作曲", "1984年の炭鉱ストが舞台", "約10年ぶりのロンドン再演"],
    original: "2000年の映画『リトル・ダンサー』(原題 Billy Elliot、脚本リー・ホール)",
    website: "https://officiallondontheatre.com/show/billy-elliot-the-musical-111472396/",
    recommendLevel: 4,
    runtimeMinutes: null,
    minAgeGuidance: 8,
    englishForm: "balanced",
    englishNote:
      "登場人物はイングランド北東部の強い訛りで話し、汚い言葉もたくさん出てきます。聞き取りにくい場面が多いので、映画『リトル・ダンサー』で筋をつかんでおくと楽です。歌とダンスの場面は、言葉が分からなくても伝わります。",
    storyHook: `1984年、イングランド北東部の炭鉱町。炭鉱労働者の組合は、政府の閉山計画に反対してストライキに入っています。ビリーの父と兄も、毎日ピケの最前線に立っています。

母を亡くした11歳の**ビリー**は、父に言われて地元の体育館のボクシング教室に通っています。けれど拳はちっとも上達しません。ある日、ボクシングのあとに同じ体育館で始まった少女たちのバレエ教室に、ビリーは居残ってしまいます。

教えていたのは、口の悪い**ウィルキンソン先生**。先生はすぐに、ビリーの才能に気づきます。町じゅうが団結と「男らしさ」を求めているときに、炭鉱夫の息子がバレエを踊る。**それを家族にどう言えばいいのか、ビリーにはまだ分かりません**。`,
    characters: [
      {
        name: "ビリー・エリオット",
        role: "主人公",
        oneLiner: "母を亡くした11歳。踊っているときだけ、自分が何者かを忘れられる。",
      },
      {
        name: "ジャッキー",
        role: "ビリーの父",
        oneLiner: "ストを続ける炭鉱夫。妻を亡くし、息子たちにどう接すればいいのか分からずにいる。",
      },
      {
        name: "トニー",
        role: "ビリーの兄",
        oneLiner: "組合の闘いの最前線に立つ若い炭鉱夫。弟の「バレエ」が許せない。",
      },
      {
        name: "ウィルキンソン先生",
        role: "バレエの先生",
        oneLiner: "町の体育館で少女たちにバレエを教える、口の悪い先生。ビリーの才能を誰より早く見抜く。",
      },
      {
        name: "マイケル",
        role: "ビリーの親友",
        oneLiner: "自分らしくいることを恐れない少年。ビリーにとって、いちばんの理解者。",
      },
      {
        name: "おばあちゃん",
        role: "ビリーの祖母",
        oneLiner: "物忘れが進んでいるが、若い頃は踊るのが好きだった。",
      },
    ],
    appeals: [
      {
        kind: "trivia",
        title: "エルトン・ジョンが、映画に自分を重ねた",
        body: "エルトン・ジョンは2000年のカンヌ映画祭で映画『リトル・ダンサー』を観て、父と息子の関係に自分の少年時代を重ね、舞台化を持ちかけたといわれます。台本と作詞は、映画の脚本を書いたリー・ホールです。",
      },
      {
        kind: "trivia",
        title: "初演は11年のロングラン",
        body: "2005年にヴィクトリア・パレス劇場で開幕し、2016年まで約11年上演されました。ビリー役は子どもには負担が大きく、初演では3人の少年が交代で演じています。",
      },
      {
        kind: "trivia",
        title: "初演の制作陣が、新しいキャストと戻ってくる",
        body: "2027年の上演は、ロンドンでの閉幕から約10年ぶり。初演の制作陣が新しいキャストと組む、と案内されています。会場はストランドのアデルフィ劇場です。",
      },
      {
        kind: "highlight",
        title: "怒りを、タップで踏み鳴らす",
        body: "第1幕の終わり、行き場のない怒りをビリーがタップダンスにして叩きつける場面は、この作品でいちばん有名な見せ場です。警官隊やピケの列とぶつかり合うように踊ります。",
      },
    ],
    scenes: `## 第1幕：ボクシングとバレエ

### 体育館で
- ストが続く町で、ビリーは父に言われてボクシング教室に通う。
- 同じ体育館のバレエ教室に居残ったビリーに、ウィルキンソン先生が目を留める。
- ビリーは父に隠れてレッスンを続け、先生はロンドンのロイヤル・バレエ・スクールの入学試験を受けるよう勧める。

### 家族の衝突
- 親友マイケルと過ごすうちに、ビリーは自分らしくいることの意味を知る。
- 試験の日、兄トニーがストの衝突で警察に追われ、ビリーは試験に行けなくなる。
- バレエを習っていたことが家族に知られ、父は激怒する。

## 第2幕：クリスマスのあと

### 長い冬
- ストは長引き、家族の暮らしはどんどん苦しくなる。
- クリスマスの夜、体育館でひとり踊るビリーの姿を、父が目にする。`,
    storyEnding: `息子の踊りを見た父は、ビリーをロンドンの試験に行かせると決めます。そのためのお金を作ろうと、ストを破って炭鉱に戻ろうとします。止めに入ったトニーとぶつかり合ううちに、町の炭鉱夫たちが少しずつお金を出し合い、ビリーの旅費が集まります。

ロンドンでの試験。うまくいかなかったと思っていたビリーは、面接の最後に「踊っているとき、どんな気持ちになるか」と聞かれ、体の中を電気が走るようだと答えます。

合格の知らせが届いたころ、ストは組合の敗北で終わります。炭鉱夫たちが地下へ戻っていくなか、ビリーはひとり、ロンドンへ旅立ちます。`,
  },

  // ------------------------------------------------------------------
  // きみに読む物語
  // https://officiallondontheatre.com/show/the-notebook-a-new-musical-111478138/
  //   「opens on 10th March 2027」「Closing 11/12/2027」(予約の終わり)、
  //   「2 hours and 20 minutes, including interval」、推奨年齢「To be confirmed」、
  //   「Directed by Michael Greif and Schele Williams」、作詞作曲イングリッド・マイケルソン、
  //   台本ベカ・ブランステッター
  // https://www.londontheatre.co.uk/show/48434-the-notebook
  //   「Venue: Judi Dench Theatre, 210 Shaftesbury Avenue」「Ages 6+」(OLT と食い違うので年齢は null)
  // ブロードウェイ版(2024年)の3組の俳優の構成: https://en.wikipedia.org/wiki/The_Notebook_(musical)
  // ------------------------------------------------------------------
  {
    slug: "the-notebook",
    name: "きみに読む物語",
    engName: "The Notebook",
    theatreSlug: "shaftesbury",
    tagline: "ひとりの男性が読み聞かせる、ひと夏から始まった一生の恋",
    summary:
      "介護施設で暮らす女性に、ひとりの男性が古いノートの物語を読み聞かせます。それは、若い二人が出会ったひと夏から始まる恋の話——。ニコラス・スパークスの小説と映画で知られる物語を、シンガーソングライターのイングリッド・マイケルソンが音楽にした、2024年のブロードウェイ発の作品です。シャフツベリー劇場(2027年2月からジュディ・デンチ劇場に改名)で2027年3月10日開幕。",
    blurb: "若い二人、大人になった二人、年老いた二人。同じ恋を、3組の俳優が演じる。",
    highlights: ["ブロードウェイからの移籍", "3世代の俳優が同じ二人を演じる", "音楽はイングリッド・マイケルソン"],
    original: "ニコラス・スパークスの小説『きみに読む物語』(1996年)と、2004年の映画",
    website: "https://officiallondontheatre.com/show/the-notebook-a-new-musical-111478138/",
    recommendLevel: 3,
    runtimeMinutes: 140,
    minAgeGuidance: null,
    englishForm: "balanced",
    englishNote:
      "台詞と歌が半々で、言葉は平易な現代の英語です。3つの時代を行き来するので、同じ人物を3組の俳優が演じていることを先に知っておくと混乱しません。",
    storyHook: `介護施設で暮らす、記憶を失いつつある年老いた女性。そのもとに毎日ひとりの男性が訪ねてきて、古いノートを開き、物語を読み聞かせます。

それは、ある夏に出会った若い二人の物語でした。裕福な家の娘**アリー**と、地元で働く青年**ノア**。家族に引き裂かれ、離ればなれになり、それでも互いを忘れられなかった二人の話です。

舞台では、若い頃の二人、大人になった二人、年老いた二人を、3組の俳優が演じます。**ノートの中の恋と、いま目の前で読み聞かせている二人がどうつながっているのか**。それが少しずつ見えてきます。`,
    characters: [
      {
        name: "アリー",
        role: "主人公",
        oneLiner: "裕福な家に育った娘。親の期待と、自分が本当に望むものとのあいだで揺れる。3組の俳優が演じる。",
      },
      {
        name: "ノア",
        role: "主人公",
        oneLiner: "地元で働く青年。一度決めたことを、何年かかってもやり遂げようとする。3組の俳優が演じる。",
      },
      {
        name: "アリーの母",
        role: "アリーの母",
        oneLiner: "娘の将来を思うあまり、二人の仲を認めようとしない。",
      },
    ],
    appeals: [
      {
        kind: "trivia",
        title: "同じ二人を、3組の俳優が演じる",
        body: "若い頃、大人になってから、年老いてからのアリーとノアを、それぞれ別の俳優が演じます。3つの時代の二人が同じ舞台に並ぶ場面もあり、映画とはいちばん違うところです。ブロードウェイ版から引き継いだ作りです。",
      },
      {
        kind: "trivia",
        title: "音楽は、初めてミュージカルを書いたシンガーソングライター",
        body: "作詞作曲は、米国のシンガーソングライター、イングリッド・マイケルソン。台本は、テレビドラマ『THIS IS US』の脚本家ベカ・ブランステッターです。2024年にブロードウェイで開幕しました。",
      },
      {
        kind: "trivia",
        title: "演出はブロードウェイと同じ二人",
        body: "演出はマイケル・グライフとシェリー・ウィリアムズで、ブロードウェイ版と同じ顔ぶれです。グライフは、ミュージカル『RENT』の初演を演出した人です。",
      },
    ],
    scenes: `## 物語の前半：ひと夏

### 介護施設で
- 年老いた男性が、記憶の薄れた女性にノートを読み聞かせはじめる。

### 出会い
- 10代の夏、アリーと地元の青年ノアが出会い、恋に落ちる。
- 家柄の違いを理由に、アリーの両親は二人の仲を認めない。
- 夏の終わり、アリーは町を去り、二人は離ればなれになる。

## 物語の後半：それからの年月

### 別々の道
- 年月がたち、ノアは二人で夢見た古い家を、自分の手で直し上げる。
- アリーは別の人との結婚を控えている。
- ノアのことを忘れられないアリーは、彼に会いに行く。`,
    storyEnding: `再会した二人は、離れていた年月のあいだも、互いを忘れたことがなかったと知ります。迷った末に、アリーはノアと生きることを選びます。

そして物語は、介護施設に戻ります。ノートに書かれていたのは、読み聞かせている男性と、聞いている女性、二人自身の物語でした。男性はノアで、女性はアリー。記憶を失っていくアリーのために、ノアは毎日この物語を読み続けているのです。

読み終えたとき、ほんのひととき、アリーの記憶が戻ります。二人はもう一度、互いを見つけます。`,
  },

  // ------------------------------------------------------------------
  // キューティ・ブロンド
  // https://officiallondontheatre.com/show/legally-blonde-the-musical-111477225/
  //   「from 22 Mar 2027」「Closing 22/05/2027」「for just 9 weeks」、
  //   「a huge new production on London's biggest stage」、演出 Nikolai Foster、
  //   エル役 Amber Davies、作詞作曲 Nell Benjamin & Laurence O'Keefe、台本 Heather Hach、「8+」
  //   上演時間は OLT が2時間30分、LT が2時間20分で食い違うので null。
  // https://www.londontheatre.co.uk/show/48098-legally-blonde 「Ages 8+」
  // 2010年サヴォイ劇場、2011年オリヴィエ賞の新作ミュージカル賞:
  //   https://en.wikipedia.org/wiki/Legally_Blonde_(musical)
  // ------------------------------------------------------------------
  {
    slug: "legally-blonde",
    name: "キューティ・ブロンド",
    engName: "Legally Blonde The Musical",
    theatreSlug: "london-coliseum",
    tagline: "恋人に振られたピンク好きの女子大生が、ハーバードの法科大学院へ",
    summary:
      "恋人のワーナーに「将来のために、もっと真面目な相手と結婚したい」と振られたエル・ウッズは、彼を追ってハーバード大学の法科大学院に入ります。2001年の映画をもとにした、明るくテンポのいいミュージカル。ロンドン・コロシアムで2027年3月22日から5月22日までの9週間限定で、エル役はアンバー・デイヴィーズ、演出はニコライ・フォスターです。",
    blurb: "ピンクの服とチワワを連れて、法廷へ。",
    highlights: ["2001年の映画のミュージカル化", "9週間だけの期間限定", "ロンドン最大の劇場で上演"],
    original: "アマンダ・ブラウンの小説と、2001年の映画『キューティ・ブロンド』",
    website: "https://officiallondontheatre.com/show/legally-blonde-the-musical-111477225/",
    recommendLevel: 3,
    runtimeMinutes: null,
    minAgeGuidance: 8,
    englishForm: "balanced",
    englishNote:
      "台詞も歌も早口で、アメリカの大学と法律の言葉がたくさん出てきます。筋は映画とほぼ同じなので、映画を観ておくと笑いどころを逃しません。",
    storyHook: `カリフォルニアの大学で女子寮の会長を務める**エル・ウッズ**は、ピンクの服と愛犬のチワワ、ブルーザーをこよなく愛する人気者。恋人のワーナーからついにプロポーズされると思っていた夜、彼女は別れを告げられます。理由は、ハーバードの法科大学院に進む自分には、もっと「真面目な」相手がふさわしいから。

エルは決めます。**彼を取り戻すために、自分もハーバードに入る**。

猛勉強の末に合格したエルを待っていたのは、彼女を見た目だけで判断する同級生と教授たち、そしてワーナーの新しい恋人でした。`,
    characters: [
      {
        name: "エル・ウッズ",
        role: "主人公",
        oneLiner: "ピンクとおしゃれを愛する女子大生。周りに見くびられても、自分らしさを手放さない。",
      },
      {
        name: "ワーナー",
        role: "エルの元恋人",
        oneLiner: "名門の家の息子。政治家への道のために、恋人を「条件」で選ぼうとする。",
      },
      {
        name: "エメット",
        role: "若い法律家",
        oneLiner: "苦労して這い上がってきた若い法律家。エルの本気に最初に気づく。",
      },
      {
        name: "ヴィヴィアン",
        role: "ワーナーの新しい恋人",
        oneLiner: "優秀で冷ややかな同級生。エルを見下しているが、やがて見方を変える。",
      },
      {
        name: "ポーレット",
        role: "美容師",
        oneLiner: "町の美容院の店主。恋には不器用だが、エルのいちばんの味方になる。",
      },
      {
        name: "キャラハン教授",
        role: "法学の教授",
        oneLiner: "学生を実習生として使う、野心家の教授。",
      },
    ],
    appeals: [
      {
        kind: "trivia",
        title: "ロンドン初演はオリヴィエ賞を取った",
        body: "2007年にブロードウェイで開幕し、2010年にロンドンのサヴォイ劇場で上演されました。ロンドン版は2011年のオリヴィエ賞で、最優秀新作ミュージカル賞を受けています。",
      },
      {
        kind: "trivia",
        title: "曲を書いたのは夫婦のコンビ",
        body: "作詞作曲はローレンス・オキーフとネル・ベンジャミンの夫婦、台本はヘザー・ハックです。1曲目の「オーマイゴッド・ユー・ガイズ」から、女子寮の仲間たちが早口でまくしたてます。",
      },
      {
        kind: "highlight",
        title: "ロンドン最大の劇場で、9週間だけ",
        body: "会場のロンドン・コロシアムは2,359席で、ロンドンでいちばん大きな劇場です。上演は2027年3月22日から5月22日までの9週間に限られています。",
      },
    ],
    scenes: `## 第1幕：ハーバードへ

### 別れと合格
- ワーナーに振られたエルは、入学試験の勉強を始め、ハーバードの法科大学院に合格する。
- 入学したエルは浮いた存在になり、ワーナーの新しい恋人ヴィヴィアンにも冷たくされる。
- 若い法律家のエメットが、エルに本気で勉強するやり方を教える。
- 町の美容院で、エルは美容師のポーレットと友だちになる。

### 実習生に
- エルはキャラハン教授の事務所の実習生に選ばれる。担当は、夫を殺した罪に問われたフィットネスの女王ブルックの裁判。

## 第2幕：法廷

### 守る約束
- ブルックにはアリバイがあるが、ある理由から明かそうとしない。エルはブルックとの約束を守る。
- キャラハン教授に言い寄られたエルは、法律の道をあきらめて故郷に帰ろうとする。`,
    storyEnding: `エルを引き止めたのは、ポーレットと、かつての敵だったヴィヴィアンでした。ブルックはキャラハンを解任し、エルを自分の弁護人に指名します。

法廷でエルは、ブルックの義理の娘チャトニーの証言の矛盾に気づきます。事件の朝にパーマをかけたばかりだったのに、シャワーを浴びていたと言うのです。パーマをかけた日に髪を濡らしてはいけない——美容の常識を突きつけられ、チャトニーは自分が撃ったと認めます。ブルックは無罪になります。

卒業の日、エルは卒業生を代表してスピーチをし、ワーナーではなく、エメットに結婚を申し込みます。`,
  },

  // ------------------------------------------------------------------
  // ミス・サイゴン
  // https://officiallondontheatre.com/show/miss-saigon-111474529/
  //   「opens on 13th May 2027」、「the spectacular new production」、
  //   「Cameron Mackintosh, in association with Michael Harrison」、
  //   「2 hours and 40 minutes, including interval」、14+、予約は 2028/1/8 まで
  // https://www.londontheatre.co.uk/show/46264-miss-saigon (プリンス・エドワード劇場、2hr 40min)
  // 1989〜1999年ドルリー・レーン、2014年の再演はプリンス・エドワード劇場、
  // 作者ブーブリルとシェーンベルク、『蝶々夫人』が下敷き:
  //   https://en.wikipedia.org/wiki/Miss_Saigon
  // ------------------------------------------------------------------
  {
    slug: "miss-saigon",
    name: "ミス・サイゴン",
    engName: "Miss Saigon",
    theatreSlug: "prince-edward",
    tagline: "陥落前夜のサイゴンで出会った、17歳の少女と米兵",
    summary:
      "1975年、陥落を目前にしたサイゴン。戦争で家族を失った17歳のキムは、キャバレーで米兵のクリスと出会い、恋に落ちます。『レ・ミゼラブル』のアラン・ブーブリルとクロード＝ミシェル・シェーンベルクが、プッチーニの『蝶々夫人』を下敷きに書いた作品。キャメロン・マッキントッシュの新演出で、プリンス・エドワード劇場で2027年5月13日に開幕します。",
    blurb: "ヘリコプターの轟音の下で、二人は引き裂かれる。",
    highlights: ["『レ・ミゼラブル』と同じ作者", "新演出での再演", "全編が歌で進む"],
    original: "プッチーニのオペラ『蝶々夫人』(1904年)を下敷きにしたオリジナル作品",
    website: "https://officiallondontheatre.com/show/miss-saigon-111474529/",
    recommendLevel: 3,
    runtimeMinutes: 160,
    minAgeGuidance: 14,
    englishForm: "sung-through",
    englishNote:
      "台詞がほとんどなく、全編が歌で進みます。歌詞は聞き取りにくい箇所もありますが、筋は分かりやすいので、あらすじを頭に入れておけば追えます。",
    storyHook: `1975年4月、ベトナム戦争の終わりが迫るサイゴン。米兵たちが夜ごと集まるキャバレー「ドリームランド」では、店を仕切る**エンジニア**が、その夜の「ミス・サイゴン」を選ぶ催しを開いています。

その夜はじめて店に出たのが、戦争で家族を亡くし、村から逃げてきた17歳の**キム**でした。米兵の**クリス**は、ほかの娘たちとは違う彼女に惹かれ、二人は一夜を共にします。

戦争に疲れた男と、すべてを失った少女。**二人の恋は、街が陥落するまでのわずかな日々のうちに始まります**。`,
    characters: [
      { name: "キム", role: "主人公", oneLiner: "戦争で家族を亡くした17歳。一度信じたものを、最後まで信じ抜こうとする。" },
      { name: "クリス", role: "米兵", oneLiner: "戦争に疲れきった米海兵隊員。キムに救いを見いだすが、その約束を守れない。" },
      {
        name: "エンジニア",
        role: "キャバレーの経営者",
        oneLiner: "フランス人とベトナム人のあいだに生まれた男。どんな手を使ってもアメリカへ渡る夢を捨てない。",
      },
      { name: "ジョン", role: "クリスの戦友", oneLiner: "クリスを支える戦友。戦後は、置き去りにされた子どもたちを助ける活動に関わる。" },
      { name: "トゥイ", role: "キムのいとこ", oneLiner: "親が決めたキムの許婚。戦後は新政府の幹部になる。" },
      { name: "エレン", role: "クリスの妻", oneLiner: "アメリカでクリスと結婚した女性。夫が抱える過去を知らされる。" },
    ],
    appeals: [
      {
        kind: "trivia",
        title: "初演はドルリー・レーンで10年",
        body: "1989年にシアター・ロイヤル・ドルリー・レーンで開幕し、1999年まで約10年上演されました。舞台にヘリコプターが現れる場面で知られています。",
      },
      {
        kind: "trivia",
        title: "前回の再演も、同じ劇場だった",
        body: "2014年の再演も、今回と同じプリンス・エドワード劇場で行われました。2027年の上演は、キャメロン・マッキントッシュによる新しい演出です。",
      },
      {
        kind: "trivia",
        title: "『蝶々夫人』を、ベトナム戦争に移した",
        body: "作者は『レ・ミゼラブル』のアラン・ブーブリルとクロード＝ミシェル・シェーンベルク。異国の地で米国の男性を待ち続ける女性というプッチーニの『蝶々夫人』の骨組みを、1975年のサイゴンに置き換えています。",
      },
    ],
    scenes: `## 第1幕：サイゴン

### 1975年4月
- キャバレー「ドリームランド」で、キムとクリスが出会う。
- 二人は結婚の誓いを立てる。そこへ許婚のトゥイが現れ、二人を呪って去っていく。
- サイゴン陥落の日、大使館の門の外に取り残されたキムを置いて、クリスを乗せたヘリコプターが飛び立つ。

### 3年後
- 名前を変えた街で、キムはクリスとの子タムをひとりで育てている。
- 新政府の幹部になったトゥイがキムを迎えにくる。タムに手をかけようとしたトゥイを、キムは撃ってしまう。
- キムはエンジニアとともに、タムを連れて国を逃れる。

## 第2幕：アメリカとバンコク

### それぞれの場所で
- アメリカでエレンと結婚しているクリスは、キムのことを忘れられず、悪夢にうなされている。
- 戦友のジョンから、キムとクリスの子が生きていると知らされる。
- バンコクで暮らすキムとエンジニアは、クリスが迎えにくる日を待っている。`,
    storyEnding: `クリスは、エレンとジョンとともにバンコクへやって来ます。先にキムと会ったのはエレンでした。クリスに妻がいると知ったキムは、それでもタムだけはアメリカへ連れて行ってほしいと頼みます。

エレンとクリスは、子どもにはお金を送ると申し出ます。自分がいる限り、タムはアメリカへは行けない——そう悟ったキムは、クリスが駆けつけたとき、自ら銃で命を絶ちます。キムはクリスの腕の中で息を引き取ります。`,
  },

  // ------------------------------------------------------------------
  // チャーリーとチョコレート工場
  // https://officiallondontheatre.com/show/charlie-and-the-chocolate-factory-111476525/
  //   「a brand-new scrumptious production」、
  //   「a strictly limited season at the London Coliseum from 4 June to 18 September 2027」、
  //   ウォンカ役 Michael Ball、演出 Nikolai Foster、台本 David Greig、
  //   作曲 Marc Shaiman、作詞 Scott Wittman & Marc Shaiman、上演時間・年齢「To be confirmed」
  //   (LT は2時間30分・7歳以上だが OLT と食い違うので null)
  // 2013〜2017年ドルリー・レーン(演出サム・メンデス):
  //   https://en.wikipedia.org/wiki/Charlie_and_the_Chocolate_Factory_(musical)
  // マイケル・ボールの経歴: https://en.wikipedia.org/wiki/Michael_Ball_(singer)
  // ------------------------------------------------------------------
  {
    slug: "charlie-and-the-chocolate-factory",
    name: "チャーリーとチョコレート工場",
    engName: "Charlie and the Chocolate Factory",
    theatreSlug: "london-coliseum",
    tagline: "金色のチケットを引き当てた少年と、謎の工場主ウォンカ",
    summary:
      "貧しい家で暮らす少年チャーリーは、謎のチョコレート工場に招かれる5枚の金色のチケットのうち1枚を引き当てます。ロアルド・ダールの児童文学をもとにしたミュージカルの新演出で、工場主ウィリー・ウォンカをマイケル・ボールが演じます。ロンドン・コロシアムで2027年6月4日から9月18日までの期間限定。",
    blurb: "工場の扉の向こうでは、行儀の悪い子どもから順にいなくなる。",
    highlights: ["ロアルド・ダール原作", "ウォンカ役はマイケル・ボール", "夏休みの期間限定"],
    original: "ロアルド・ダールの児童文学『チョコレート工場の秘密』(1964年)",
    website: "https://officiallondontheatre.com/show/charlie-and-the-chocolate-factory-111476525/",
    recommendLevel: 3,
    runtimeMinutes: null,
    minAgeGuidance: null,
    englishForm: "balanced",
    englishNote:
      "子どもにも分かる平易な英語です。原作や映画で筋を知っていれば、英語が分からなくても十分に楽しめます。",
    storyHook: `町のはずれの小さな家で、両親と4人の祖父母と暮らす**チャーリー・バケット**。家は貧しく、チョコレートが食べられるのは誕生日の年に一度だけです。

ある日、世界一のチョコレート工場の主、**ウィリー・ウォンカ**が発表します。チョコレートの包み紙に隠した5枚の金色のチケットを見つけた子どもを、長いあいだ誰も入れなかった工場に招待する、と。

世界じゅうの子どもたちがチケットを探し回るなか、チャーリーにも、たった一度だけ運がめぐってきます。`,
    characters: [
      { name: "チャーリー・バケット", role: "主人公", oneLiner: "貧しくても家族思いの少年。欲張ることを知らない。" },
      { name: "ジョーおじいちゃん", role: "チャーリーの祖父", oneLiner: "寝たきりの祖父。かつてウォンカの工場で働いていたと孫に話して聞かせる。" },
      { name: "ウィリー・ウォンカ", role: "工場の主", oneLiner: "長いあいだ姿を見せなかった天才的な菓子職人。気まぐれで、何を考えているか分からない。" },
      {
        name: "4人の当選者",
        role: "ほかの子どもたち",
        oneLiner: "食いしん坊のオーガスタス、わがままなベルーカ、ガムを噛み続けるバイオレット、画面から離れないマイク。",
      },
    ],
    appeals: [
      {
        kind: "trivia",
        title: "曲は『ヘアスプレー』のコンビ",
        body: "作曲はマーク・シャイマン、作詞はスコット・ウィットマンとシャイマン。ミュージカル『ヘアスプレー』のコンビです。台本は、スコットランドの劇作家デイヴィッド・グレッグが書いています。",
      },
      {
        kind: "trivia",
        title: "初演は2013年のドルリー・レーン",
        body: "このミュージカルは2013年に、サム・メンデスの演出でシアター・ロイヤル・ドルリー・レーンで初演され、2017年1月まで上演されました。2027年の上演は、ニコライ・フォスター演出の新しい舞台です。",
      },
      {
        kind: "highlight",
        title: "ウォンカ役はマイケル・ボール",
        body: "マイケル・ボールは『レ・ミゼラブル』のロンドン初演でマリウスを演じ、『ヘアスプレー』と『スウィーニー・トッド』でオリヴィエ賞を受けた俳優です。ロンドン最大の劇場、ロンドン・コロシアムで、夏の期間だけ上演されます。",
      },
    ],
    scenes: `## 第1幕：金色のチケット

### チケットの行方
- 世界じゅうで4枚のチケットが見つかる。当たったのは、食いしん坊のオーガスタス、わがままなベルーカ、ガムを噛み続けるバイオレット、画面から離れないマイク。
- チャーリーは、道で拾ったお金で買ったチョコレートから、最後の1枚を見つける。
- 寝たきりだったジョーおじいちゃんが、チャーリーに付き添うために起き上がる。

## 第2幕：工場の中

### 一人ずつ、いなくなる
- ウォンカに迎えられ、5人の子どもと付き添いの大人が工場に入る。
- チョコレートの川、発明の部屋、くるみを選り分けるリス、テレビの部屋——。決まりを破った子どもから順に、一人ずつ姿を消していく。`,
    storyEnding: `最後に残ったのは、チャーリーひとりでした。

ウォンカはチャーリーとジョーおじいちゃんを空飛ぶガラスのエレベーターに乗せ、工場の上空へと昇っていきます。工場の見学は、跡を継がせる子どもを探すための試験でした。ウォンカは、欲に負けなかったチャーリーに工場を譲ると告げ、チャーリーは家族とともに工場で暮らすことになります。`,
  },
];

// ====================================================================
// 実行
// ====================================================================

const renderMd = (md: string): string =>
  renderToStaticMarkup(React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, md));

function brokenBold(fields: Record<string, string>): string[] {
  return Object.entries(fields)
    .filter(([, v]) => v.includes("**") && renderMd(v).includes("**"))
    .map(([k]) => k);
}

function strayMarkdown(fields: Record<string, string>): string[] {
  return Object.entries(fields)
    .filter(([, v]) => v.includes("**"))
    .map(([k]) => k);
}

function check(): boolean {
  let ok = true;
  for (const t of THEATRES) {
    const bad = brokenBold({ intro: t.intro, seatingNotes: t.seatingNotes ?? "", visitNotes: t.visitNotes });
    if (bad.length) {
      ok = false;
      console.error(`✗ theatre ${t.slug}: 太字が描画されない → ${bad.join(", ")}`);
    }
  }
  for (const m of MUSICALS) {
    const bad = brokenBold({ storyHook: m.storyHook, scenes: m.scenes, storyEnding: m.storyEnding });
    const stray = strayMarkdown({
      tagline: m.tagline,
      summary: m.summary,
      blurb: m.blurb,
      englishNote: m.englishNote,
      ...Object.fromEntries(m.highlights.map((h, i) => [`highlights[${i}]`, h])),
      ...Object.fromEntries(m.appeals.map((a, i) => [`appeals[${i}]`, a.title + a.body])),
      ...Object.fromEntries(m.characters.map((c, i) => [`characters[${i}]`, c.oneLiner])),
    });
    if (bad.length || stray.length) {
      ok = false;
      if (bad.length) console.error(`✗ ${m.slug}: 太字が描画されない → ${bad.join(", ")}`);
      if (stray.length) console.error(`✗ ${m.slug}: プレーンテキスト欄に ** → ${stray.join(", ")}`);
    }
  }
  return ok;
}

async function main() {
  const apply = process.argv.includes("--apply");
  const only = process.argv.find((a) => a.startsWith("--slug="))?.split("=")[1];

  if (!check()) {
    console.error("\n本文に問題があります。直してから流してください。");
    process.exit(1);
  }
  console.log("✓ 太字の描画チェック OK\n");

  const musicals = MUSICALS.filter((m) => !only || m.slug === only);
  const neededTheatres = new Set(musicals.map((m) => m.theatreSlug));
  const theatres = THEATRES.filter((t) => neededTheatres.has(t.slug));

  for (const t of theatres) {
    const exists = await prisma.theatre.findUnique({ where: { slug: t.slug }, select: { id: true } });
    console.log(`${exists ? "更新" : "新規"} 劇場 ${t.name}(${t.nameJa}) intro ${t.intro.length}字 / 当日 ${t.visitNotes.length}字`);
    if (!apply) continue;
    const { slug, ...data } = t;
    await prisma.theatre.upsert({
      where: { slug },
      create: { slug, ...data, lastVerifiedAt: VERIFIED_AT },
      update: { ...data, lastVerifiedAt: VERIFIED_AT },
    });
  }

  for (const m of musicals) {
    const theatre = await prisma.theatre.findUnique({ where: { slug: m.theatreSlug } });
    if (!theatre && apply) {
      console.error(`✗ ${m.slug}: 劇場 ${m.theatreSlug} がありません`);
      continue;
    }
    const exists = await prisma.musical.findUnique({ where: { slug: m.slug }, select: { id: true } });
    console.log(
      `${exists ? "更新" : "新規"} ${m.name} @ ${theatre?.name ?? `(新規劇場 ${m.theatreSlug})`} / ` +
        `hook ${m.storyHook.length}字 / 人物 ${m.characters.length} / appeals ${m.appeals.length} / ` +
        `scenes ${m.scenes.length}字 / ending ${m.storyEnding.length}字`,
    );
    if (!apply || !theatre) continue;

    const data = {
      name: m.name,
      engName: m.engName,
      tagline: m.tagline,
      description: m.scenes,
      summary: m.summary,
      blurb: m.blurb,
      storyHook: m.storyHook,
      characters: m.characters,
      storyEnding: m.storyEnding,
      appeals: m.appeals,
      highlights: m.highlights,
      theatreId: theatre.id,
      theatreName: theatre.name,
      address: theatre.address,
      lat: theatre.lat,
      lng: theatre.lng,
      image: cardPath(m.slug),
      website: m.website,
      isOnShow: true,
      recommendLevel: m.recommendLevel,
      mustSee: false,
      original: m.original,
      runtimeMinutes: m.runtimeMinutes,
      intervalMinutes: null,
      minAgeGuidance: m.minAgeGuidance,
      englishForm: m.englishForm,
      englishNote: m.englishNote,
      factsVerifiedAt: VERIFIED_AT,
      lastVerifiedAt: VERIFIED_AT,
    };
    await prisma.musical.upsert({
      where: { slug: m.slug },
      create: { slug: m.slug, ...data },
      update: data,
    });
  }

  if (!apply) console.log("\n(ドライラン。投入するには --apply)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
