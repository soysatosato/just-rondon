import type { Metadata } from "next";
import Link from "next/link";

import { buildPageMetadata, SITE_URL } from "@/lib/seo";
import { londonDate } from "@/lib/publish-schedule";
import { hubOgImage } from "@/lib/og-hubs";
import { addDays, formatDay, formatFullDate, seasonYear, type SeasonSource } from "@/lib/christmas";
import { NEW_YEAR_CHECKED, UK_POST_SOURCES, nengaFor, printFor, ukPostFor } from "@/lib/new-year";
import { SIGHTSEEING_PUBLISHER } from "@/components/sightseeing/jsonld";
import AdSenseUnit from "@/components/ads/AdSenseUnit";
import { AD_SLOTS } from "@/lib/adsense";
import Breadcrumbs from "@/components/navigation/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbListJsonLd } from "@/components/navigation/tree";
import GuideSectionNav from "@/components/guides/GuideSectionNav";
import FeatureHero from "@/components/features/FeatureHero";
import FeatureSection from "@/components/features/FeatureSection";
import FeatureSeriesNav from "@/components/features/FeatureSeriesNav";
import { cn } from "@/lib/utils";

/**
 * イギリスから日本へ年賀状を送る(/events/new-year/nengajo)。お正月特集の子ページ。
 *
 * 読み手は、イギリスに住んでいる人と、年末年始をイギリスで過ごす人。
 * 最初に決めることは「元日に届けたいか」で、答えによって出し方が分かれる。
 *   元日に届けたい → 日本の中で投函してもらう(日本郵便の年賀状の扱いは国内のもの)
 *   着いた日でよい → イギリスから Royal Mail で出す
 *
 * 年ごとの事実(受付開始日・元日に届く差出日・はがきの値段・投函代行の料金・
 * Royal Mail の料金と日数)は lib/new-year が出典つきで持つ。2027年用で日付が
 * 変わった(12月15日→20日、25日→27日)ので、前の年の日付を本文に直書きしないこと。
 *
 * Royal Mail がクリスマス向けに出す日本宛ての推奨最終投函日は、公式の日付を
 * 読めていない(2026-12-23)。日付は書かず、調べ方を書く。
 */
export const revalidate = 60 * 60;

const PATH = "/events/new-year/nengajo";
const TITLE = "イギリスから日本へ年賀状を送る";

/** 投函代行を使える商品の案内。寒中見舞いは1月の注文だけ使える。 */
const PRINT_POSTING_SOURCE: SeasonSource = {
  label: "郵便局のプリントサービス – おうちポスト(投函代行)",
  url: "https://print.shop.post.japanpost.jp/guide/atena5",
};

export async function generateMetadata(): Promise<Metadata> {
  const newYear = seasonYear(londonDate(new Date())) + 1;
  return buildPageMetadata({
    path: PATH,
    title: `イギリスから日本へ年賀状を送る${newYear}｜元日に届く期限・出し方・宛名`,
    description:
      "イギリスから出した年賀状は、元日にそろえて配られず、日本に着いた日に届きます。元日に届けるなら日本で投函してもらう(日本郵便の受付と期限)、イギリスから出すなら Royal Mail の出し方と宛名の書き方。期限の早見表つき。",
    keywords: [
      "イギリス 年賀状",
      "イギリスから日本 年賀状",
      "海外から 年賀状 元日",
      "ロンドン 年賀状",
      "年賀状 海外 いつまで",
    ],
    images: [hubOgImage("nengajo")],
    type: "article",
  });
}

function Sources({ sources, checkedAt }: { sources: SeasonSource[]; checkedAt?: string }) {
  return (
    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
      出典:{" "}
      {sources.map((source, i) => (
        <span key={source.url}>
          {i > 0 && "、"}
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link underline underline-offset-2"
          >
            {source.label}
          </a>
        </span>
      ))}
      {checkedAt && `(${formatFullDate(checkedAt)}確認)`}
    </p>
  );
}

function Card({
  title,
  children,
  sources,
  checkedAt,
}: {
  title: string;
  children: React.ReactNode;
  sources?: SeasonSource[];
  checkedAt?: string;
}) {
  return (
    <li className="card-box p-4">
      <p className="text-sm font-bold text-foreground">{title}</p>
      <div className="mt-1 space-y-1.5 text-sm leading-relaxed text-body">
        {children}
      </div>
      {sources && sources.length > 0 && <Sources sources={sources} checkedAt={checkedAt} />}
    </li>
  );
}

const yen = (value: number) => `${value.toLocaleString("ja-JP")}円`;
const pounds = (value: number) => `£${value.toFixed(2)}`;

export default function NengajoPage() {
  const today = londonDate(new Date());
  const season = seasonYear(today);
  const newYear = season + 1;
  const nenga = nengaFor(season);
  const print = printFor(season);
  const ukPost = ukPostFor(season);
  const uk = UK_POST_SOURCES;

  const sections = [
    { id: "choose", navLabel: "どちらで出すか" },
    { id: "japan", navLabel: "日本で投函" },
    { id: "uk", navLabel: "イギリスから" },
    { id: "timeline", navLabel: "期限の早見" },
    { id: "late", navLabel: "間に合わないとき" },
    { id: "basis", navLabel: "基準と出典" },
  ];
  const n = (id: string) => sections.findIndex((s) => s.id === id) + 1;

  const glance = nenga
    ? [
        { label: "元日に届けるには", value: `日本で${formatDay(nenga.postBy)}までに投函`, sub: `日本郵便の${newYear}年用の案内` },
        { label: "イギリスから出すと", value: "着いた日に配達", sub: "元日にそろえる扱いは日本国内だけ" },
        { label: "日本の受付開始", value: formatDay(nenga.acceptFrom), sub: "これより前に出すと年内に届く" },
        { label: "三が日の配達", value: "元日と1月3日", sub: "1月2日は年賀状の配達がない" },
      ]
    : [];

  /**
   * 期限の早見。日付はどれも日本の日付(日本郵便の案内)。松の内だけは
   * 地域の習わしで、郵便の決まりではない。
   */
  const timeline = nenga
    ? [
        {
          date: nenga.acceptFrom,
          label: "日本で年賀状の受け付けが始まる",
          note: `${formatDay(addDays(nenga.acceptFrom, -1))}までに日本で出した年賀状は、ふつうの郵便として年内に届く。`,
        },
        {
          date: nenga.postBy,
          label: "日本で、元日に届けるための投函の目安",
          note: "投函代行を頼むときは、この日までに投函されるかを確かめる。",
        },
        { date: nenga.deliveryDays[0], label: "元日。年賀状が配達される" },
        { date: `${newYear}-01-02`, label: "年賀状の配達はない" },
        ...nenga.deliveryDays.slice(1).map((date) => ({ date, label: "年賀状が配達される" })),
        {
          date: `${newYear}-01-07`,
          label: "松の内の終わり(関東など)",
          note: "これを過ぎて届くなら、寒中見舞いにする。松の内を1月15日までとする地域もある。",
        },
        { date: nenga.saleTo, label: "年賀はがきの販売が終わる" },
      ]
    : [];

  const sources = new Map<string, SeasonSource>();
  for (const source of [
    ...(nenga?.sources ?? []),
    ...(print?.sources ?? []),
    ...(ukPost?.sources ?? []),
    ...Object.values(uk),
  ]) {
    sources.set(source.url, source);
  }

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}${PATH}#article`,
    headline: `${TITLE}(${newYear}年用)`,
    description:
      "イギリスから日本へ年賀状を送るときの、元日に届く期限と出し方、Royal Mail での出し方と宛名の書き方。",
    inLanguage: "ja",
    mainEntityOfPage: `${SITE_URL}${PATH}`,
    dateModified: `${NEW_YEAR_CHECKED}T12:00:00Z`,
    author: SIGHTSEEING_PUBLISHER,
    publisher: SIGHTSEEING_PUBLISHER,
  };

  return (
    <div
      data-page-main
      className="mx-auto max-w-4xl pb-10 pt-4 text-foreground sm:px-4"
    >
      <JsonLd data={breadcrumbListJsonLd({ path: "/events/new-year", current: TITLE, currentHref: PATH })} />
      <JsonLd data={articleJsonLd} />

      <Breadcrumbs path="/events/new-year" current={TITLE} className="mb-5" />

      <FeatureHero
        theme="new-year"
        compact
        eyebrow={`NENGAJO ${newYear}`}
        title={TITLE}
        lead={
          <p>
            イギリスから出した年賀状は、元日にそろえて配られず、日本に着いた日に届きます。元日に届けたいなら日本で投函してもらい、着いた日でよければイギリスから出します。どちらの出し方も、期限と手順をまとめました。
          </p>
        }
      >
        {glance.length > 0 && (
          <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {glance.map((item) => (
              <div key={item.label} className="rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
                <dt className="text-xs font-semibold text-amber-300">{item.label}</dt>
                <dd className="mt-1 text-base font-bold leading-snug tabular-nums text-white">{item.value}</dd>
                <dd className="mt-0.5 text-xs leading-snug text-white/75">{item.sub}</dd>
              </div>
            ))}
          </dl>
        )}
      </FeatureHero>

      <FeatureSeriesNav feature="new-year" current="nengajo" className="mt-4" />

      <div className="mt-10">
        <GuideSectionNav sections={sections} />

        <FeatureSection
          theme="new-year"
          n={n("choose")}
          id="choose"
          title="まず、どちらで出すかを決める"
          lead="決め手は「元日に届けたいかどうか」です。日本郵便が年賀状を元日にそろえて配るのは、日本の郵便局やポストで受け付けたものだけです。"
        >
          <div className="overflow-x-auto card-panel">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <thead className="bg-neutral-50 text-xs text-body dark:bg-neutral-800/60">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold" />
                  <th scope="col" className="px-4 py-3 font-semibold">日本で投函してもらう</th>
                  <th scope="col" className="px-4 py-3 font-semibold">イギリスから出す</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  ["届く日", "元日(期限までに投函すれば)", "日本に着いた日"],
                  [
                    "期限",
                    nenga ? `日本で${formatDay(nenga.postBy)}までに投函` : "日本で12月下旬の投函の目安まで",
                    `年内に着かせるなら、Royal Mail のクリスマスの日本宛ての日付まで${
                      ukPost ? `。松の内(1月7日)までなら、${formatDay(ukPost.matsunouchiBy)}の投函が目安` : ""
                    }`,
                  ],
                  ["方法", "ネットの年賀状印刷の投函代行、または家族や友人", "郵便局(Post Office)で切手を買ってポストへ"],
                  ...(ukPost
                    ? [["着くまで", "国内の配達", `日本まで${ukPost.days}が目安`]]
                    : []),
                  ["はがき", nenga ? `日本の年賀はがき(1枚${yen(nenga.cardPrice)})` : "日本の年賀はがき", "好きなカード。日本の年賀はがきも使える(切手を足す)"],
                  ["手書き", "投函代行は印刷のあとそのまま投函されるので、手書きの一言は入らない", "全部手書きで出せる"],
                ].map(([label, a, b]) => (
                  <tr key={label}>
                    <th scope="row" className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-muted-foreground">
                      {label}
                    </th>
                    <td className="px-4 py-3 leading-relaxed">{a}</td>
                    <td className="px-4 py-3 leading-relaxed">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-body">
            日本郵便が出している年賀状の受付開始日と元日に届く期限は、日本国内で差し出す年賀状についての案内です。日本郵便は、日本から海外に出す年賀状について、海外には元日の配達のような扱いがなく、ふつうの郵便物と同じになると案内しています。逆向きのイギリスから日本へ出す年賀状も、国際郵便として届いた日に配達されると考えてください。
          </p>
          <Sources
            sources={[
              ...(nenga?.sources ?? []),
              {
                label: "日本郵便 – 海外宛てにクリスマスメール及び年賀状をお出しになる方へ",
                url: "https://www.post.japanpost.jp/int/information/2012/1116_01.html",
              },
            ]}
            checkedAt={nenga?.checkedAt}
          />
        </FeatureSection>

        <FeatureSection
          theme="new-year"
          n={n("japan")}
          id="japan"
          title="元日に届けたい: 日本で投函してもらう"
          lead={
            nenga
              ? `${newYear}年用の年賀状は、日本で${formatDay(nenga.acceptFrom)}から受け付け、${formatDay(nenga.postBy)}までに出せば元日に届きます(日本郵便)。去年までの「12月15日から、25日まで」から変わりました。投函は日本の日付です。`
              : "日本で、日本郵便の案内する期限までに投函してもらいます。"
          }
        >
          <ul className="space-y-3">
            {print && (
              <Card
                title="ネットの年賀状印刷の投函代行を使う"
                sources={print.sources}
                checkedAt={print.checkedAt}
              >
                <p>
                  日本郵便のネット印刷「郵便局のプリントサービス」は、年賀状を印刷し、宛名を刷って、日本のポストに投函するところまで頼めます(投函代行)。民間の年賀状印刷にも、同じように投函まで頼めるところがあります。
                </p>
                <p>
                  料金は、デザインの印刷代に加えて、宛名印刷が基本料金{yen(print.baseFee)}と1枚{yen(print.perAddress)}(税込)、はがき代が1枚{nenga ? yen(nenga.cardPrice) : "分"}かかります。
                </p>
                <p>{print.postingNote}</p>
                <p>
                  支払いは{print.payments.join("、")}。宛名印刷を使うには会員登録(日本郵便の ゆうID)が要ります。海外から注文できるか、海外の住所や電話番号で登録できるかは、公式の案内に書かれていません。登録の前に確かめてください。
                </p>
              </Card>
            )}
            <Card title="日本の家族や友人に頼む">
              <p>
                日本の年賀はがきは、日本の郵便局で{nenga ? `${formatDay(nenga.saleTo)}まで` : "1月中旬まで"}売っています。文面と宛名を伝えて書いてもらうか、こちらで書いたカードを封筒にまとめて日本へ送り、投函してもらいます。
              </p>
              <p>
                まとめて送るときは、封筒が日本に着くまでの日数を見込んで、
                {nenga ? `${formatDay(nenga.postBy)}` : "期限"}の投函に間に合わせてください。日本へ送る封筒の出し方は、次の節と同じです。
              </p>
              {print && (
                <p>
                  日が迫っているなら、文面だけをネットで印刷し、届け先を家族の住所にして、宛名書きと投函を頼む手もあります。郵便局のプリントサービスでは、{print.shippingNote}
                </p>
              )}
            </Card>
          </ul>
        </FeatureSection>

        <AdSenseUnit slot={AD_SLOTS.inArticle} className="my-10" />

        <FeatureSection
          theme="new-year"
          n={n("uk")}
          id="uk"
          title="着いた日でよい: イギリスから出す"
          lead="Royal Mail の国際郵便(航空便)で出します。はがきでも、カードを封筒に入れても出せます。"
        >
          <ul className="space-y-3">
            <Card
              title="切手を買う"
              sources={ukPost ? ukPost.sources : [uk.royalMailPrices]}
              checkedAt={ukPost?.checkedAt}
            >
              {ukPost ? (
                <p>
                  100gまでの手紙かはがきなら、Royal Mail の International Standard が1通{pounds(ukPost.standardLetter)}です({formatFullDate(ukPost.priceFrom)}からの料金)。郵便局(Post Office)の窓口で「Japan」と宛先を伝えれば、大きさと重さに合った切手を出してくれます。
                </p>
              ) : (
                <p>
                  郵便局(Post Office)の窓口で「Japan」と宛先を伝えれば、大きさと重さに合った料金の切手を出してくれます。料金は Royal Mail の料金表で、国際郵便の手紙・はがきの欄を見てください。
                </p>
              )}
            </Card>
            <Card title="宛名の書き方" sources={[uk.postOfficeInternational]}>
              <p>
                郵便番号を含めて住所を書き、いちばん下の行に英語の大文字で「JAPAN」と書きます。「JP」のような略し方はしません(Post Office の案内)。
              </p>
              <p>
                イギリスの郵便が読むのは国名だけで、日本の中を配るのは日本郵便です。国名より上の、日本の住所と名前は日本語で書いて構いません。差出人として、こちらの住所も書いておきます。
              </p>
            </Card>
            <Card title="日本の年賀はがきを使うとき">
              <p>
                日本の年賀はがきに刷ってある料金({nenga ? yen(nenga.cardPrice) : "日本の料金"})は、日本国内で出すときの郵便料金です。イギリスから出すときは、Royal Mail の国際郵便の切手を別に貼ってください。日本の切手を貼っても、イギリスからは出せません。
              </p>
            </Card>
            <Card title="税関の書類は要らない" sources={[uk.postOfficeInternational]}>
              <p>
                国際郵便でも、手紙と書類には税関の書類(customs form)が要りません。はがきやカードだけなら、そのまま出せます。品物を一緒に入れると書類が要ります。
              </p>
            </Card>
            <Card
              title="いつ出すか"
              sources={[
                ...(ukPost ? [ukPost.daysSource] : []),
                uk.royalMailIncidents,
                uk.royalMailLastPosting,
                uk.postOfficeLastPosting,
              ]}
            >
              {ukPost && (
                <p>
                  Royal Mail は、International Standard が日本に着くまでを{ukPost.days}としています。{ukPost.arrivalNote}
                </p>
              )}
              <p>
                日本に着いた日に配達されるので、年内に届けば年内に、年明けに届けば年明けに届きます。年内に届けたいなら、Royal Mail がクリスマスに間に合う目安として国ごとに出している日本宛ての最終投函日を目安にしてください。Post Office のページでも、国名を選ぶと出ます。
              </p>
              <p>
                年明けに届けばよいなら、松の内(1月7日まで)に着くように出せば、年賀状として受け取ってもらえます。12月は郵便が混むので、どちらも早めに出してください。災害などで日本の一部の地域への郵便が遅れているときは、Royal Mail の国際郵便の遅れの知らせに出ます。
              </p>
            </Card>
          </ul>
        </FeatureSection>

        <FeatureSection
          theme="new-year"
          n={n("timeline")}
          id="timeline"
          title="期限の早見"
          lead="日付は日本の日付です(日本郵便の案内)。イギリスから出す年賀状は、この表の外で、日本に着いた日に配達されます。"
        >
          {timeline.length > 0 ? (
            <>
              <ol className="divide-y divide-border card-panel">
                {timeline.map((row) => {
                  const past = row.date < today;
                  return (
                    <li
                      key={`${row.date}-${row.label}`}
                      className={cn("flex gap-4 px-4 py-3", past && "opacity-60")}
                    >
                      <span className="w-[6.5em] shrink-0 text-sm font-bold tabular-nums text-red-800 dark:text-red-300">
                        {formatDay(row.date)}
                      </span>
                      <span className="min-w-0 text-sm leading-relaxed">
                        <span className="font-semibold">{row.label}</span>
                        {past && <span className="ml-2 text-xs text-neutral-500">(過ぎた)</span>}
                        {"note" in row && row.note && (
                          <span className="block text-body">{row.note}</span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ol>
              {nenga && <Sources sources={nenga.sources} checkedAt={nenga.checkedAt} />}
            </>
          ) : (
            <p className="text-sm text-body">
              {newYear}年用の日本郵便の案内は、まだ確かめていません。
            </p>
          )}
        </FeatureSection>

        <FeatureSection
          theme="new-year"
          n={n("late")}
          id="late"
          title="間に合わないとき"
          lead="松の内(1月7日まで、地域によっては15日まで)を過ぎて届くなら、年賀状ではなく寒中見舞いにします。"
        >
          <ul className="space-y-3">
            <Card
              title="寒中見舞いにする"
              sources={print ? [PRINT_POSTING_SOURCE] : undefined}
              checkedAt={print?.checkedAt}
            >
              <p>
                寒中見舞いは、松の内が明けてから立春(2月4日ごろ)の前までに届ける冬のあいさつです。年賀状を出しそびれたときや、いただいた年賀状への返事が遅れたときにも使えます。「あけましておめでとう」ではなく、寒さの中で相手の体を気づかう言葉にします。
              </p>
              {print && (
                <p>
                  郵便局のプリントサービスでは、1月に注文した寒中見舞いも、宛名を刷って投函するところまで頼めます。
                </p>
              )}
            </Card>
            <Card title="クリスマスカードを送る相手には">
              <p>
                日本の相手にクリスマスカードを送るなら、届けたい日はふつう12月25日より前です。日本には、クリスマスに合わせて配るような扱いはありません。Royal Mail の日本宛てのクリスマスの最終投函日までに出してください。
              </p>
              <p>
                <Link href="/events/christmas/christmas-day#residents" className="text-link underline underline-offset-2">
                  12月25日と年末年始のロンドン(在住者の年末)
                </Link>
              </p>
            </Card>
          </ul>
        </FeatureSection>

        <FeatureSection theme="new-year" n={n("basis")} id="basis" title="基準と出典">
          <div className="space-y-2 text-sm leading-relaxed text-body">
            <p>
              年賀状の受付開始日、元日に届く期限、三が日の配達、年賀はがきの値段と販売期間は、日本郵便の{newYear}年用の発表によります。投函代行の料金と投函日は、郵便局のプリントサービスの公式の案内によります。宛名の書き方と税関の書類は、英国の Post Office の案内によります。
              {ukPost && "イギリスから出すときの料金と日数の目安は、Royal Mail の料金表と日本の案内によります。着く日の目安は、祝日と土日を除いて当サイトで数えたものです。"}
            </p>
            <p>
              Royal Mail がクリスマス向けに出している日本宛ての最終投函日は、公式の日付を確かめられなかったので、調べ方だけを書いています。松の内と寒中見舞いは郵便の決まりではなく、習わしです。
            </p>
            <p className="font-semibold">最終確認: {formatFullDate(NEW_YEAR_CHECKED)}</p>
          </div>
          <details className="mt-4 card-box p-4">
            <summary className="cursor-pointer text-sm font-semibold">出典の一覧({sources.size}件)</summary>
            <ul className="mt-3 space-y-1.5 text-sm">
              {[...sources.values()].map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link underline underline-offset-2"
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
          <ul className="mt-5 flex flex-wrap gap-2">
            {[
              { href: "/events/new-year", label: "ロンドンのお正月特集" },
              { href: "/events/christmas/christmas-day", label: "12月25日と年末年始のロンドン" },
              { href: "/events/features", label: "季節の特集" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex h-9 items-center rounded-full px-3.5 text-sm ring-1 ring-neutral-300 transition hover:ring-red-300 dark:ring-neutral-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </FeatureSection>
      </div>

      <AdSenseUnit slot={AD_SLOTS.articleBottom} className="mt-12" />
    </div>
  );
}
