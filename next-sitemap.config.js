const { PrismaClient } = require("@prisma/client");
const { hasSongList } = require("./lib/musicals/song-pages");
const { hasArtworkList } = require("./lib/museums/artwork-list");
const {
  attractionSlugForMuseum,
  museumSlugForAttraction,
} = require("./lib/museum-attraction-pairs");
const { MASTERPIECE_PATHS } = require("./lib/masterpieces/indexable");
const {
  unwrittenMonthPaths,
  writtenMonthPaths,
} = require("./lib/london-months/written-months");
const { featureSitemapPaths } = require("./lib/features");
const { isRetiredMusical } = require("./lib/musicals/retired");
const prisma = new PrismaClient();

/**
 * URL ごとの最終更新日(sitemap の lastmod)。
 *
 * 以前は全URLにビルドした時刻を入れていた。Google は lastmod を
 * 「一貫して正確なときだけ」使うので、全部が同じ時刻では何も伝わらず、
 * 季節の特集や週報を直しても再クロールの手がかりにならなかった。
 *
 * 本当の更新日を DB から言えるものだけ入れ、言えないものには出さない。
 * 読み物・週報・月次号の各ページは app/sitemap-articles.xml/route.ts が
 * 自分の lastmod つきで出す(下の exclude を参照)。コードに本文がある
 * ガイドは日付を持たないので出さない。
 *
 * スポット・美術館・ミュージカルの詳細ページにも出す。2026-11 の時点で、
 * 8〜9月に Next.js 既定のエラー画面として読まれたページ(正規URLが外部の
 * カジノ等になったもの)や、7月の 4xx のままのページを Google が7〜9月から
 * 一度も読み直しておらず、lastmod が無いので直したことも伝わっていなかった。
 *
 * ただしこの3つの表の updatedAt は、閲覧の加算が Prisma の update を
 * 通っていたため、本番に修正(2c0c390)が入る 2026-10-22 までは「最後に
 * 読まれた時刻」で動いていた。それより前の値は本文を直した日と言えないので、
 * VIEW_SAFE_SINCE より後の値だけを使い、それ以前のままの行には出さない。
 * 加算の対象外だったブランド・お土産・劇場の updatedAt は最初から正しい。
 *
 * transform は自動収集分(generateStaticParams 由来)と additionalPaths の
 * 両方から呼ばれるので、表は最初の呼び出しで1回だけ引く。
 */
const VIEW_SAFE_SINCE = new Date("2026-10-22T00:00:00Z");

/**
 * 観光側と美術館側の2ページを /museums の1本にまとめた日(fc3b56d)。
 * 統合した館のページはこの日に中身が大きく変わったが、Museum の行は
 * 触っていないので updatedAt には表れない。
 */
const MUSEUM_PAIRS_MERGED_AT = new Date("2026-10-29T00:00:00Z");

/** いちばん新しい日付。since より後のものが無ければ undefined。 */
function latestAfter(since, dates) {
  let latest;
  for (const d of dates) {
    if (d && d > since && (!latest || d > latest)) latest = d;
  }
  return latest;
}

let lastmodsPromise;
function loadLastmods() {
  if (!lastmodsPromise) {
    lastmodsPromise = (async () => {
      const lastmods = new Map();
      const set = (path, date) => {
        if (date) lastmods.set(path, date.toISOString());
      };
      const updated = { select: { updatedAt: true } };

      const [latestBrief, attractions, museums, musicals, theatres, brands, souvenirs] =
        await Promise.all([
          prisma.weeklyBrief.findFirst({
            where: { published: true },
            select: { updatedAt: true },
            orderBy: { weekStart: "desc" },
          }),
          prisma.attraction.findMany({
            select: { slug: true, updatedAt: true, stories: updated },
          }),
          prisma.museum.findMany({ select: { slug: true, updatedAt: true } }),
          prisma.musical.findMany({ select: { slug: true, updatedAt: true } }),
          prisma.theatre.findMany({ select: { slug: true, updatedAt: true } }),
          prisma.brand.findMany({
            select: {
              slug: true,
              updatedAt: true,
              items: updated,
              images: updated,
              stores: updated,
              faqs: updated,
            },
          }),
          prisma.souvenir.findMany({
            select: { slug: true, updatedAt: true, picks: updated, faqs: updated },
          }),
        ]);

      if (latestBrief) set("/events", latestBrief.updatedAt);

      const dates = (rows) => rows.map((r) => r.updatedAt);

      // 観光スポット。読み物(AttractionStory)は別の表なので一緒に見る。
      // 美術館と組の館は /museums 側に出す(下)。
      const attractionDates = new Map();
      for (const a of attractions) {
        attractionDates.set(a.slug, [a.updatedAt, ...dates(a.stories)]);
      }
      for (const a of attractions) {
        if (museumSlugForAttraction(a.slug)) continue;
        set(
          `/sightseeing/${a.slug}`,
          latestAfter(VIEW_SAFE_SINCE, attractionDates.get(a.slug)),
        );
      }

      // 美術館。組の館は観光側の行(読み物・料金・所要時間)もこのページに出る。
      for (const m of museums) {
        const pairSlug = attractionSlugForMuseum(m.slug);
        const pairDates = pairSlug
          ? [MUSEUM_PAIRS_MERGED_AT, ...(attractionDates.get(pairSlug) ?? [])]
          : [];
        set(
          `/museums/${m.slug}`,
          latestAfter(VIEW_SAFE_SINCE, [m.updatedAt, ...pairDates]),
        );
      }

      for (const m of musicals) {
        const date = latestAfter(VIEW_SAFE_SINCE, [m.updatedAt]);
        set(`/musicals/${m.slug}`, date);
        set(`/musicals/${m.slug}/story`, date);
      }

      // 以下は閲覧の加算を受けていない表なので、日付をそのまま使う。
      const always = new Date(0);
      for (const t of theatres) {
        set(`/musicals/theatres/${t.slug}`, latestAfter(always, [t.updatedAt]));
      }
      for (const b of brands) {
        set(
          `/brands/${b.slug}`,
          latestAfter(always, [
            b.updatedAt,
            ...dates(b.items),
            ...dates(b.images),
            ...dates(b.stores),
            ...dates(b.faqs),
          ]),
        );
      }
      for (const s of souvenirs) {
        set(
          `/souvenirs/${s.slug}`,
          latestAfter(always, [s.updatedAt, ...dates(s.picks), ...dates(s.faqs)]),
        );
      }

      return lastmods;
    })();
  }
  return lastmodsPromise;
}

/** 作品はあるが、一覧を独立したページとして出さない館の /artworks。 */
async function thinArtworkListPaths() {
  const museums = await prisma.museum.findMany({
    where: { artworks: { some: {} } },
    select: { slug: true, _count: { select: { artworks: true } } },
  });
  return museums
    .filter((m) => !hasArtworkList(m._count.artworks))
    .map((m) => `/museums/${m.slug}/artworks`);
}

/**
 * 終演して再演の予定もない作品のページ(noindex。lib/musicals/retired.js)。
 * DB の isOnShow だけで判定する。千秋楽(lib/musicals/runs.ts)は TS なので
 * 読めず、DB を倒すまではページだけが先に noindex になる。
 */
async function retiredMusicalPaths() {
  const musicals = await prisma.musical.findMany({
    where: { isOnShow: false },
    select: { slug: true },
  });
  return musicals
    .filter((m) => isRetiredMusical(m.slug, false))
    .map((m) => `/musicals/${m.slug}`);
}

/** @type {import('next-sitemap').IConfig} */
/**
 * public/robots.txt と public/sitemap*.xml は postbuild でここから生成される。
 * public/ 側を直接編集しても毎回上書きされるので、変更は必ずこのファイルで行う。
 */
module.exports = {
  siteUrl: "https://www.just-rondon.com",
  generateRobotsTxt: true,
  // 関数にしているのは、作品数で決まる除外(末尾)を DB から引くため。
  exclude: async () => [
    "/api/*",
    // SNS共有カードの生成ルート。画像を返すだけでページではない。
    // robots.txt では Disallow にしない(Twitterbot 等が og:image を
    // 取りに来られなくなるため)ので、sitemap 側だけで外す。
    "/og/*",
    // 「カレンダーに追加」の .ics。ページではなく、応答にも noindex を付けている。
    "/calendar/*",
    // ログイン関連。スタンプ帳とアカウント管理は人ごとに中身が違い、
    // ログイン画面と登録画面は検索から入っても意味が無い。
    // 4つとも noindexMetadata 済み。
    "/stamps",
    "/account",
    "/sign-in",
    "/sign-in/*",
    "/sign-up",
    "/sign-up/*",
    "/jobs/service-charges/dashboard",
    "/jobs/service-charges/dashboard/*",
    "/jobs/service-charges/survey",
    "/jobs/service-charges/thanks",
    "/en/jobs/service-charges/survey",
    "/en/jobs/service-charges/thanks",
    "/contact/confirm",
    "/jobs/service-charges/consult/confirm",
    // 運営者専用(lib/admin.ts)。運営者以外には404を返す。
    "/admin",
    "/admin/*",
    "/tweets",
    // Instagram のプロフィールから来る人のための一覧(noindex)。検索から
    // 入るページではない。
    "/ig",
    // サイト内検索の結果ページ(noindex)。中身が問い合わせごとに変わる。
    "/search",
    // ★ next-sitemap は additionalPaths とは別に、generateStaticParams で
    //   ビルド時に生成したページを prerender-manifest から全部拾ってくる。
    //   この exclude が効くのはその自動収集分だけで、additionalPaths には効かない。
    //
    //   店舗ページは全店 noindex だが、一覧から辿る人のために全店を
    //   事前生成しているので、ここで外さないと sitemap に載る。
    "/jobs/service-charges/stores/*",
    // 曲詳細は本文が歌詞で、公開中も noindex。SONGS_PUBLISHED を true に
    // 戻すと108曲ぶん事前生成されるので、同じ理由でここで外す。
    "/musicals/*/songs/*",
    // 「◯月のロンドン」のうち本文をまだ書いていない月。ページは noindex。
    // 12か月とも事前生成しているので、ここで外さないと自動収集で載る。
    ...unwrittenMonthPaths(),
    // 「ロンドンの街」は伏せてあり、ハブも記事も noindex。静的なページと
    // 事前生成した記事が自動収集で載っていた。
    "/reading/areas",
    "/reading/areas/*",
    // 公開の時刻が決まっているものは app/sitemap-articles.xml/route.ts が
    // 1時間ごとに作り直して出す。ここ(ビルド時)で出すと、予約した記事が
    // 次のデプロイまで載らないうえ、二重に載る。
    // /british-english/scenes はこの型に当たってしまうので staticPages に書く。
    "/column/*",
    "/british-english/*",
    "/modern-britain/*",
    "/events/week/*",
    "/changes/*",
    // その sitemap 自体。静的なルートとして自動収集に拾われる。
    "/sitemap-articles.xml",
    // 作品が数点しかない館の作品一覧(noindex。lib/museums/artwork-list.js)。
    // 作品のある館の一覧はすべて事前生成されるので、ここで外さないと載る。
    ...(await thinArtworkListPaths()),
    // 終演した作品のページ。作品ページはすべて事前生成されるので、
    // ここと additionalPaths の両方で外す。
    ...(await retiredMusicalPaths()),
  ],
  robotsTxtOptions: {
    // 索引(sitemap.xml)と robots.txt の両方に足される(next-sitemap 4 の仕様)。
    additionalSitemaps: ["https://www.just-rondon.com/sitemap-articles.xml"],
    policies: [
      {
        userAgent: "*",
        allow: "/",
        // Disallow は /api/ だけに絞る。
        //
        // 上の exclude で sitemap から外したユーティリティページ
        // (/jobs/service-charges/dashboard|survey|thanks,
        //  /contact/confirm) は、各ページが lib/seo.ts の noindexMetadata で
        // noindex を宣言している。ここで Disallow するとクロールが止まり
        // その noindex を読めなくなるため、外部リンク経由で
        // 「robots.txt によりブロックされましたがインデックスに登録されました」
        // になる。noindex を効かせるにはクロールさせる必要がある。
        //
        // /api/ は HTML を返さず noindex を載せられないので Disallow で止める。
        disallow: ["/api/"],
      },
    ],
  },
  // 一覧ページの絞り込みはクライアント側で完結し、URLパラメータを持たない。
  // ブロック対象のクエリ付きURLはもう生成されない。
  // sitemapSize: 5000, // ページ数が多い場合に分割

  /**
   * 既定のままだと全URLが priority 0.7 / changefreq daily で並び、
   * 「どれも同じ重要度で毎日更新される」という実態と違う申告になる。
   * 階層の深さと更新頻度に合わせて出し分ける。
   *
   * priority はサイト内の相対値でしかない(Google への順位の要求ではない)ので、
   * トップを 1.0 として下に向かって落とすだけでよい。
   */
  transform: async (config, path) => {
    const depth = path.split("/").filter(Boolean).length;

    // イベント・コラム・時事論考・イギリス英語は追加・更新が続く。ガイド類は書き上げたら滅多に変わらない。
    const isFresh = /^\/(events|changes|reading|column|modern-britain|british-english)(\/|$)/.test(path);

    let priority;
    if (path === "/") priority = 1.0;
    else if (depth === 1) priority = 0.9; // /sightseeing, /museums, /visa, /jobs …
    else if (depth === 2) priority = 0.8; // 各ガイド・詳細ページ
    else priority = 0.6; // それ以下(章ページ、作品ページなど)

    // 更新日が言えないURLは undefined のまま返し、<lastmod> を出さない
    // (表の作り方は上の loadLastmods)。
    const lastmods = await loadLastmods();

    return {
      loc: path,
      changefreq: isFresh ? "weekly" : "monthly",
      priority,
      lastmod: lastmods.get(path),
      alternateRefs: config.alternateRefs ?? [],
    };
  },

  additionalPaths: async (config) => {
    const paths = [];
    const staticPages = [
      // 読者が自分で組む旅行プラン。サイトの中心に置いている道具なので
      // 区分の一覧より先に出す。共有リンク(?spots=)はクライアントでしか
      // 読まないので、生えるURLはこの1本だけ。
      "/plan",
      // 旅の準備の索引(ETA・宿・交通・予算・トラブル)。
      "/travel",
      "/museums",
      "/museums/banksy-artworks",
      "/museums/all-museums",
      "/museums/best-10-museums",
      "/museums/best-museums-for-kids",
      // 「体験する」ハブ。musicals/restaurants/shopping/brands/souvenirs を束ねる。
      "/things-to-do",
      "/musicals",
      // 観劇ガイド。並びは components/musicals/guides/guides.ts の
      // guides と一致させること。
      "/musicals/west-end-tickets",
      "/musicals/pre-theatre-dining",
      "/musicals/west-end-etiquette",
      "/musicals/first-time-theatre",
      "/musicals/shows-without-english",
      "/musicals/theatre-with-kids",
      "/musicals/christmas-shows",
      // 劇場ガイドのハブ。各劇場ページ(/musicals/theatres/<slug>)は
      // DB 由来なので下の additionalPaths が出す。
      "/musicals/theatres",
      // "/news",
      // "/chatboard",
      // "/chatboard/create",
      // "/matome",
      "/contact",
      "/about",
      "/privacy",
      "/events",
      "/events/calendar",
      // 季節の特集(一覧・各ハブ・ハブの下の子ページ)。登録表 lib/features.js から。
      // イルミネーションのように特集の外に住む子ページは、それぞれの区分の並びにある。
      ...featureSitemapPaths(),
      // 年中行事ガイド。並びは lib/annual-events/index.ts の GUIDES と
      // 一致させること(このファイルは CJS なので TS を読めない)。
      "/events/guides",
      "/events/bonfire-night",
      "/events/new-years-eve-fireworks",
      "/events/new-years-day-parade",
      // 月次号「今月変わったロンドン」のハブ。各号は下の additionalPaths が出す。
      "/changes",
      // 「英国を読む」ハブ。column/modern-britain/history/british-english を束ねる。
      // /reading/areas は伏せてあるので載せない(導線なし・noindex)。
      "/reading",
      "/column",
      "/modern-britain",
      "/british-english",
      // 場面別の索引。上の exclude の "/british-english/*" で自動収集から
      // 外れるので、ここに書く(記事は app/sitemap-articles.xml が出す)。
      "/british-english/scenes",
      // イギリス史。/history をハブとする全10章。並びは
      // components/history/chapters.ts の historyChapters と一致させること
      // (このファイルは CJS なので TS を読めない)。
      "/history",
      "/history/roman-britain",
      "/history/anglo-saxons-vikings",
      "/history/norman-conquest",
      "/history/tudors",
      "/history/civil-war",
      "/history/union-and-empire",
      "/history/industrial-revolution",
      "/history/world-wars",
      "/history/postwar",
      "/history/modern-britain",
      // Beyond London。/beyond-london をハブとする13本
      // (移動の実務1本＋日帰り圏7本＋週末1泊圏4本＋パリ)。並びは
      // components/beyond-london/destinations.ts の beyondDestinations と
      // 一致させること(このファイルは CJS なので TS を読めない)。
      "/beyond-london",
      "/beyond-london/britrail-pass",
      "/beyond-london/windsor",
      "/beyond-london/oxford",
      "/beyond-london/cambridge",
      "/beyond-london/bath-stonehenge",
      "/beyond-london/cotswolds",
      "/beyond-london/brighton",
      "/beyond-london/canterbury",
      "/beyond-london/york",
      "/beyond-london/edinburgh",
      "/beyond-london/lake-district",
      "/beyond-london/penzance",
      "/beyond-london/paris",
      "/souvenirs",
      "/brands",
      "/shopping",
      "/shopping/markets",
      "/shopping/department-stores",
      "/shopping/shopping-streets",
      "/shopping/bicester-village",
      "/shopping/vat-refund",
      "/restaurants",
      // レストラン/パブのガイド。料理ページ(/restaurants/<dish>)はDB由来で
      // 下の additionalPaths が出すので、静的なガイドだけここに書く。
      // 並びは components/restaurants/guides/guides.ts の
      // restaurantGuides と一致させること。
      "/restaurants/must-visit",
      "/restaurants/pub-etiquette",
      "/sightseeing",
      "/sightseeing/all",
      // 入場無料スポットの一覧。/sightseeing/all の「無料」絞り込みは
      // クライアント側でURLを持たないので、検索の受け皿はこの静的URL。
      "/sightseeing/free",
      // 曜日で探す(lib/sightseeing/open-days.ts)。日曜と月曜の2本だけ。
      "/sightseeing/open/sunday",
      "/sightseeing/open/monday",
      // 旅行ガイド。並びは components/sightseeing/guides/guides.ts の
      // travelGuides と一致させること。
      "/sightseeing/eta-uk-visa-guide",
      "/sightseeing/itinerary",
      // モデルコースの分岐版。並びは
      // components/sightseeing/guides/itinerary-variants.ts の
      // itineraryVariants と一致させること。
      "/sightseeing/itinerary/rainy-day",
      "/sightseeing/itinerary/with-kids",
      "/sightseeing/itinerary/layover",
      "/sightseeing/hotels",
      "/sightseeing/transport",
      "/sightseeing/budget",
      "/sightseeing/passes",
      "/sightseeing/tipping-and-payment",
      "/sightseeing/travel-tips",
      "/sightseeing/step-free",
      // 交通ガイド。/sightseeing/transport をハブとする10本。
      // 並びは components/sightseeing/transport/guides.ts の
      // transportGuides と一致させること。
      "/sightseeing/transport/fares",
      "/sightseeing/transport/airports",
      "/sightseeing/transport/national-rail",
      "/sightseeing/transport/tube",
      "/sightseeing/transport/bus",
      "/sightseeing/transport/cycling",
      "/sightseeing/transport/taxi",
      "/sightseeing/transport/travelcard",
      "/sightseeing/transport/own-bike",
      "/sightseeing/transport/car",
      "/sightseeing/areas",
      // エリアガイド。/sightseeing/areas をハブとする7本。
      // 並びは components/sightseeing/areas/areas.ts の
      // areaGuides と一致させること。
      "/sightseeing/areas/westminster",
      "/sightseeing/areas/soho",
      "/sightseeing/areas/south-kensington",
      "/sightseeing/areas/southbank",
      "/sightseeing/areas/city",
      "/sightseeing/areas/shoreditch",
      "/sightseeing/areas/greenwich",
      "/sightseeing/harry-potter",
      // ロケ地巡り。作品ページはDBではなく
      // app/(with-ads)/sightseeing/film-locations/data.ts の filmWorks なので、
      // 作品を足したらここにも1行足すこと(このファイルはCJSでTSを読めない)。
      "/sightseeing/film-locations",
      "/sightseeing/film-locations/sherlock",
      "/sightseeing/film-locations/bridgerton",
      "/sightseeing/film-locations/downton-abbey",
      "/sightseeing/film-locations/paddington",
      "/sightseeing/film-locations/james-bond",
      "/sightseeing/film-locations/love-actually",
      // ブループラーク巡り。エリアページもDBではなく
      // app/(with-ads)/sightseeing/blue-plaques/data.ts の plaqueAreas なので、
      // エリアを足したらここにも1行足すこと。
      "/sightseeing/blue-plaques",
      "/sightseeing/blue-plaques/marylebone-fitzrovia",
      "/sightseeing/blue-plaques/chelsea",
      "/sightseeing/blue-plaques/westminster-st-jamess",
      "/sightseeing/blue-plaques/st-johns-wood",
      "/sightseeing/kids-free-activities",
      "/sightseeing/must-see",
      "/sightseeing/royal-london",
      "/sightseeing/christmas-markets",
      "/sightseeing/christmas-lights",
      "/sightseeing/stadium-tours",
      "/sightseeing/football",
      // ロンドンの試合日程(lib/football/fixtures.ts)。ガイド記事ではない。
      "/sightseeing/football/fixtures",
      // プレミアリーグ観戦ガイド。/sightseeing/football をハブとする12本。
      // 並びは components/sightseeing/football/guides.ts の
      // footballGuides と一致させること。
      "/sightseeing/football/tickets",
      "/sightseeing/football/resale-warning",
      "/sightseeing/football/planning",
      "/sightseeing/football/matchday",
      "/sightseeing/football/getting-there",
      "/sightseeing/football/etiquette",
      "/sightseeing/football/which-club",
      "/sightseeing/football/stadiums",
      "/sightseeing/football/north-london-derby",
      "/sightseeing/football/pub-watching",
      "/sightseeing/football/lower-leagues",
      "/sightseeing/football/stadium-tours",
      "/sightseeing/thames-cruise",
      // 「住む・働く」ハブ。visa/housing/money/health/food/jobs/social/trouble を束ねる。
      "/living",
      // ビザガイド。並びは components/visa/guides/guides.ts の
      // visaGuides と一致させること。ETA は本体が /sightseeing 側にあるため
      // 上の旅行ガイドの並びに含まれており、ここには出さない。
      "/visa",
      "/visa/uk-visa-guide",
      "/visa/youth-mobility-scheme",
      "/visa/skilled-worker",
      "/visa/global-talent",
      "/visa/student",
      "/visa/family",
      "/visa/after-arrival",
      // 住まい探しガイド。並びは components/housing/guides/guides.ts の
      // housingGuides と一致させること。
      "/housing",
      "/housing/rightmove-zoopla-openrent",
      "/housing/spareroom",
      "/housing/japanese-listings",
      "/housing/tenancy-types",
      "/housing/deposits-and-fees",
      "/housing/referencing",
      "/housing/where-to-live",
      "/housing/viewing",
      "/housing/noise",
      "/housing/moving-out",
      // 食費節約ガイド。並びは components/food/guides/guides.ts の
      // foodGuides と一致させること。
      "/food",
      "/food/meal-deal",
      "/food/loyalty-cards",
      "/food/discount-timing",
      "/food/apps-and-coupons",
      "/food/where-to-buy",
      "/food/long-stay",
      // 医療・NHSガイド。並びは components/health/guides/guides.ts の
      // healthGuides と一致させること。
      "/health",
      "/health/gp-registration",
      "/health/ihs-and-entitlement",
      "/health/when-you-are-ill",
      "/health/pharmacy-and-prescriptions",
      "/health/dentist-and-optician",
      "/health/prescription-costs",
      // トラブル対応ガイド。並びは components/trouble/guides/guides.ts の
      // troubleGuides と一致させること。
      "/trouble",
      "/trouble/pickpocket",
      "/trouble/lost-passport",
      "/trouble/lost-property",
      "/trouble/stalking-harassment",
      "/trouble/scams",
      "/trouble/police-report",
      "/trouble/insurance-claim",
      "/trouble/embassy",
      // 出会い・人間関係ガイド。並びは components/social/guides/guides.ts の
      // socialGuides と一致させること。全9本で完結。
      "/social",
      "/social/how-brits-make-friends",
      "/social/where-to-meet-people",
      "/social/keeping-friendships",
      "/social/dating-apps",
      "/social/dating-culture",
      "/social/dating-safety",
      "/social/where-japanese-gather",
      "/social/japanese-events",
      "/social/community-distance",
      // お金・銀行ガイド。並びは components/money/guides/guides.ts の
      // moneyGuides と一致させること。
      "/money",
      "/money/opening-an-account",
      "/money/passing-the-checks",
      "/money/choosing-a-bank",
      "/money/sending-money-from-japan",
      "/money/national-insurance-number",
      // 手取り計算機。moneyGuides(記事)ではなく独立したページなので、ここに別に書く。
      "/money/salary-calculator",
      // 光熱費・生活の契約ガイド。並びは components/bills/guides/guides.ts の
      // billsGuides と一致させること。
      "/bills",
      "/bills/bills-included",
      "/bills/council-tax",
      "/bills/energy",
      "/bills/water",
      "/bills/tv-licence",
      "/bills/broadband",
      "/bills/mobile",
      "/jobs",
      "/jobs/minimum-wage",
      "/jobs/employment-contract",
      "/jobs/visa-and-work",
      "/jobs/workplace-harassment",
      "/jobs/workplace-pension",
      "/jobs/service-charges",
      // 店舗別サービスチャージの一覧。各店舗ページ(/stores/<slug>)は
      // 全店 noindex なので出さない(上の exclude)。店名で探す人はここで受ける。
      "/jobs/service-charges/stores",
      "/jobs/service-charges/case-story",
      "/jobs/service-charges/case-story/background",
      "/jobs/service-charges/case-story/acas-early-conciliation",
      "/jobs/service-charges/case-story/et1-filing",
      "/jobs/service-charges/case-story/tribunal-correspondence",
      "/jobs/service-charges/case-story/default-judgment",
      "/jobs/service-charges/case-story/high-court-enforcement",
      "/jobs/service-charges/case-story/check-your-service-charge",
      "/jobs/service-charges/case-story/how-to-file-a-claim",
      "/jobs/service-charges/case-story/resources-and-links",
      // 当事者の記録から案内する相談フォーム。日本語だけなので /en 版は無い
      // (下の caseStoryPages の対象にならないよう case-story の外に置いている)。
      "/jobs/service-charges/consult",
      "/",
    ];
    for (const p of staticPages) {
      paths.push(await config.transform(config, p));
    }

    // 裁判体験談は日英で1:1に対応している。日本語版に /en を足したものが英語版のURL。
    // components/jobs/case-story/chapters.ts に章を足したら、上の staticPages と
    // ここの両方に反映されるので、章の追加はこの1リストの編集だけで済む。
    const caseStoryPages = staticPages.filter((p) =>
      p.startsWith("/jobs/service-charges/case-story")
    );
    for (const p of caseStoryPages) {
      paths.push(await config.transform(config, `/en${p}`));
    }

    const museums = await prisma.museum.findMany({
      select: { slug: true, _count: { select: { artworks: true } } },
    });

    for (const m of museums) {
      paths.push(await config.transform(config, `/museums/${m.slug}`));
      // 作品一覧は作品が1件以上ある館にだけ生える(それ以外は 404)。
      // 数点しかない館の一覧は noindex なので載せない。判定はページ側と同じ
      // lib/museums/artwork-list.js。
      if (hasArtworkList(m._count.artworks)) {
        paths.push(
          await config.transform(config, `/museums/${m.slug}/artworks`)
        );
      }
      // 作品詳細(/artworks/{id})は sitemap に出さない。DB から機械的に量産され、
      // 1件あたりの固有本文が数百字しかないページが 490 件あり、
      // sitemap 全体の 4 割を占めて記事コンテンツの評価を薄めていた。
      // ページ側で noindex を宣言済み。一覧からは辿れるので回遊導線は残る。
    }
    // 例外は本文を書いた名作ページ(展示状況・行き方・出典つき)。ページ側でも
    // 同じ一覧(lib/masterpieces/indexable.js)を読んで検索に載せている。
    for (const p of MASTERPIECE_PATHS) {
      paths.push(await config.transform(config, p));
    }
    const musicals = await prisma.musical.findMany({
      select: {
        slug: true,
        isOnShow: true,
        _count: { select: { songs: true } },
      },
    });

    // あらすじ専用ページ(/musicals/<slug>/story)を持つ作品。
    //
    // 全作品には生えない。人が原稿を書いた作品だけが
    // components/musicals/stories/stories.ts の登録簿に載り、
    // 未登録の slug は 404 になる(dynamicParams = false)。
    // ここに書いていない slug を sitemap に出すと 404 を申告することに
    // なるので、あちらへ足したらこの配列にも同じ slug を足すこと
    // (このファイルは CJS なので TS を読めない)。
    const musicalStorySlugs = [
      "les-miserables",
      "wicked",
      "disneys-the-lion-king",
      "phantom-of-the-opera",
    ];

    for (const mu of musicals) {
      // 終演した作品(上の exclude と同じ判定)。その下の曲一覧・story も出さない。
      if (isRetiredMusical(mu.slug, mu.isOnShow)) continue;
      paths.push(await config.transform(config, `/musicals/${mu.slug}`));
      // 曲一覧を出すかは lib/musicals/song-pages.js が決める。
      // SONGS_PUBLISHED が false の間は全作品で出さない(ページも 404)。
      if (hasSongList(mu._count.songs)) {
        paths.push(
          await config.transform(config, `/musicals/${mu.slug}/songs`)
        );
      }
      if (musicalStorySlugs.includes(mu.slug)) {
        paths.push(
          await config.transform(config, `/musicals/${mu.slug}/story`)
        );
      }
      // 曲詳細(/songs/{id})は sitemap に出さない。ページの大半を占める歌詞が
      // 第三者の著作物のため。公開中もページ側で noindex を宣言している。
    }
    // 劇場ページ。ハブ(/musicals/theatres)は上の staticPages 側にある。
    const theatres = await prisma.theatre.findMany({ select: { slug: true } });
    for (const t of theatres) {
      paths.push(await config.transform(config, `/musicals/theatres/${t.slug}`));
    }

    // isPublished で絞る。伏せたスポットの詳細ページは描画されないため、
    // 絞らないと sitemap が 404 か redirect のURLを申告することになる。
    // 実際、会期の終わった2件と観光パス4件がこれに当たっていた。
    const attractions = await prisma.attraction.findMany({
      where: { isPublished: true },
      select: { slug: true },
    });

    for (const a of attractions) {
      // 美術館と対になる館は /museums 側の1ページにまとめ、観光側の URL は
      // 転送している(lib/museum-attraction-pairs.js)。美術館のページは
      // 事前生成から自動で載るので、ここでは観光側の旧 URL を出さない。
      if (museumSlugForAttraction(a.slug)) continue;
      paths.push(await config.transform(config, `/sightseeing/${a.slug}`));
    }

    // 週次ダイジェストの号と月次号「今月変わったロンドン」は
    // app/sitemap-articles.xml/route.ts が出す。

    // 月別ページ「◯月のロンドン」。URL は年の無い月名だけ(/events/december)。
    // 載せるのは本文を書き終えた月だけ(lib/london-months/written-months.js)。
    for (const p of writtenMonthPaths()) {
      paths.push(await config.transform(config, p));
    }

    // 料理ページ。/restaurants ハブ自体は上の staticPages 側にある。
    // 店のページ(/restaurants/<店>)はここでは足さない。公開基準
    // (lib/restaurants/shop.ts の meetsShopPageStandard)を満たす店だけが
    // generateStaticParams に入り、自動収集の側で sitemap に載る。
    // ここで DB から全店を足すと、基準を満たさない(404の)店まで載ってしまう。
    const dishes = await prisma.dish.findMany({ select: { slug: true } });
    for (const d of dishes) {
      paths.push(await config.transform(config, `/restaurants/${d.slug}`));
    }

    // ブランドページ。/brands ハブ自体は上の staticPages 側にある。
    const brands = await prisma.brand.findMany({ select: { slug: true } });
    for (const b of brands) {
      paths.push(await config.transform(config, `/brands/${b.slug}`));
    }

    // お土産ページ。/souvenirs ハブ自体は上の staticPages 側にある。
    const souvenirs = await prisma.souvenir.findMany({ select: { slug: true } });
    for (const s of souvenirs) {
      paths.push(await config.transform(config, `/souvenirs/${s.slug}`));
    }

    // 読み物(コラム・いまのイギリス・イギリス英語)の記事は予約公開なので、
    // ビルド時ではなく app/sitemap-articles.xml/route.ts が1時間ごとに出す。

    // for (const n of news) {
    //   paths.push(await config.transform(config, `/news/${n.id}`));
    // }

    // const posts = await prisma.post.findMany({
    //   select: { id: true },
    // });

    // for (const p of posts) {
    //   paths.push(await config.transform(config, `/chatboard/${p.id}`));
    // }

    // const reddits = await prisma.reddit.findMany({
    //   select: { id: true },
    // });

    // for (const rddt of reddits) {
    //   paths.push(await config.transform(config, `/matome/${rddt.id}`));
    // }

    return paths;
  },
};
