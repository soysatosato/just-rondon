import { formatDay } from "./season";
import type { SeasonSource } from "./types";

/**
 * デパートのクリスマスのショーウィンドウ(/sightseeing/christmas-lights#windows)。
 *
 * ロンドンの大きな店は、毎年10月下旬〜11月上旬に、通りに面した窓を
 * クリスマスの飾りに替える。題も中身も毎年替わるので、通りの灯りの会期と
 * 同じく season のシーズンにだけ出す。中身は、各店の発表を伝えた報道
 * (PA と業界紙)で確かめたことだけを書く。公開の日が記事に無い店は
 * revealed を省き、revealedApprox に記事の書き方(「11月上旬」)を入れる。
 *
 * 片付ける日はどの店も発表しない。通りの灯りと同じく、翌年の1月6日を
 * 過ぎたら出さない(season.ts の effectiveEnd と同じ区切り)。
 *
 * 観光スポットのページの季節の帯にも出る(lib/christmas/index.ts の seasonBandFor)。
 *
 * 毎年秋にやること: 10月下旬〜11月上旬に各店の発表を探し、その年の分を足す。
 * 2026年はリバティとハロッズの窓の数が記事に無く、書いていない。
 */

export type ShopWindow = {
  /** ページ内アンカー(#window-<id>)。 */
  id: string;
  store: string;
  /** /sightseeing/<spot> */
  spot: string;
  station: string;
  season: number;
  /** 窓を公開した日 "YYYY-MM-DD"。記事に日付があるときだけ。 */
  revealed?: string;
  /** revealed が無いときの、公開の時期(「11月上旬」)。 */
  revealedApprox?: string;
  /** その年の題。正式な題が無ければ、中身を短く言い表したもの。 */
  theme: string;
  /** 窓に何が並ぶか。2〜3文。 */
  body: string;
  sources: SeasonSource[];
  checkedAt: string;
};

export const SHOP_WINDOWS: ShopWindow[] = [
  {
    id: "selfridges",
    store: "セルフリッジズ",
    spot: "selfridges-london",
    station: "ボンド・ストリート駅、マーブル・アーチ駅",
    season: 2026,
    revealed: "2026-10-22",
    theme: "Christmas And The City",
    body: "サンタクロースが世界の11の街を回る、という筋で窓が続く。メキシコ・シティ、リオデジャネイロ、ラゴス、ニューヨーク、バンコク、香港、東京、コペンハーゲン、ミラノ、パリ、ロンドン。ミラノの食前酒の店、パリの屋根の上、バンコクのトゥクトゥクと、行く先々に立ち寄る。",
    sources: [
      {
        label: "The Irish News(PA)– Selfridges unveils Christmas windows with festive scenes from around the world(2026年10月22日)",
        url: "https://www.irishnews.com/news/uk/selfridges-unveils-christmas-windows-with-festive-scenes-from-around-the-world-NWTHEUN4R5JDHFPLXAYOQ2VUNM",
      },
    ],
    checkedAt: "2026-11-30",
  },
  {
    id: "fortnum-and-mason",
    store: "フォートナム・アンド・メイソン",
    spot: "fortnum-and-mason",
    station: "ピカデリー・サーカス駅、グリーン・パーク駅",
    season: 2026,
    revealed: "2026-10-30",
    theme: "家で迎えるクリスマス",
    body: "ピカデリーに面した7つの窓が、クリスマスを迎える家の1部屋ずつになっている。玄関先に届いたハンパー(詰め合わせの籠)、ごちそうの支度をする台所、夕食の支度が整った食卓と続き、ネズミたちはカランツとクランベリーを駒にしてチェスを指す。杖のひと振りでツリーやろうそくに灯りをともす妖精は、イラストレーターのオラフ・ハジェクが描いた。",
    sources: [
      {
        label: "Retail Gazette – Fortnum & Mason unveils Christmas windows inspired by festive traditions(2026年11月1日)",
        url: "https://www.retailgazette.co.uk/?p=215048",
      },
    ],
    checkedAt: "2026-11-30",
  },
  {
    id: "liberty",
    store: "リバティ",
    spot: "liberty-london",
    station: "オックスフォード・サーカス駅",
    season: 2026,
    revealed: "2026-11-05",
    theme: "The Liberty Christmas Chronicles",
    body: "支度、身づくろい、旅、集まり、ひと休み、そして眠りへ——クリスマスの季節を6つの章に分けてたどる飾りで、通りに面した窓もこの題で飾られる。店の中の吹き抜けには、香りのブランドのディプティックが「魔法の森」を1月3日まで出していて、木で作った高さ5mのツリーに、赤いマフラーと大きなオーナメント、すべり台が付いている。",
    sources: [
      {
        label: "Retail Gazette – Liberty unveils Christmas Chronicles campaign and festive windows(2026年11月6日)",
        url: "https://www.retailgazette.co.uk/blog/2026/11/liberty-unveils-christmas-chronicles-campaign-and-festive-windows/",
      },
    ],
    checkedAt: "2026-11-30",
  },
  {
    id: "harrods",
    store: "ハロッズ",
    spot: "harrods-london",
    station: "ナイツブリッジ駅",
    season: 2026,
    revealedApprox: "11月上旬",
    theme: "Where the Stars Align",
    body: "星空を題にした飾りで、店の正面と窓を、手作りの星600個、金箔4km、電飾500組で飾る。窓には、スキャパレリ、バレンシアガ、グッチ、ボッテガ・ヴェネタ、ヴァレンティノ、ラルフ ローレン、バルマンの品が並ぶ。",
    sources: [
      {
        label: "Retail Times – Harrods unveils Christmas 2026 with Where the Stars Align(2026年11月10日)",
        url: "https://retailtimes.co.uk/harrods-unveils-christmas-2026-with-where-the-stars-align-celebrating-craftmanship-gifting-and-festive-experiences/",
      },
    ],
    checkedAt: "2026-11-30",
  },
];

/** そのシーズンの窓。翌年の1月6日を過ぎたら出さない。 */
export function windowsFor(season: number, today: string): ShopWindow[] {
  if (today > `${season + 1}-01-06`) return [];
  return SHOP_WINDOWS.filter((w) => w.season === season);
}

/** 公開の日を1行で。「10月22日(木)に公開」「11月上旬に公開」。 */
export function revealedLabel(window: ShopWindow): string {
  if (window.revealed) return `${formatDay(window.revealed)}に公開`;
  return window.revealedApprox ? `${window.revealedApprox}に公開` : "公開中";
}
