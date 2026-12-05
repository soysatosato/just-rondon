import FeatureSeriesNav from "@/components/features/FeatureSeriesNav";

/**
 * クリスマス特集の中を行き来する帯。並べるページは登録表(lib/features.js)の
 * クリスマスの tabs。
 */
export type SeriesPage = "hub" | "lights" | "markets" | "rinks" | "shows" | "days";

export default function ChristmasSeriesNav({
  current,
  className,
}: {
  current: SeriesPage;
  className?: string;
}) {
  return <FeatureSeriesNav feature="christmas" current={current} className={className} />;
}
