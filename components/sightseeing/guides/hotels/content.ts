import { TRAVEL_GUIDE_AS_OF } from "../guides";
import type { TravelGuideMetaSource } from "../guides";
import type {
  GuideCalloutData,
  GuideFaqItem,
  GuideRelatedLink,
  GuideSourceLink,
} from "@/components/guides/types";

/**
 * 宿泊エリア選び。
 *
 * この記事は「読む」ページではなく「選ぶ」ページ。読者の仕事は
 * 13エリアから1つ決めることで、通読ではない。
 *
 * 以前は TravelGuideLayout に15セクションを流していた。うち8つが
 * エリアごとの散文プロフィールで、比較対象を1つずつ順番に読ませる形に
 * なっていた。人は順番に読んだものを比較できない。早見表もあったが、
 * 5列の GFM テーブルに MarkdownBody の min-w-[32rem] が掛かるため、
 * スマホでは横スクロールしながら列を見比べることになっていた。
 *
 * さらに、読者の入口は本当は「目的」(初めて/子連れ/観劇/ヒースロー優先)
 * である。記事はそれを知っていて、各エリアの subtitle が
 * 「子連れ旅行のベストアンサー」のようにまさに目的を名乗っていたのに、
 * 8本すべて読まないとその対応が見えなかった。
 *
 * 設計:
 * 1. エリアは1つの配列に統一する(早見表・詳細8本・その他5件は同じもの)。
 * 2. 目的(needs)から絞り込めるようにする。
 * 3. 詳細は開閉にして、検討中の1〜2エリアだけ読ませる。
 *
 * 金額は書かない。宿泊費は季節・曜日・イベントで倍以上動くため、
 * 「レンジ」と「エリア間の相対的な高い/安い」に留めること。
 */

/* ------------------------------------------------------------------ */
/* メタ情報                                                            */
/* ------------------------------------------------------------------ */

export const hotelsMeta: TravelGuideMetaSource & {
  engTitle: string;
  summary: string;
  dataAsOf: string;
} = {
  slug: "hotels",
  title: "ロンドンのホテルはどこに泊まる？13エリア比較｜空港・観光地までの所要時間つき",
  engTitle: "Where to Stay in London",
  summary:
    "ロンドンのホテル選びは「どのホテルか」より「どのエリアか」で決まります。ウェストミンスター、コヴェント・ガーデン、サウス・ケンジントンなど主要10エリアの特徴と向き不向き、宿のタイプ別の予算感、そして日本人が現地で驚くポイントまでまとめました。",
  description:
    "ロンドンの宿泊エリアを目的別に比較。ウェストミンスター、コヴェント・ガーデン、サウス・ケンジントン、ブルームズベリーなど主要エリアの特徴と注意点、ホテルのタイプ別予算感、部屋の狭さやツインの希少性など日本人が知っておくべき違いを解説します。",
  keywords: [
    "ロンドン ホテル エリア",
    "ロンドン 宿泊",
    "ロンドン どこに泊まる",
    "ロンドン ホテル 選び方",
    "ロンドン 治安 エリア",
    "ロンドン 格安ホテル",
    "ロンドン 家族 ホテル",
  ],
  dataAsOf: TRAVEL_GUIDE_AS_OF,
  // 2026-11-05 に、絞り込みを3つの問いに分け、地図とエリアの写真を足した。
  // 共通の TRAVEL_GUIDE_UPDATED_AT は動かさない(他の旅行ガイドの更新日が嘘になる)。
  updatedAt: "2026-11-05",
};

export const hotelsLead = `ロンドンのホテル選びで失敗する原因は、ほぼ例外なく「安さだけを見てエリアを軽視した」ことです。

ロンドンは東京23区より広く、中心部から外れると移動に片道1時間かかることも珍しくありません。1泊£30安い宿を選んだ結果、毎日往復2時間を失い、交通費も増える——これが典型的な失敗パターンです。`;

/* ------------------------------------------------------------------ */
/* 目的                                                                */
/* ------------------------------------------------------------------ */

export type NeedId =
  | "first"
  | "kids"
  | "theatre"
  | "heathrow"
  | "gatwick"
  | "budget"
  | "weekend"
  | "quiet"
  | "daytrip";

/**
 * 読者の入口。エリア名ではなく目的で入らせる。
 * 「ロンドン どこに泊まる」で来る人は、エリア名を知らないから検索している。
 */
export const needs: { id: NeedId; label: string }[] = [
  { id: "first", label: "初めてのロンドン" },
  { id: "kids", label: "子連れ" },
  { id: "theatre", label: "ミュージカル・観劇" },
  { id: "budget", label: "予算を抑えたい" },
  { id: "heathrow", label: "ヒースロー優先" },
  { id: "gatwick", label: "ガトウィック優先" },
  { id: "weekend", label: "週末だけ" },
  { id: "quiet", label: "静かに過ごしたい" },
  { id: "daytrip", label: "郊外・欧州へ出る" },
];

/* ------------------------------------------------------------------ */
/* エリア                                                              */
/* ------------------------------------------------------------------ */

export type PriceBand = "中" | "中〜高" | "高";

export type Area = {
  id: string;
  name: string;
  /** 一言で言うと何のエリアか。旧 subtitle。 */
  tagline: string;
  stations: string;
  price: PriceBand;
  /** 相対的に安くなる条件がある場合だけ。 */
  priceNote?: string;
  needs: NeedId[];
  goodFor: string;
  caution: string;
  /** 主要エリアだけ持つ詳細。markdown。 */
  body?: string;
  tips?: string[];
  callout?: GuideCalloutData;
  /** major=詳細あり / other=候補として名前だけ挙げる */
  tier: "major" | "other";
  /**
   * エリアの様子が分かる写真(Wikimedia Commons)。主要8エリアだけ。
   * 宿そのものではなく街の写真。撮影年を caption に添える。
   */
  photo?: { url: string; credit: string; link: string; caption: string };
};

const COMMONS = "https://upload.wikimedia.org/wikipedia/commons/thumb";
const FILE = "https://commons.wikimedia.org/wiki/File:";

/**
 * 早見表・詳細8本・「その他の選択肢」5件は、もともと同じものを
 * 3箇所に分けて書いていた(マリルボンとショーディッチは2箇所に重複)。
 * 1つの配列に統一する。並びは元記事の詳細セクション順。
 */
export const areas: Area[] = [
  {
    id: "westminster",
    photo: {
      url: `${COMMONS}/9/97/Palace_of_Westminster%2C_London_-_Feb_2007.jpg/1280px-Palace_of_Westminster%2C_London_-_Feb_2007.jpg`,
      credit: "Diliff / CC BY-SA 2.5, via Wikimedia Commons",
      link: `${FILE}Palace_of_Westminster,_London_-_Feb_2007.jpg`,
      caption: "国会議事堂とテムズ川(2007年撮影)",
    },
    name: "ウェストミンスター／ヴィクトリア",
    tagline: "初めてのロンドンなら、まずここ",
    stations: "Victoria, Westminster",
    price: "中〜高",
    needs: ["first", "gatwick"],
    goodFor: "初めてのロンドン、観光重視",
    caution: "夜は静かで飲食店が早く閉まる",
    tier: "major",
    body: `ビッグ・ベン、国会議事堂、ウェストミンスター寺院、バッキンガム宮殿——**「ロンドンらしい景色」の大半が徒歩圏**にあります。初めての訪問で外したくないなら、最も無難な選択です。

ヴィクトリア駅は**ガトウィック・エクスプレスの始発駅**であり、長距離バス（ヴィクトリア・コーチステーション）のハブでもあります。ガトウィック着の便を使う人、郊外へ日帰りする人には特に便利です。

一方で、このエリアは官庁街の性格が強く、**夜は驚くほど静か**になります。遅い時間に食事をしたい人は、少し歩いてソーホー方面に出る必要があります。`,
    tips: [
      "ヴィクトリア駅周辺は宿の数が多く、価格競争が起きているため掘り出し物が出やすい",
      "ウェストミンスター駅のすぐそばは宿が少なく高い。ヴィクトリア駅寄り、あるいはピムリコ方面まで範囲を広げると選択肢が増える",
    ],
  },
  {
    id: "covent-garden",
    photo: {
      url: `${COMMONS}/0/07/Covent_Garden_Piazza_%28August_2023%29_13.jpg/1280px-Covent_Garden_Piazza_%28August_2023%29_13.jpg`,
      credit: "DiscoA340 / CC BY-SA 4.0, via Wikimedia Commons",
      link: `${FILE}Covent_Garden_Piazza_(August_2023)_13.jpg`,
      caption: "コヴェント・ガーデンのマーケットの建物(2023年撮影)",
    },
    name: "コヴェント・ガーデン／ソーホー／レスター・スクエア",
    tagline: "劇場街のど真ん中",
    stations: "Covent Garden, Leicester Sq",
    price: "高",
    needs: ["theatre"],
    goodFor: "ミュージカル観劇、夜遊び",
    caution: "うるさい、部屋が狭い、高い",
    tier: "major",
    body: `ウエストエンドの劇場が集まるエリアです。**ミュージカルを観るなら、ここに泊まる価値は非常に高い**。夜10時に公演が終わってから、歩いてホテルに戻れます。

レストラン、パブ、バーの密度もロンドンで随一。チャイナタウンも隣接しており、食事に困ることはまずありません。

デメリットははっきりしています。**高い、うるさい、部屋が狭い**。歴史的建造物を転用した宿が多く、同じ料金でも他エリアより明らかに狭い部屋になりがちです。週末の夜は路上まで人があふれるので、静かに眠りたい人には向きません。`,
    tips: [
      "通り側の部屋は騒音が厳しい。予約時に「quiet room」「courtyard side」をリクエストすると変えてもらえることがある",
      "観劇予定があるなら、劇場から徒歩10分以内かどうかを基準にする",
    ],
    callout: {
      tone: "tip",
      title: "観劇と宿をセットで考える",
      body: "どの演目をいつ観るかが決まっていると宿の場所も決めやすくなります。[ミュージカル情報](/musicals)と[チケットの取り方](/musicals/west-end-tickets)もあわせてどうぞ。",
    },
  },
  {
    id: "south-ken",
    photo: {
      url: `${COMMONS}/e/ec/Exhibition_Road_South_Kensington.jpg/1280px-Exhibition_Road_South_Kensington.jpg`,
      credit: "Romazur / CC BY-SA 3.0, via Wikimedia Commons",
      link: `${FILE}Exhibition_Road_South_Kensington.jpg`,
      caption: "博物館が並ぶエキシビション・ロード(2012年撮影)",
    },
    name: "サウス・ケンジントン／ケンジントン",
    tagline: "子連れ旅行のベストアンサー",
    stations: "South Kensington",
    price: "中〜高",
    needs: ["kids", "quiet"],
    goodFor: "子連れ、博物館好き",
    caution: "夜の賑わいは控えめ",
    tier: "major",
    body: `**V&A（ヴィクトリア&アルバート博物館）、自然史博物館、科学博物館が徒歩圏**という、世界的に見ても異常な密度のミュージアム地区です。しかもこの3館はすべて入場無料。

治安が良く、街並みが上品で、通りも広い。**ベビーカーで歩きやすく、子連れ旅行にはロンドンで最も適したエリア**です。ハイド・パークとケンジントン・ガーデンズも隣接しており、子どもを遊ばせる場所にも困りません。ハロッズも徒歩圏です。

弱点は、夜の賑わいが控えめなことと、ウエストエンドの劇場までは地下鉄で15分ほどかかることです。`,
    callout: {
      tone: "info",
      title: "無料の博物館をどう回るか",
      body: "この3館はどれも1日では回りきれません。優先順位の付け方は[美術館・博物館ガイド](/museums)を参考にしてください。",
    },
  },
  {
    id: "bloomsbury",
    photo: {
      url: `${COMMONS}/8/82/Russell_Square%2C_Bloomsbury_-_geograph.org.uk_-_4934214.jpg/1280px-Russell_Square%2C_Bloomsbury_-_geograph.org.uk_-_4934214.jpg`,
      credit: "Chris Whippet / CC BY-SA 2.0, via Wikimedia Commons",
      link: `${FILE}Russell_Square,_Bloomsbury_-_geograph.org.uk_-_4934214.jpg`,
      caption: "ラッセル・スクエアの通り(2016年撮影)",
    },
    name: "ブルームズベリー／ラッセル・スクエア",
    tagline: "コストパフォーマンス最強",
    stations: "Russell Sq, Holborn",
    price: "中",
    needs: ["budget", "first"],
    goodFor: "コスパ重視、大英博物館",
    caution: "大型ホテルが少なめ",
    tier: "major",
    body: `**大英博物館の徒歩圏**でありながら、コヴェント・ガーデンより明らかに安い。ロンドン大学のキャンパスが点在する学生街で、落ち着いた雰囲気があります。

緑の多いスクエア（広場）が点在し、朝の散歩が気持ちいいエリアです。オックスフォード通りへも、コヴェント・ガーデンへも徒歩圏。**「中心部に泊まりたいが予算は抑えたい」という要望に、いちばん素直に応えてくれます**。

大型のチェーンホテルは少なく、中小規模の宿やタウンハウス改装型が中心です。`,
    tips: [
      "ラッセル・スクエア駅はピカデリー線なので、ヒースローから乗り換えなしで行ける",
      "大英博物館は開館直後が空いている。徒歩圏に泊まる最大のメリットはこれ",
    ],
  },
  {
    id: "kings-cross",
    photo: {
      url: `${COMMONS}/3/3f/Granary_Square_fountains%2C_King%27s_Cross_-_geograph.org.uk_-_7736852.jpg/1280px-Granary_Square_fountains%2C_King%27s_Cross_-_geograph.org.uk_-_7736852.jpg`,
      credit: "Stephen McKay / CC BY-SA 2.0, via Wikimedia Commons",
      link: `${FILE}Granary_Square_fountains,_King%27s_Cross_-_geograph.org.uk_-_7736852.jpg`,
      caption: "駅の北側の再開発地区、グラナリー・スクエア(2024年撮影)",
    },
    name: "キングス・クロス／セント・パンクラス",
    tagline: "どこかへ出かける拠点として",
    stations: "King's Cross St Pancras",
    price: "中",
    needs: ["daytrip", "gatwick"],
    goodFor: "郊外や欧州へ足を延ばす人",
    caution: "裏通りは夜避けたい",
    tier: "major",
    body: `**ユーロスター（パリ・ブリュッセル行き）の発着駅**であり、イギリス国内の長距離列車のハブでもあります。ヨーロッパ大陸や、エディンバラ・ヨークなど北部へ足を延ばすなら圧倒的に便利。

パリ行きの始発（6時台）に乗るには4時台に駅に着く必要があり、地下鉄はまだ動いていません。始発で日帰りするなら、ここに泊まるのがいちばん確実です（[ユーロスターで行くパリ](/beyond-london/paris)）。

ガトウィック空港から Thameslink で乗り換えなしに来られるのも利点です。地下鉄も6路線が集まり、市内のどこへでも出やすい。

かつては治安の悪さで知られたエリアですが、大規模な再開発により**駅周辺は見違えるほど整備されました**。ただし、少し裏に入った通りは今も雰囲気が変わるので、夜遅くの一人歩きは大通りを選んでください。

ハリー・ポッターの「9¾番線」はキングス・クロス駅構内にあります。`,
    callout: {
      tone: "tip",
      title: "ハリー・ポッター好きなら",
      body: "9¾番線のフォトスポットは行列ができます。関連スポットの回り方は[ハリー・ポッターのロンドン](/sightseeing/harry-potter)にまとめています。",
    },
  },
  {
    id: "paddington",
    photo: {
      url: `${COMMONS}/f/f6/PaddingtonBasin_London_260_20220420_1729.jpg/1280px-PaddingtonBasin_London_260_20220420_1729.jpg`,
      credit: "Karlunun / CC BY-SA 4.0, via Wikimedia Commons",
      link: `${FILE}PaddingtonBasin_London_260_20220420_1729.jpg`,
      caption: "駅に隣り合う運河、パディントン・ベイスン(2022年撮影)",
    },
    name: "パディントン",
    tagline: "ヒースロー最優先ならここ",
    stations: "Paddington",
    price: "中",
    needs: ["heathrow"],
    goodFor: "ヒースロー最優先",
    caution: "建物が古い宿が多い",
    tier: "major",
    body: `**ヒースロー・エクスプレスとエリザベス・ラインの起点**。空港からの移動を最短にしたい人、大きなスーツケースを持っている人、早朝便・深夜便を使う人には最適です。

ハイド・パークが徒歩圏で、パディントン・ベアの像もあります。運河沿いのリトル・ヴェニスも近い。

注意点は、**築年数の古いホテルが多い**こと。ヴィクトリア朝のテラスハウスを転用した宿が並び、エレベーターがない、部屋が狭い、設備が古いといったケースが他エリアより多めです。写真と最近のレビューをよく確認してください。`,
  },
  {
    id: "city",
    photo: {
      url: `${COMMONS}/c/c4/City_of_London%2C_Leadenhall_Market_-_geograph.org.uk_-_7912314.jpg/1280px-City_of_London%2C_Leadenhall_Market_-_geograph.org.uk_-_7912314.jpg`,
      credit: "Michael Garlick / CC BY-SA 2.0, via Wikimedia Commons",
      link: `${FILE}City_of_London,_Leadenhall_Market_-_geograph.org.uk_-_7912314.jpg`,
      caption: "シティのレドンホール・マーケット(2024年撮影)",
    },
    name: "シティ／リヴァプール・ストリート",
    tagline: "週末が狙い目",
    stations: "Liverpool St, Bank",
    price: "中",
    priceNote: "週末は安い",
    needs: ["weekend", "budget"],
    goodFor: "週末旅行、ロンドン塔",
    caution: "日曜は店が閉まる",
    tier: "major",
    body: `ロンドンの金融街。**平日はビジネス客で埋まり、週末はがらがらになる**ため、**土日の宿泊料金が大きく下がります**。週末だけロンドンにいるなら非常にお得です。

ロンドン塔、タワー・ブリッジ、バラ・マーケットが近く、ショーディッチのカルチャーエリアにも歩いていけます。

裏返せば、**日曜はレストランもカフェも閉まっている店が多い**エリアでもあります。日曜の朝食難民にならないよう、あらかじめ営業している店を調べておくと安心です。`,
    tips: [
      "平日と週末で料金が逆転するので、日程をずらせるなら価格を必ず比較する",
      "リヴァプール・ストリート駅はスタンステッド・エクスプレスの発着駅",
    ],
  },
  {
    id: "southbank",
    photo: {
      url: `${COMMONS}/a/ab/The_Queen%27s_Walk_2011-07-30.jpg/1280px-The_Queen%27s_Walk_2011-07-30.jpg`,
      credit: "Garry Knight / CC BY 2.0, via Wikimedia Commons",
      link: `${FILE}The_Queen%27s_Walk_2011-07-30.jpg`,
      caption: "テムズ川南岸の遊歩道、クイーンズ・ウォークの夜(2011年撮影)",
    },
    name: "サウスバンク／ウォータールー",
    tagline: "川沿いの散歩が日常になる",
    stations: "Waterloo, Southwark",
    price: "中〜高",
    needs: ["first", "daytrip"],
    goodFor: "眺望、テムズ川沿い散策",
    caution: "週末の人出が多い",
    tier: "major",
    body: `テムズ川の南岸。**対岸に国会議事堂とビッグ・ベンを望む眺望**が最大の魅力です。テート・モダン、ロンドン・アイ、シェイクスピアズ・グローブ座、バラ・マーケットがすべて川沿いに並びます。

ウェストミンスター橋を渡れば、ウェストミンスター地区まで徒歩圏。ウォータールー駅は国内路線のターミナルで、ウィンザーなど郊外へも出やすい。

川沿いは週末になると人出が多く、のんびり歩くというよりは人混みをかき分ける感覚になります。`,
  },
  {
    id: "marylebone",
    name: "マリルボン",
    tagline: "落ち着いた大人の街",
    stations: "Baker St, Marylebone",
    price: "中〜高",
    needs: ["quiet"],
    goodFor: "落ち着いた滞在",
    caution: "観光地からやや歩く",
    tier: "other",
    body: "ベイカー・ストリート（シャーロック・ホームズ）周辺。マリルボン・ハイストリートの店が楽しいエリアです。",
  },
  {
    id: "shoreditch",
    name: "ショーディッチ／ホクストン",
    tagline: "ストリートカルチャーの中心",
    stations: "Shoreditch High St, Old St",
    price: "中",
    needs: ["budget"],
    goodFor: "若い旅行者、カルチャー",
    caution: "週末の夜は非常に騒がしい",
    tier: "other",
    body: "ストリートアート、古着屋、独立系カフェ。若い旅行者に人気です。",
  },
  {
    id: "bayswater",
    name: "ベイズウォーター",
    tagline: "ハイド・パークの北、コスパ重視",
    stations: "Bayswater, Queensway",
    price: "中",
    needs: ["budget"],
    goodFor: "中〜低価格帯で中心部に泊まりたい人",
    caution: "宿の質のばらつきが大きい",
    tier: "other",
    body: "中〜低価格帯の宿が多く、コスパは良い。ただし宿の質のばらつきが大きいので、レビューの確認が要ります。",
  },
  {
    id: "greenwich",
    name: "グリニッジ",
    tagline: "街は素晴らしいが拠点には向かない",
    stations: "Cutty Sark, Greenwich",
    price: "中",
    needs: [],
    goodFor: "グリニッジ自体を目的にする人",
    caution: "中心部から遠く、観光の拠点には向かない",
    tier: "other",
    body: "世界遺産地区で本初子午線があります。街としては素晴らしいのですが、中心部から遠いため観光の拠点には向きません。",
  },
  {
    id: "stratford",
    name: "ストラトフォード",
    tagline: "宿は安いが Zone 2〜3",
    stations: "Stratford",
    price: "中",
    needs: ["budget"],
    goodFor: "とにかく宿代を抑えたい人",
    caution: "中心部へは20〜30分",
    tier: "other",
    body: "2012年オリンピック跡地。巨大ショッピングモールがあり宿は安いのですが、Zone 2〜3 で中心部へは20〜30分かかります。",
  },
];

/** 目的 id からラベルを引く。エリアカード(サーバー)とチップ(クライアント)の両方で使う。 */
export function needLabel(id: NeedId): string {
  return needs.find((n) => n.id === id)?.label ?? id;
}

export const areaNote =
  "価格帯(高・中〜高・中)は、当サイトがエリア同士を比べた目安で、統計の数字ではありません。ロンドンの宿泊費は季節・曜日・イベントで倍以上変わるので、予約サイトで日付を入れて比べてください。写真はエリアの街並みで、宿そのものではありません。";

export const areaGuideLink = {
  href: "/sightseeing/areas",
  label: "エリア別ガイド",
  blurb:
    "ここでは「どこに泊まるか」を扱っています。そのエリアを実際にどう歩くか（半日の回遊ルート、最寄駅、曜日ごとの違い）は別ページに。泊まる場所を決めたら見ておくと初日の動きが決まります。",
};

/* ------------------------------------------------------------------ */
/* エリア選びの3原則                                                   */
/* ------------------------------------------------------------------ */

export const principles = [
  {
    n: 1,
    title: "Zone 1–2 に泊まる",
    body: "ロンドンの運賃はゾーン制で、観光地はほぼ Zone 1 に集中しています。Zone 3 以遠の宿は一見安く見えますが、移動時間と交通費で差額はほぼ消えます。",
    link: { href: "/sightseeing/transport", label: "ゾーン制と運賃" },
  },
  {
    n: 2,
    title: "使う空港に直結する路線沿いを選ぶ",
    body: "到着日と出発日の負担が大きく変わります。",
  },
  {
    n: 3,
    title: "夜に人通りがある通りを選ぶ",
    body: "ロンドンは全体として安全な都市ですが、「昼はオフィス街、夜は無人」というエリアが実在します（シティの一部など）。夜に食事から戻ることを考えて、レストランやパブが並ぶ通りに面した宿を選ぶと安心です。",
  },
];

export const airportAreas = [
  {
    airport: "ヒースロー（LHR）",
    line: "ピカデリー線／エリザベス・ライン沿い",
    areas: "パディントン、サウス・ケンジントン、ケンジントン",
  },
  {
    airport: "ガトウィック（LGW）",
    line: "Gatwick Express／Thameslink 沿い",
    areas: "ヴィクトリア、ロンドン・ブリッジ、キングス・クロス",
  },
  {
    airport: "スタンステッド（STN）",
    line: "Stansted Express 沿い",
    areas: "リヴァプール・ストリート、シティ周辺",
  },
];

export const principleNotes = [
  "予約サイトの地図表示に切り替えて、候補ホテルの位置を必ず目で確認する。「ロンドン中心部」を名乗る宿が Zone 3 にあることもある",
  "最寄り駅からの徒歩分数はストリートビューで確認する。夜に歩くことになる道かどうかが分かる",
];

/* ------------------------------------------------------------------ */
/* 宿のタイプ                                                          */
/* ------------------------------------------------------------------ */

export const lodgingTypes = [
  {
    type: "ホステル",
    examples: "YHA London、Generator、Wombat's",
    who: "一人旅、予算最優先。個室のあるホステルも多い",
  },
  {
    type: "格安チェーン",
    examples: "hub by Premier Inn、Premier Inn、Travelodge、Point A、Z Hotels、easyHotel",
    who: "中心部で清潔な部屋を定額で確保したい人",
    recommended: true,
  },
  { type: "中級（3★）", examples: "独立系ホテル、Ibis など", who: "バランス重視" },
  { type: "高級（4〜5★）", examples: "老舗ホテル、国際チェーン", who: "記念旅行、ラグジュアリー志向" },
  {
    type: "サービスアパートメント",
    examples: "Cheval、Native、Locke など",
    who: "家族連れ・長期滞在。キッチンと洗濯機が付く",
  },
  { type: "B&B・ゲストハウス", examples: "個人経営の小規模宿", who: "英国らしい滞在。設備は当たり外れが大きい" },
];

export const hubPremierInn = {
  title: "日本人にいちばん合いやすいのは hub by Premier Inn",
  body: `Premier Inn の都市型ブランドで、**部屋は極端に狭い（10㎡台）代わりに、中心部の一等地にあり、清潔で、料金が明朗**という宿です。カプセルホテルやビジネスホテルに慣れた日本人には、むしろ違和感が少ない。コヴェント・ガーデン、ソーホー、ウェストミンスターなど観光に理想的な立地に展開しています。

「部屋は寝るだけ、日中は外に出ている」というタイプの旅行なら、有力な選択肢です。`,
};

export const longStay = {
  title: "1ヶ月を超えるなら宿ではなく賃貸",
  body: "サービスアパートメントでも、1ヶ月を超えると総額は賃貸を上回ります。留学や赴任で長く滞在するなら、最初の1〜2週間だけ宿を押さえ、現地に着いてから部屋を探すのが一般的です。",
  links: [
    { href: "/housing/where-to-live", label: "住むエリアの選び方" },
    { href: "/housing/rightmove-zoopla-openrent", label: "物件サイトの使い方" },
    { href: "/housing/referencing", label: "入居審査で求められる書類" },
  ],
};

export const levyCallout: GuideCalloutData = {
  tone: "info",
  title: "宿泊税（visitor levy）について",
  body: "**2026年8月時点で、ロンドンに宿泊税はありません**。ただし英国政府はイングランドの各首長に宿泊税を導入する権限を与える法整備を進めており、ロンドンは導入の有力候補とされています。実際の導入は早くても2027年以降と見られていますが、渡航前に最新情報をご確認ください。なお**エディンバラなど他都市では導入済み**なので、英国内を周遊する場合は都市ごとに確認が必要です。",
};

/* ------------------------------------------------------------------ */
/* 日本の常識と違うところ                                              */
/* ------------------------------------------------------------------ */

/**
 * 予約ボタンを押す前に知っていないと意味がない情報。
 * 以前は15セクション中13番目にあり、エリアを決めたあとの位置だった。
 * double/twin の取り違えは予約後に直せないので、前に出す。
 */
export const roomTypes = [
  { en: "double", ja: "ダブルベッド1台（2人用）", warn: false },
  { en: "twin", ja: "シングルベッド2台。ロンドンでは希少で割高", warn: true },
  { en: "triple / family room", ja: "3人以上向け。数が少ないので早めに押さえる", warn: true },
];

export const gotchas = [
  {
    head: "部屋がとにかく狭い",
    body: "同じ料金の日本のホテルと比べて明確に狭いと考えてください。歴史的建造物を転用した宿が多く、構造上どうにもなりません。",
  },
  {
    head: "エアコンがない宿がある",
    body: "ロンドンの夏は本来涼しいのですが、近年は7〜8月に30℃を超える熱波が発生する年があります。夏に渡航するなら設備欄で「air conditioning」を必ず確認してください。",
  },
  {
    head: "エレベーターがない、または極端に小さい",
    body: "スーツケース1個と人1人でいっぱいということもあります。設備欄の「lift」を確認してください。",
  },
  { head: "バスタブがないのが標準", body: "シャワーのみです。水圧が弱い宿もあります。" },
  {
    head: "浴室の照明が紐スイッチ",
    body: "浴室内にスイッチを付けられない法規制のためです。",
  },
  {
    head: "コンセントは3本足の Type G",
    body: "変換プラグが必要です。",
    link: { href: "/sightseeing/travel-tips", label: "電源プラグと変圧器" },
  },
  {
    head: "朝食は full English と continental が別物",
    body: "full English は温かい卵・ベーコン等、continental はパンとシリアル中心。料金も違います。",
  },
];

export const gotchaNotes = [
  "「lift」の有無は設備欄に書いてある。重いスーツケースがあるなら必ずチェック",
  "twin を確実に取りたい場合、予約後にホテルへ直接メールで確認しておくと安心",
];

/* ------------------------------------------------------------------ */
/* 予約の実務                                                          */
/* ------------------------------------------------------------------ */

export const booking = {
  timing: {
    title: "予約する時期",
    body: "2〜3ヶ月前が一つの目安です。ロンドンは通年で需要が高く、直前になるほど選択肢が減って値段が上がります。",
    avoid: [
      "ウィンブルドン期間（6月末〜7月上旬）",
      "大型スポーツイベント・大規模コンサートの開催日",
      "クリスマスマーケットのシーズン（11月下旬〜12月下旬）",
      "大型連休・学校休暇（half term）",
    ],
  },
  items: [
    {
      title: "チェックイン／チェックアウト",
      body: "標準は15:00／11:00。日本より遅く始まり、早く終わります。早朝に到着した場合、多くのホテルは荷物を預かってくれます（無料が多い）。駅の手荷物預かり所や Stasher などの預かりサービスも使えます。",
    },
    {
      title: "支払い",
      body: "チェックイン時にカードで仮押さえ（pre-authorisation）が行われるのが一般的です。実際には引き落とされませんが、与信枠が一時的に押さえられます。デビットカードだと残高が拘束されるので、クレジットカードを使うほうが無難です。",
    },
    {
      title: "Airbnb・民泊の注意",
      body: "ロンドンでは、ホスト不在型の短期賃貸は年間90日までという規制があります。これを超えて営業している違法物件も存在し、突然キャンセルされるリスクがあります。利用する場合はレビュー件数と実績を慎重に確認してください。",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 避けたほうがいい選び方                                              */
/* ------------------------------------------------------------------ */

export const avoid = [
  { head: "Zone 3 以遠の「安いホテル」", body: "移動時間と交通費で差額が消え、疲労だけが残ります。" },
  { head: "深夜に乗り換えが必要な立地", body: "観劇や食事のあと、乗り換え1回が想像以上に負担になります。" },
  {
    head: "レビュー件数が極端に少ない格安宿",
    body: "ロンドンの安宿は当たり外れが激しく、件数の少ないレビューは判断材料になりません。",
  },
  { head: "空港近くのホテル", body: "早朝便の前泊には合理的ですが、観光の拠点としては最悪です。" },
  {
    head: "写真が客室以外ばかりの宿",
    body: "外観やロビーの写真しかない場合、客室に見せたくない理由があることが多いです。",
  },
];

/* ------------------------------------------------------------------ */
/* セクション一覧                                                      */
/* ------------------------------------------------------------------ */

export const hotelsSections = [
  { id: "principles", label: "エリア選びの3原則", navLabel: "3原則" },
  { id: "areas", label: "エリアを選ぶ", navLabel: "エリア" },
  { id: "types", label: "宿のタイプと予算", navLabel: "宿のタイプ" },
  { id: "gotchas", label: "予約前に知っておくこと", navLabel: "予約前に" },
  { id: "booking", label: "予約の実務", navLabel: "予約" },
  { id: "avoid", label: "避けたほうがいい選び方", navLabel: "避ける" },
] as const;

/* ------------------------------------------------------------------ */
/* FAQ・出典・関連                                                     */
/* ------------------------------------------------------------------ */

export const hotelsFaq: GuideFaqItem[] = [
  {
    question: "初めてのロンドンなら、どのエリアがおすすめですか？",
    answer:
      "**ウェストミンスター／ヴィクトリア周辺**がもっとも無難です。主要観光地が徒歩圏にあり、交通の便もよく、治安も安定しています。予算を抑えたいなら**ブルームズベリー**、子連れなら**サウス・ケンジントン**、ミュージカルを観るなら**コヴェント・ガーデン**が第一候補になります。",
  },
  {
    question: "1泊いくらぐらい見ておけばいいですか？",
    answer:
      "ロンドンの宿泊費は**季節・曜日・イベントで倍以上変動する**ため、一律の相場を示すのは正確ではありません。目安としては、中心部の格安チェーン（hub by Premier Inn など）が最も予測しやすく、中級ホテルはその1.5〜2倍、繁忙期はさらに上がると考えてください。実際の金額は、旅行する日程を入れて予約サイトで確認するのが確実です。",
  },
  {
    question: "ベッドが2台の部屋（ツイン）は取れますか？",
    answer:
      "取れますが、**ロンドンではツインは希少で割高**です。「double」はダブルベッド1台を意味するので、ベッドを分けたい場合は必ず「twin」で検索してください。数が限られるため、早めの予約をおすすめします。",
  },
  {
    question: "ホテルにエアコンは付いていますか？",
    answer:
      "**付いていない宿が普通にあります**。ロンドンの夏は本来涼しいため、古い建物のホテルには空調設備がないことが多いのです。ただし近年は7〜8月に30℃を超える日があるため、夏に渡航する場合は設備欄で「air conditioning」の有無を必ず確認してください。",
  },
  {
    question: "ホテルでチップは必要ですか？",
    answer:
      "**枕銭（ベッドメイキングへのチップ）は不要**です。荷物を部屋まで運んでもらった場合に £1〜2 程度を渡す人もいますが、これも必須ではありません。チップ全般の考え方は[ロンドン旅行の実用情報](/sightseeing/travel-tips)にまとめています。",
  },
  {
    question: "ロンドンに宿泊税はかかりますか？",
    answer:
      "**2026年8月時点ではかかりません**。英国政府が各首長に宿泊税の導入権限を与える法整備を進めており、ロンドンは導入の有力候補とされていますが、実施は早くても2027年以降と見られています。一方**エディンバラなどでは既に導入済み**なので、英国内を周遊する場合は都市ごとにご確認ください。",
  },
];

export const hotelsSources: GuideSourceLink[] = [
  {
    label: "Visit London – 公式観光情報（エリア紹介・宿泊）",
    url: "https://www.visitlondon.com/where-to-stay",
  },
  {
    label: "GOV.UK – Overnight visitor levy in England（宿泊税に関する政府資料）",
    url: "https://www.gov.uk/government/consultations",
  },
  { label: "TfL – Fares（ゾーンと運賃の確認）", url: "https://tfl.gov.uk/fares" },
];

export const hotelsRelatedLinks: GuideRelatedLink[] = [
  { href: "/sightseeing/transport", label: "ロンドンの交通ガイド｜ゾーン制と空港アクセス" },
  { href: "/sightseeing/itinerary", label: "ロンドン モデルコース（1〜5日）" },
  { href: "/sightseeing/travel-tips", label: "ロンドン旅行の実用情報｜両替・カード・治安・eSIM" },
  { href: "/museums", label: "ロンドンの美術館・博物館ガイド" },
  { href: "/housing/where-to-live", label: "住むエリアの選び方｜1ヶ月を超えて滞在するなら" },
];
