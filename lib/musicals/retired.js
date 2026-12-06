// lib/musicals/retired.js
//
// 終演した作品を検索に出さないかの判定。
//
// CommonJS の .js で書いてある。作品ページ(noindex)と
// next-sitemap.config.js(sitemap から外す)が同じ判定を使う必要があり、
// あちらは CJS なので TS を読めない。lib/musicals/song-pages.js と同じ理由。

/**
 * 終演しているが、再演の初日が決まっている作品。
 *
 * 初日の日付は lib/musicals/runs.ts が持つ(開幕前の知らせを出すため)。
 * isOnShow が false の作品に runs.ts で opens を足したら、ここにも slug を足す。
 * 足さないと、開幕を待って検索する人がいる時期に作品ページが noindex になる。
 * 初日を過ぎて isOnShow を true に戻したら、ここからは消してよい。
 */
const UPCOMING_REVIVALS = [
  // 2027-03-23 再演の初日(runs.ts)
  "death-note-the-musical",
];

/**
 * 作品ページを noindex にして sitemap から外すか。
 *
 * 2026-12-06 の SEO 監査で決めた。終演した作品のページは上演を探す
 * 検索にはもう答えられず、6作品の90日の表示は合わせて2(MJ の69位)、
 * URL 検査では5本が「検出・未登録」、1本が「未認識」だった。Google が読む順番を
 * 上演中の作品へ寄せるため、検索からは外す。
 * ページは残す(サイト内のリンクから来る人と、思い出して探す人のため)。
 *
 * isOnShow は千秋楽を重ねたあとの値(utils/actions/musicals.ts の
 * withRunStatus)を渡す。sitemap 側は DB の値しか見ないので、千秋楽を
 * 過ぎてから DB を倒すまでの間は、ページだけ先に noindex になる。
 *
 * @param {string} slug
 * @param {boolean} isOnShow
 * @returns {boolean}
 */
function isRetiredMusical(slug, isOnShow) {
  return !isOnShow && !UPCOMING_REVIVALS.includes(slug);
}

module.exports = {
  UPCOMING_REVIVALS,
  isRetiredMusical,
};
