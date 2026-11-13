import type { Metadata } from "next";

/**
 * サイトのオリジン。環境変数にはしない。
 *
 * 本番オリジンは1つしかなく(next.config.mjs の apex→www リダイレクトで強制済み)、
 * 環境変数にすると Vercel 側で未設定・スペルミスがあった場合に
 * 全ページの canonical が「ビルドエラー無しで」壊れる。
 * これは実際に過去 /attractions/ の取り違えで起きた失敗と同じクラスの事故なので、
 * git 管理・型チェック・grep 可能なリテラルで持つ。
 */
export const SITE_URL = "https://www.just-rondon.com";
export const SITE_NAME = "ジャスト・ロンドン";
export const TWITTER_HANDLE = "@just_rondon";

/**
 * 運営者のペンネーム。読み物の署名と、実務ページの「確認」に出す。
 * 誰がどう作っているかは /about の「運営者」「編集方針」に書く。
 * 本人が確かめた事実のほかに経歴を足さない(AdSense 監査で創作の体験談が
 * 問題になった)。審判所の記録(/jobs/service-charges/case-story)には
 * 付けない。記録とペンネームが結びつくと本名にたどり着けてしまうため。
 */
export const AUTHOR_NAME = "Sato Hitosaji";
export const AUTHOR_PATH = "/about#operator";

/** 読み物の構造化データの author。発行者はサイト(Organization)のまま。 */
export const AUTHOR_JSONLD = {
  "@type": "Person",
  name: AUTHOR_NAME,
  url: `${SITE_URL}${AUTHOR_PATH}`,
};

/**
 * OG画像のデフォルト。自前の画像を持たないページすべてがこれを指す。
 *
 * 以前は /logo.png(810x630ではなく810x665)だった。1.91:1 でないので
 * X や LINE ではほぼ正方形に切られ、どのページを共有しても「サイトの
 * アイコンだけ」のカードになっていた。app/metadata.ts が 1200x630 と
 * 申告していたのも実寸と食い違っていた。
 *
 * 中身は scripts/render-default-og.tsx が書き出す。ここだけ動的ルートに
 * しないのは、落ちたときにサイト中の共有カードが同時に画像を失うため。
 *
 * SVG は Facebook / X / LINE / Slack のいずれもレンダリングできないため、
 * og:image / twitter:image に logo.svg を使ってはいけない(favicon 用途では可)。
 */
export const DEFAULT_OG_IMAGE = "/og/default.png";

/** サイト内パス(先頭スラッシュ)を絶対URLにする。 */
export function absoluteUrl(path: string): string {
  if (!path.startsWith("/")) return `${SITE_URL}/${path}`;
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/** 画像URLを絶対化する。Supabase等の外部URLはそのまま通す。 */
export function absoluteImage(url: string): string {
  return /^https?:\/\//.test(url) ? url : absoluteUrl(url);
}

/**
 * インデックスさせるページの robots 指定。
 *
 * max-image-preview:large は Google Discover の掲載条件。これが無いと
 * Discover は大きな画像のカードを出さず、小さなサムネイル扱いになる
 * (大きな画像のカードのほうがクリックされやすい、と Google 自身が書いている)。
 * 画像は幅1200px以上が前提で、読み物の主画像は create-column.ts 等で
 * それを満たすよう登録時に検査している。
 *
 * Next はページ側の robots でレイアウト側を丸ごと置き換えるので、
 * app/metadata.ts に書くだけでは buildPageMetadata を通るページに届かない。
 * index: true を書く場所はすべてこれを使うこと。
 */
export const INDEXABLE_ROBOTS = {
  index: true,
  follow: true,
  "max-image-preview": "large",
} as const satisfies NonNullable<Metadata["robots"]>;

/**
 * 検索結果に出したくないユーティリティページ用の metadata。
 *
 * robots.txt の Disallow だけでは足りない。クロールを止めると Google は
 * ページ内の noindex を読めず、外部リンクがあれば URL だけがインデックスされる
 * (「robots.txt によりブロックされましたが登録されました」)。
 * noindex を効かせたいページは robots.txt 側の Disallow から外し、
 * こちらで宣言すること。
 *
 * canonical と OG は意図的に付けない。インデックスさせないページに
 * 正規URLを宣言する意味がなく、SNS カードも不要なため。
 */
export function noindexMetadata(title: string): Metadata {
  return {
    title: `${title} | ${SITE_NAME}`,
    robots: { index: false, follow: true },
  };
}

/**
 * DB の summary 等の本文から meta description を作る。
 *
 * description はランキング要因ではないが、検索結果のスニペットとして
 * そのまま出るのでクリック率を左右する。ページごとに違う具体的な中身を
 * 出すのが目的で、テンプレート文言に名前だけ差し込んだものは
 * 「どのページも同じことしか書いていない」スニペットになり効かない。
 *
 * 日本語の検索結果で表示されるのは概ね全角120文字までで、
 * 上限で機械的に切ると文の途中で壊れる。句点まで戻して文単位で収める。
 */
export function truncateDescription(text: string, maxLength = 120): string {
  const normalised = text.replace(/\s+/g, " ").trim();
  if (normalised.length <= maxLength) return normalised;

  const head = normalised.slice(0, maxLength);
  const lastStop = head.lastIndexOf("。");
  // 句点が全く無い(1文が長い)場合だけ、素直に切って続きがあることを示す。
  return lastStop > 0 ? head.slice(0, lastStop + 1) : `${head}…`;
}

/**
 * 日本語の検索結果でタイトルとして読める上限。全角34文字程度で切られる。
 */
export const TITLE_MAX_LENGTH = 34;

/**
 * 「スポット名＋キーワードのサフィックス」型のタイトルを、読める長さに収める。
 *
 * DB 由来の名前は「ワーナー・ブラザーズ スタジオツアー ロンドン」のように
 * カタカナ表記で20文字を超えるものが多く、固定のサフィックスを付けると
 * 実際に検索されている「見どころ」「所要時間」がそろって表示範囲の外へ落ちる。
 * suffixes は長い順に渡し、収まるいちばん長いものを選ぶ。
 *
 * どのサフィックスも収まらない場合は、名前だけを返してサフィックスを諦める。
 * 短いものを無理に付けると「〜の見どころ・所要時」のように語尾が欠けた
 * タイトルが検索結果に出てしまい、名前だけを出すより明らかに印象が悪い。
 */
export function fitTitle(
  name: string,
  suffixes: string[],
  /**
   * 長さの測り方。既定は文字数。
   *
   * 名前がほぼ全角のページ(観光地・美術館・演目)は文字数で合っている。
   * 半角の名前が並ぶページだけ displayWidth を渡す。
   */
  measure: (text: string) => number = (text) => text.length
): string {
  const fitting = suffixes.find(
    (suffix) => measure(name) + measure(suffix) <= TITLE_MAX_LENGTH
  );
  return fitting ? `${name}${fitting}` : name;
}

/**
 * 検索結果での表示幅。ASCIIを半角(0.5文字)として数える。
 *
 * "Hiden - Japanese Curry Cafe" のように半角だけで27文字ある名前は、
 * 文字数で測ると上限の34に足りず、実際には収まるサフィックスまで
 * 落としてしまう。表示されるのは全角換算で約14文字ぶんしかない。
 */
export function displayWidth(text: string): number {
  let width = 0;
  for (const char of text) {
    width += char.charCodeAt(0) < 0x100 ? 0.5 : 1;
  }
  return width;
}

export type OgImageInput =
  | string
  | { url: string; width?: number; height?: number; alt?: string };

export type PageMetadataInput = {
  /**
   * 実ルートのパス(先頭スラッシュ)。canonical / og:url をここから導出する。
   * canonical を直接受け取らないのは、実URLと別の値を書ける余地を無くすため。
   */
  path: string;
  title: string;
  /**
   * SNSカード(og:title / twitter:title)だけ別の文言にしたいときに渡す。
   *
   * 検索結果のタイトルは「chuffed の意味 ｜ …」のように検索語を先頭へ寄せると
   * 効くが、その接頭辞はタイムライン上では邪魔にしかならない。
   * 検索とSNSで最適な文言が食い違うページだけ、こちらで分ける。既定は title。
   */
  ogTitle?: string;
  description: string;
  keywords?: string | string[];
  images?: OgImageInput[];
  /**
   * X の twitter:image だけ別の画像にしたいときに渡す。既定は images。
   *
   * 写真のある読み物は、og:image を文字の無い写真(Google の Discover と
   * 検索結果の画像向け)にし、X には見出しを大きく組んだ共有カードを残す。
   * X は twitter:image があればそちらを使い、LINE と Facebook は og:image を使う。
   */
  twitterImages?: OgImageInput[];
  type?: "website" | "article";
  /** true で noindex。follow は残すのでリンク先のクロールは続く。 */
  noindex?: boolean;
  siteName?: string;
  /** false でタイトルにサイト名サフィックスを付けない(トップページ用)。 */
  titleSuffix?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  /** ページ本文の言語。og:locale と html の lang 相当。既定は日本語。 */
  locale?: "ja" | "en";
  /**
   * hreflang 用の対訳ページ。{ ja: "/foo", en: "/en/foo" } の形で渡す。
   * 相互に指し合っていないと Google は代替として扱わないので、
   * 対訳を持つページでは「自分自身を含めて」全言語分を渡すこと。
   */
  languages?: Partial<Record<"ja" | "en", string>>;
};

const OG_LOCALES: Record<"ja" | "en", string> = {
  ja: "ja_JP",
  en: "en_GB",
};

function normaliseImage(image: OgImageInput) {
  if (typeof image === "string") {
    return { url: absoluteImage(image) };
  }
  return {
    url: absoluteImage(image.url),
    ...(image.width ? { width: image.width } : {}),
    ...(image.height ? { height: image.height } : {}),
    ...(image.alt ? { alt: image.alt } : {}),
  };
}

/**
 * ページ metadata の単一の組み立て口。
 * canonical・og:url・OG画像・Twitterカードを path から一貫して導出する。
 */
export function buildPageMetadata({
  path,
  title,
  ogTitle,
  description,
  keywords,
  images,
  twitterImages,
  type = "website",
  noindex = false,
  siteName = SITE_NAME,
  titleSuffix = true,
  publishedTime,
  modifiedTime,
  locale = "ja",
  languages,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const socialTitle = ogTitle ?? title;
  // x-default は日本語版を指す。サイトの既定言語であり、全ページ揃っているのはこちらだけ。
  const hreflang = languages
    ? Object.fromEntries([
        ...Object.entries(languages).map(([lang, p]) => [lang, absoluteUrl(p)]),
        ...(languages.ja ? [["x-default", absoluteUrl(languages.ja)]] : []),
      ])
    : undefined;
  const ogImages = (
    images?.length
      ? images
      : [
          {
            url: DEFAULT_OG_IMAGE,
            width: 1200,
            height: 630,
            alt: SITE_NAME,
          },
        ]
  ).map(normaliseImage);

  return {
    title: titleSuffix ? `${title} | ${SITE_NAME}` : title,
    description,
    ...(keywords ? { keywords } : {}),
    robots: noindex ? { index: false, follow: true } : INDEXABLE_ROBOTS,
    alternates: {
      canonical: url,
      ...(hreflang ? { languages: hreflang } : {}),
    },
    openGraph: {
      type,
      title: socialTitle,
      description,
      url,
      siteName,
      locale: OG_LOCALES[locale],
      images: ogImages,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: (twitterImages?.length
        ? twitterImages.map(normaliseImage)
        : ogImages
      ).map((i) => i.url),
      // X運用を一旦停止中のため site/creator は非表示
      // site: TWITTER_HANDLE,
      // creator: TWITTER_HANDLE,
    },
  };
}
