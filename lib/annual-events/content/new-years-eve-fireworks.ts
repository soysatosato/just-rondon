import type { EventGuide } from "../types";

const MAYOR_NYE = {
  label: "Mayor of London – London New Year's Eve 2026",
  url: "https://www.london.gov.uk/events/london-new-years-eve-2026",
};
const TICKETMASTER_NYE = {
  label: "Ticketmaster – Mayor of London's New Year's Eve Fireworks",
  url: "https://www.ticketmaster.co.uk/london-nye",
};
const ROYAL_PARKS_NYE = {
  label: "The Royal Parks – 大晦日の公園の閉鎖(2026年)",
  url: "https://www.royalparks.org.uk/get-in-touch/media-centre/news-press-releases/royal-parks-closing-times-over-new-years-eve-2026",
};

export const newYearsEveFireworks: EventGuide = {
  slug: "new-years-eve-fireworks",
  photo: {
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/London_Eye_-_New_Year_2020_Fireworks.jpg/1280px-London_Eye_-_New_Year_2020_Fireworks.jpg",
    alt: "ロンドン・アイを囲む年越しの花火(2020年の年明け)",
    credit: "sergejf / CC BY 2.0, via Wikimedia Commons",
    link: "https://commons.wikimedia.org/wiki/File:London_Eye_-_New_Year_2020_Fireworks.jpg",
  },
  title: "ロンドンの年越し花火",
  engName: "Mayor of London's New Year's Eve Fireworks",
  month: 12,
  usualTiming: "毎年12月31日の24時(日本時間の1月1日9時)",
  calendarTitles: ["New Year's Eve Fireworks"],
  lead: "ロンドン・アイの周りで上がる年越し花火は、有料のチケット制です。チケットが無いと川沿いの観覧エリアには入れず、周りの道も昼過ぎから規制されます。チケットは秋に2回に分けて売り出されます。",
  description:
    "ロンドンの年越し花火(12月31日24時)は有料のチケット制。発売の時期と買い方、6つの観覧エリアの違い、20時からの入場、閉まる駅と帰り方、チケットが無い人の過ごし方をまとめました。",
  titleSuffix: "チケット・観覧エリア・交通規制",
  keywords: [
    "ロンドン 年越し 花火",
    "ロンドン カウントダウン",
    "ロンドン 年越し 花火 チケット",
    "ロンドン 大晦日",
    "London New Year's Eve fireworks",
  ],
  facts: [
    { label: "チケット", value: "必須", sub: "無いと観覧エリアに入れない" },
    { label: "場所", value: "ロンドン・アイ周辺", sub: "テムズ川の両岸と橋の上" },
    { label: "花火", value: "約12分", sub: "ビッグ・ベンの鐘が合図" },
    { label: "子ども", value: "16歳未満は大人同伴", sub: "主催者は幼児連れを勧めていない" },
  ],
  editions: [
    {
      year: 2025,
      dates: [{ date: "2025-12-31", time: "20:00〜22:30に入場、24:00から花火" }],
      notes: [
        "チケットは2025年10月17日の正午に第1弾、11月24日の正午に最終弾が、どちらもTicketmasterで売り出された。",
        "値段はブルー・ピンク・ホワイトが£55(ロンドン在住者は£35)、レッド・グリーン・オレンジが£40(同£20)。別に手数料がかかる。",
        "来場者はおよそ10万人。",
      ],
      glance: [{ label: "値段", value: "£20〜£55", sub: "ロンドン在住者は割引" }],
      sources: [
        {
          label: "Mayor of London – 第1弾の発売(2025年10月10日)",
          url: "https://www.london.gov.uk/tickets-londons-famous-new-years-eve-fireworks-celebrations-go-sale-next-friday",
        },
        {
          label: "Mayor of London – 最終弾の発売(2025年11月18日)",
          url: "https://www.london.gov.uk/final-tickets-londons-spectacular-new-years-eve-celebrations-go-sale-monday",
        },
      ],
      checkedAt: "2026-10-05",
    },
    {
      year: 2026,
      dates: [{ date: "2026-12-31", time: "20:00〜22:30に入場、24:00から花火" }],
      // 最終弾の日時はロンドン市の発表(2026年11月13日)による。発表のページは
      // 2026-11-30 に WebFetch で開けず(404)、検索エンジンの写しで読んだ。
      // 催しのページは 12-23 も「最終弾を発売中」としている(残りの枚数は出ていない)。
      //
      // ピカデリー線のストライキの1行は、中止になったら lib/christmas/days.ts の
      // RAIL_NOTICES と一緒に消すこと。
      notes: [
        "チケットは2026年10月23日(金)の正午に第1弾、11月20日(金)の正午に最終弾が、どちらもTicketmasterで売り出された。ロンドン市のページは、12月23日の時点でも最終弾を発売中としている。",
        "行けなくなった人のチケットは、12月7日からTicketmasterの公式リセールで売り買いできる(定価)。",
        "値段は前回から据え置きで、ブルー・ピンク・ホワイトが£55(ロンドン在住者は£35)、レッド・グリーン・オレンジが£40(同£20)。別に手数料がかかる。",
        "ウェストミンスター、ゴールデン・ジュビリー、ランベス、ブラックフライアーズ、ウォータールーの5つの橋は、花火の前もあとも渡れない。ミレニアム・ブリッジも19:00に閉まる。終わったあとに帰る側の岸のエリアを選ぶとよい。",
        "プリムローズ・ヒルは、12月30日20:00から1月1日6:00まで閉鎖される。グリニッジ・パークの門も31日の18:00ごろに閉まり、王立公園に花火を見る場所は設けられない。",
        "地下鉄ピカデリー線は、司令室の職員のストライキで、31日の昼から1日の夕方まで止まる見込み(取りやめになることもある)。ほかの地下鉄の多くとエリザベス線、バスは夜通し走る。",
      ],
      glance: [
        { label: "値段", value: "£20〜£55", sub: "ロンドン在住者は割引" },
        { label: "発売", value: "最終弾を発売中", sub: "12月23日時点。売り切れたら公式リセールだけ" },
      ],
      sources: [
        {
          label: "Mayor of London – 第1弾の発売(2026年10月16日)",
          url: "https://www.london.gov.uk/media-centre/mayors-press-release/Mayor-announces-tickets-for-London%E2%80%99s-world-famous-New-Year%E2%80%99s-Eve-fireworks-go-on-sale-next-week",
        },
        MAYOR_NYE,
        TICKETMASTER_NYE,
        ROYAL_PARKS_NYE,
        {
          label: "IanVisits – 大晦日の橋の規制とプリムローズ・ヒルの閉鎖(2026年12月)",
          url: "https://www.ianvisits.co.uk/articles/primrose-hill-to-close-for-new-years-eve-as-crowds-urged-to-avoid-city-bridges-94925/",
        },
        {
          label: "IanVisits – 大晦日のピカデリー線のストライキ(2026年12月21日)",
          url: "https://www.ianvisits.co.uk/articles/london-underground-facing-strike-action-threat-over-nye-95092/",
        },
      ],
      checkedAt: "2026-12-23",
    },
  ],
  tickets: {
    summary:
      "必要です。公式に売っているのはTicketmasterだけで、ほかのサイトで買ったチケットでは入れません。",
    items: [
      {
        title: "発売は秋に2回",
        body: "例年、10月中旬〜下旬に第1弾、11月中旬〜下旬に最終弾が英国時間の正午(日本時間の夜8〜9時)に売り出されます。ロンドン市は、すぐに売り切れるとして早めの購入を勧めています。市のページで通知を登録しておくと、発売日が決まったときにメールが届きます。",
      },
      {
        title: "1回に4枚まで。連れとはエリアをそろえる",
        body: "1回の注文で買えるのは4枚までです。当日はエリアの間を移動できないので、連れと別々に買うときは同じ色のエリアを選んでください。",
      },
      {
        title: "チケットの名前と身分証",
        body: "チケットには購入者の名前が入り、入口で購入者が写真付きの身分証(パスポートなど)を求められることがあります。人の分を買ったときは、購入のあとで名前をその人に書き換えておきます。ロンドン在住者の割引で買った人は、住所の証明も求められることがあります。",
      },
      {
        title: "払い戻しは無い。売るなら公式のリセールで",
        body: "行けなくなっても払い戻しはありません。Ticketmasterの公式リセール(Fan-to-Fan Resale)で定価で売れます。売り切れたあとに買えるのも、このリセールに出た分だけです。",
      },
      {
        title: "SNSや転売サイトのチケットは入れない",
        body: "Ticketmaster以外で買ったチケットは入口で断られます。ロンドン市は毎年、偽のチケットに注意するよう呼びかけています。",
      },
    ],
  },
  places: {
    title: "観覧エリアの選び方",
    navLabel: "エリア",
    intro:
      "観覧エリアは色で6つに分かれ、値段は高い区分(ブルー・ピンク・ホワイト)と安い区分(レッド・グリーン・オレンジ)の2段階です。高い区分にも、横から一部しか見えないエリアが含まれます。入口のゲートもエリアごとに決まっていて、ほかの入口からは入れません。区切りと最寄駅は年によって変わることがあるので、買う前に販売ページの地図で確かめてください。",
    items: [
      {
        name: "ブルー(高い区分)",
        meta: "北岸のヴィクトリア・エンバンクメント、ウェストミンスター橋〜ゴールデン・ジュビリー橋",
        body: "川をはさんでロンドン・アイを正面に見るエリア。花火を正面から見たいならここです。主催者が案内する最寄駅は、ゲートによってヴィクトリアか、チャリング・クロスとエンバンクメント。",
      },
      {
        name: "レッド(安い区分)",
        meta: "北岸のヴィクトリア・エンバンクメント、ゴールデン・ジュビリー橋〜テンプル・アベニュー",
        body: "ブルーの下流側で、斜め横から少し離れて見る形です。最寄駅はホルボーンかブラックフライアーズ。",
      },
      {
        name: "グリーン(安い区分)",
        meta: "南岸、ロンドン・アイの裏手",
        body: "ロンドン・アイのすぐ後ろから、近くで見上げるエリアです。最寄駅はウォータールー。",
      },
      {
        name: "ホワイト(高い区分)",
        meta: "ウェストミンスター橋の側",
        body: "ロンドン・アイには近いものの、横から一部が見える位置です。最寄駅はウォータールーで、橋のたもとのウェストミンスター駅からは入れません。",
      },
      {
        name: "ピンク(高い区分)",
        meta: "ウォータールー橋の側",
        body: "下流側から横向きに一部が見える位置です。最寄駅はサザークで、橋を渡って北岸へ抜けることはできません。",
      },
      {
        name: "オレンジ(安い区分・車いす向け)",
        meta: "南岸のアルバート・エンバンクメント",
        body: "段差を避けたい人と付き添いの人のためのエリアで、補聴ループ、300m以内の多機能トイレ、一部の座席があり、折りたたみ椅子も持ち込めます。予約のときに「ORANGE」を選びます。最寄駅はウォータールー。",
      },
    ],
  },
  timeline: [
    {
      time: "14:00ごろ",
      body: "会場の周りの道が、車も歩行者も規制され始めます。川沿いには、チケットか住民用のリストバンドが無いと入れなくなります。",
    },
    {
      time: "20:00",
      body: "観覧エリアの入場が始まります。入口で荷物の検査があります。",
    },
    {
      time: "22:30",
      body: "入場の締め切り。これを過ぎると、チケットがあっても入れません。いったん入ると再入場もできません。",
    },
    {
      time: "24:00",
      body: "ビッグ・ベンの鐘を合図に花火が始まり、音楽と光の演出と合わせて約12分続きます。",
    },
    {
      time: "0:15〜",
      body: "全員がほぼ同時に出口へ向かいます。駅には入場規制がかかり、いつもの駅から乗れないことが多いので、離れた駅まで歩くつもりでいてください。",
    },
    {
      time: "6:00ごろ",
      body: "道路の規制が解けます。元日のパレードが通る道は、そのまま夕方まで通行止めが続きます。",
    },
  ],
  transport: [
    {
      title: "大晦日の夜は、地下鉄が夜通し走る",
      body: "大晦日の夜は、地下鉄をはじめTfLの多くの路線が終夜運転します。ただし一部の路線は止まり、中心部はとても混み合います。",
    },
    {
      title: "会場に近い駅は、閉まることがある",
      body: "混雑を防ぐため、会場に近い駅は夜のあいだ、一時的に閉まったり出口専用になったりします。どの駅が何時からかは年によって違い、当日の混み具合でも変わるので、TfLの案内で確かめてください。",
    },
    {
      title: "帰りは歩くつもりで",
      body: "主催者も、終わったあとは駅がとても混み、駅まで2kmほど歩くことがあると案内しています。ホテルまで歩ける距離なら、歩いて帰るのがいちばん確実です。",
    },
    {
      title: "タクシーは規制の外で",
      body: "規制区域の中には車が入れません。タクシーや配車アプリは、規制の外まで歩いてから呼んでください。",
    },
  ],
  wear: {
    summary:
      "外で4時間近く立ったままになります。真冬の防寒をしたうえで、両手が空く格好にしてください。",
    items: [
      {
        title: "足元から冷える",
        body: "12月の最低気温は平年で3℃。座席は無く(オレンジのエリアを除く)、椅子も持ち込めないので、ずっと立っています。厚手の靴下と防水の靴、カイロがあると楽です。",
      },
      {
        title: "リュックとスーツケースは持ち込めない",
        body: "主催者の規約で、リュックサックとスーツケースは持ち込めず、入場を断られることがあります。入口で荷物の検査もあるので、小さなかばん1つで行ってください。",
      },
      {
        title: "トイレと飲み物は中にもある",
        body: "各エリアにトイレと飲食の売店があります。ただし行列になるので、入場の前に済ませておくのが無難です。",
      },
    ],
    banned: [
      "リュックサック、スーツケース",
      "ガラスの瓶と、ガラスを使った水筒やコップ",
      "椅子、テーブル、ベビーカー(オレンジのエリアだけは折りたたみ椅子を持ち込める)",
      "花火(手持ち花火も)、スカイランタン、レーザーポインター",
      "自転車、ドローン",
    ],
  },
  mistakes: [
    {
      title: "チケットが無いまま川沿いへ行く",
      body: "TfLもロンドン市も、チケットの無い人は会場の周りに来ないよう呼びかけています。行っても観覧エリアには入れず、規制された道で人の波に阻まれるだけになりがちです。",
    },
    {
      title: "22:30を過ぎてから着く",
      body: "入場の締め切りを過ぎると、チケットがあっても入れません。夕食は早めに済ませ、遅くとも21時台には入口に並んでください。",
    },
    {
      title: "連れと別のエリアを買う",
      body: "当日はエリアを移動できず、中で落ち合うこともできません。",
    },
    {
      title: "小さな子どもを連れていく",
      body: "主催者は、夜遅くまで混み合う屋外の催しなので、幼い子どもは連れてこないよう勧めています。16歳未満は大人の同伴が要り、子どもにもチケットが要ります。",
    },
  ],
  nonAttendees: {
    title: "チケットが無いとき・見に行かないとき",
    navLabel: "行かない人",
    items: [
      {
        title: "テレビで見る",
        body: "BBC Oneが毎年生中継します。パブやホテルのバーでも、店のテレビで流していることがよくあります。",
      },
      {
        title: "高台や下流の橋は、代わりにならない",
        body: "眺めのよい丘として知られるプリムローズ・ヒルは、安全のため大晦日の夜は閉鎖されることがあります(その年の時刻は上の「日程」に)。王立公園には、花火を見る場所は設けられません。タワーブリッジやロンドン・ブリッジからは、花火の多くが建物と川の曲がりに隠れます。",
      },
      {
        title: "有料のパーティーやクルーズ",
        body: "ロンドン・アイ周辺の建物で開かれる有料パーティーや、テムズ川のクルーズ船から見る方法もあります。どれも値段が高く、早いうちに売り切れます。",
      },
      {
        title: "見に行かない人は、川沿いを避ける",
        body: "12月31日の午後から1月1日の朝まで、ウェストミンスターからテンプルにかけての川沿いと周りの道は規制されます。この時間帯に中心部を移動する予定は入れないほうが安全です。",
      },
    ],
  },
  links: [
    { href: "/events/december", label: "12月のロンドン" },
    { href: "/events/new-years-day-parade", label: "元日のロンドン・パレード" },
    // ロンドン・アイ隣の年越しパーティー(/sightseeing/nye-london-eye-riverside-rooms)は、
    // 2026年の回が未発表なので伏せてある(scripts/unpublish-nye-riverside-rooms-2026-10.ts)。
    // 戻すときはここにも戻す。
    { href: "/sightseeing/london-eye", label: "ロンドン・アイ" },
  ],
  sources: [
    MAYOR_NYE,
    TICKETMASTER_NYE,
    {
      label: "Mayor of London – チケットの規約(持ち込めないもの、2026年)",
      url: "https://www.london.gov.uk/events/londons-new-years-eve-2026/london-new-years-eve-terms-and-conditions",
    },
    {
      label: "Mayor of London – 住民・事業者向けの規制の案内(2026年)",
      url: "https://www.london.gov.uk/events/londons-new-years-eve-2026/london-new-years-eve-2026-information-businesses-and-residents",
    },
    {
      label: "TfL – 2026年の年末年始の運行(2026年12月1日)",
      url: "https://tfl-newsroom.prgloo.com/news/tfl-ready-to-keep-london-moving-throughout-the-festive-season",
    },
  ],
};
