import type { SeasonItem } from "./types";

/**
 * クリスマスの時期の舞台(/musicals/christmas-shows)。
 *
 * 会期・料金・上演時間は各劇場の公式の案内で確かめたものだけ。演目は
 * 年ごとに替わるので、その年の演目名と配役は editions の notes に書き、
 * summary には毎年変わらない劇場の性格だけを書く(ミュージカルのガイドの
 * 「作品名を本文に直書きしない」と同じ考え方)。
 *
 * 12月25日の公演の有無は、公演日の一覧で確かめられたものだけ christmasDay を
 * 入れる(一覧が読めないものは省き、画面では「25日は未確認」になる)。公演の
 * ない日が一覧で分かるものは closedDates に入れる。
 *
 * 毎年秋にやること: 各劇場の新しい年の演目と会期を確かめ、editions に1件足す。
 */

/**
 * 2026-12-23 に公式の公演日の一覧まで見直したもの。パラディアム(lwtheatres)と
 * ハックニー・エンパイアは403で読めないので、検索エンジンの写しで公式の文面を読んだ。
 * ディケンズの家の芝居は 12-11 で終わったので、11-30 の確認のまま。
 *
 * ロイヤル・バレエとスノーマンのページは、会期を「23 December 2026 - …」のように
 * その日から先の公演の範囲で出す。初日は変わっていないので start は直さないこと。
 */
const CHECKED = "2026-12-23";

export const christmasShows: SeasonItem[] = [
  {
    slug: "palladium-panto",
    kind: "show",
    title: "ロンドン・パラディアムのパント",
    shortTitle: "パラディアムのパント",
    engTitle: "The London Palladium Pantomime",
    summary:
      "ウエスト・エンドの大劇場で、テレビの人気者をそろえて上演する豪華なパント。演目は毎年替わる。2016年に、29年ぶりにこの劇場へパントを呼び戻した。",
    station: "オックスフォード・サーカス駅",
    href: "/musicals/christmas-shows#palladium-panto",
    free: false,
    entry: "有料(座席指定)",
    usualTiming: "例年12月上旬〜1月上旬",
    editions: [
      {
        year: 2026,
        start: "2026-12-05",
        end: "2027-01-10",
        price: "£25〜(手数料£2込み)",
        booking: { status: "公式サイトで購入できる", url: "https://lwtheatres.co.uk/whats-on/cinderella/" },
        notes: [
          "2026年の演目は『シンデレラ』。ドーン・フレンチとジェニファー・ソーンダースが意地悪な姉たちを、ジュリアン・クラリーが妖精の名付け親を演じる。",
        ],
        sources: [
          { label: "LW Theatres – Cinderella", url: "https://lwtheatres.co.uk/whats-on/cinderella/" },
        ],
        checkedAt: CHECKED,
      },
    ],
  },
  {
    slug: "hackney-empire-panto",
    kind: "show",
    title: "ハックニー・エンパイアのパント",
    shortTitle: "ハックニー・エンパイアのパント",
    engTitle: "Hackney Empire Pantomime",
    summary:
      "1901年に開場した東ロンドンの劇場の、昔ながらのパント。客席と舞台の掛け合いを楽しむ、地元の家族連れの冬の行事になっている。",
    station: "ハックニー・セントラル駅(オーバーグラウンド)",
    href: "/musicals/christmas-shows#hackney-empire-panto",
    free: false,
    entry: "有料(座席指定)",
    usualTiming: "例年11月下旬〜12月31日",
    editions: [
      {
        year: 2026,
        start: "2026-11-21",
        end: "2026-12-31",
        price: "£10〜£55(ネットと電話は1枚につき手数料£1.50)",
        booking: {
          status: "公式サイトで購入できる",
          url: "https://www.hackneyempire.co.uk/events/jack-and-the-beanstalk",
        },
        notes: [
          "2026年の演目は『ジャックと豆の木』。劇場の125周年の年で、クライヴ・ロウが演出と、デイム(男性が演じる母親役)を務める。",
          "上演時間は約2時間20分。4歳未満は大人の膝の上で観られる。4歳からは自分の席が要る。",
        ],
        sources: [
          {
            label: "Hackney Empire – Jack and the Beanstalk",
            url: "https://www.hackneyempire.co.uk/events/jack-and-the-beanstalk",
          },
        ],
        checkedAt: CHECKED,
      },
    ],
  },
  {
    slug: "royal-ballet-nutcracker",
    kind: "show",
    title: "ロイヤル・バレエの『くるみ割り人形』",
    shortTitle: "ロイヤル・バレエ『くるみ割り人形』",
    engTitle: "The Nutcracker – The Royal Ballet",
    summary:
      "コヴェント・ガーデンのロイヤル・オペラ・ハウスで、ピーター・ライト版の『くるみ割り人形』を上演する。英国のクリスマスのバレエの定番。",
    station: "コヴェント・ガーデン駅",
    href: "/musicals/christmas-shows#royal-ballet-nutcracker",
    free: false,
    entry: "有料(座席指定)",
    usualTiming: "例年12月上旬〜1月上旬",
    editions: [
      {
        year: 2026,
        start: "2026-12-03",
        end: "2027-01-13",
        price: "£36〜£238",
        christmasDay: "closed",
        // 12月23日の時点で一覧に残っている公演から。それより前の休演日は入れていない。
        closedDates: [
          "2026-12-26",
          "2026-12-27",
          "2026-12-28",
          "2027-01-01",
          "2027-01-03",
          "2027-01-04",
          "2027-01-06",
          "2027-01-09",
          "2027-01-10",
          "2027-01-11",
        ],
        booking: {
          status: "公式サイトで購入できる",
          url: "https://www.rbo.org.uk/production/the-nutcracker-peter-wright",
        },
        notes: [
          "上演時間は休憩を含めて約2時間10分。5歳から。",
          "残りの公演は、12月23日13:30・19:00、24日12:30、29日13:30・19:00、30日19:30、31日14:30、1月2日13:30・19:00、5・7・8・12・13日19:30。",
          "振付のピーター・ライトの生誕100年の年にあたる。",
        ],
        sources: [
          {
            label: "Royal Ballet and Opera – The Nutcracker",
            url: "https://www.rbo.org.uk/production/the-nutcracker-peter-wright",
          },
        ],
        checkedAt: CHECKED,
      },
    ],
    places: [{ spot: "royal-ballet-opera-london", relation: "here" }],
  },
  {
    slug: "enb-nutcracker",
    kind: "show",
    title: "イングリッシュ・ナショナル・バレエの『くるみ割り人形』",
    shortTitle: "ENB『くるみ割り人形』",
    engTitle: "Nutcracker – English National Ballet",
    summary:
      "ロンドン・コロシアムで上演する、2024年に初演された新しい演出の『くるみ割り人形』。チャイコフスキーの曲は劇団のオーケストラが生で演奏する。",
    station: "レスター・スクエア駅、チャリング・クロス駅",
    href: "/musicals/christmas-shows#enb-nutcracker",
    free: false,
    entry: "有料(座席指定)",
    usualTiming: "例年12月中旬〜1月上旬",
    editions: [
      {
        year: 2026,
        start: "2026-12-17",
        end: "2027-01-10",
        christmasDay: "closed",
        closedDates: ["2026-12-21", "2026-12-26", "2027-01-01", "2027-01-04"],
        price: "£27.25〜(手数料込み)。16歳未満は25%引き",
        booking: { status: "公式サイトで購入できる", url: "https://www.ballet.org.uk/production/nutcracker/" },
        notes: [
          "上演時間は休憩20分を含めて約2時間。5歳から。",
          "12月25・26日と1月1日は公演がない。24日と31日は昼の1回だけ。",
        ],
        sources: [
          {
            label: "English National Ballet – Nutcracker",
            url: "https://www.ballet.org.uk/production/nutcracker/",
          },
          {
            label: "London Coliseum – Nutcracker",
            url: "https://londoncoliseum.org/events/nutcracker-2026/",
          },
        ],
        checkedAt: CHECKED,
      },
    ],
  },
  {
    slug: "old-vic-christmas-carol",
    kind: "show",
    title: "オールド・ヴィックの『クリスマス・キャロル』",
    shortTitle: "オールド・ヴィック『クリスマス・キャロル』",
    engTitle: "A Christmas Carol – The Old Vic",
    summary:
      "ディケンズの物語を、ジャック・ソーンの脚色、マシュー・ウォーカスの演出で上演する芝居。2017年から毎冬の定番になっている。",
    station: "ウォータールー駅",
    href: "/musicals/christmas-shows#old-vic-christmas-carol",
    free: false,
    entry: "有料(座席指定)",
    usualTiming: "例年11月中旬〜1月上旬",
    editions: [
      {
        year: 2026,
        start: "2026-11-10",
        end: "2027-01-09",
        price: "£19.50〜£91.50",
        booking: {
          status: "公式サイトで購入できる",
          url: "https://www.oldvictheatre.com/stage/a-christmas-carol-2026/",
        },
        notes: [
          "2026年のスクルージはジャイルズ・テレラ。",
          "11月10〜23日はプレビュー公演、1月1〜9日は安めのオフピークの公演。",
          "上演時間は休憩20分を含めて約2時間。8歳から。",
        ],
        sources: [
          {
            label: "Old Vic – A Christmas Carol",
            url: "https://www.oldvictheatre.com/stage/a-christmas-carol-2026/",
          },
        ],
        checkedAt: CHECKED,
      },
    ],
  },
  {
    slug: "the-snowman",
    kind: "show",
    title: "ピーコック劇場の『スノーマン』",
    shortTitle: "『スノーマン』",
    engTitle: "The Snowman – Peacock Theatre",
    summary:
      "レイモンド・ブリッグズの絵本とアニメで知られる『スノーマン』の舞台。これまでの舞台は、台詞を使わずに踊りと音楽だけで物語を見せてきた。",
    station: "ホルボーン駅",
    href: "/musicals/christmas-shows#the-snowman",
    free: false,
    entry: "有料(座席指定)",
    usualTiming: "例年11月下旬〜1月上旬",
    editions: [
      {
        year: 2026,
        start: "2026-11-21",
        end: "2027-01-03",
        christmasDay: "closed",
        closedDates: [
          "2026-11-23",
          "2026-11-24",
          "2026-11-30",
          "2026-12-01",
          "2026-12-07",
          "2026-12-08",
          "2026-12-14",
          "2026-12-15",
          "2026-12-16",
          "2026-12-17",
          "2026-12-21",
          "2026-12-28",
          "2027-01-01",
        ],
        // 11-30 は「£18〜」。12-14 の公式ページは、残りの公演で「£30〜」と出している。
        price: "£30〜(別に手数料£4)",
        booking: {
          status: "公式サイトで購入できる。23・24日は残りわずかで、26日からの回のほうが空きがある",
          url: "https://www.sadlerswells.com/whats-on/the-snowman-2026/",
        },
        notes: [
          "2026年は新しい演出の初演になる。",
          "上演時間は休憩20分を含めて約1時間40分。年齢の制限はなく、2歳から券が要る。",
          "残りの公演は12月23・24・26・27・29〜31日と1月2・3日。25・28日と1月1日は公演がない。",
        ],
        sources: [
          {
            label: "Sadler's Wells – The Snowman",
            url: "https://www.sadlerswells.com/whats-on/the-snowman-2026/",
          },
        ],
        checkedAt: CHECKED,
      },
    ],
  },
  {
    slug: "dickens-christmas-carol",
    kind: "show",
    title: "ディケンズの家で観る『クリスマス・キャロル』",
    shortTitle: "ディケンズの家の『クリスマス・キャロル』",
    engTitle: "A Christmas Carol performed by Mark & Oliver Dickens",
    summary:
      "ディケンズが『オリヴァー・ツイスト』を書いた家(チャールズ・ディケンズ博物館)の客間で、ディケンズの子孫が演じる1時間の『クリスマス・キャロル』。",
    station: "ラッセル・スクエア駅",
    href: "/musicals/christmas-shows#dickens-christmas-carol",
    free: false,
    entry: "有料(要予約)",
    usualTiming: "例年11〜12月に数回",
    editions: [
      {
        year: 2026,
        start: "2026-11-21",
        end: "2026-12-11",
        onlyDates: ["2026-11-21", "2026-11-26", "2026-12-11"],
        hours: "11月21日(土)15:00、26日(木)17:00、12月11日(金)20:00",
        price: "£29",
        booking: {
          status: "3回とも売り切れ",
          url: "https://dickensmuseum.com/blogs/all-events/a-christmas-carol-dickens-decendents-2026",
        },
        notes: ["マーク・ディケンズとオリヴァー・ディケンズが演じる。上演は60分。"],
        sources: [
          {
            label: "Charles Dickens Museum – A Christmas Carol performed by Mark & Oliver Dickens",
            url: "https://dickensmuseum.com/blogs/all-events/a-christmas-carol-dickens-decendents-2026",
          },
        ],
        checkedAt: "2026-11-30",
      },
    ],
    places: [{ museum: "charles-dickens-museum", relation: "here" }],
  },
];
