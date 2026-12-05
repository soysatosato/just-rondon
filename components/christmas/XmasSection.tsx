import FeatureSection from "@/components/features/FeatureSection";

export { Bauble } from "@/components/features/FeatureSection";

/**
 * クリスマス特集の節。中身は季節の特集で共通の FeatureSection で、
 * 見出しの番号はオーナメント(吊り下げの球)になる。
 */
export default function XmasSection(
  props: Omit<React.ComponentProps<typeof FeatureSection>, "theme">,
) {
  return <FeatureSection theme="christmas" {...props} />;
}
