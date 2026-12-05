import FeatureHero from "@/components/features/FeatureHero";

/**
 * クリスマス特集の見出しの帯。中身は季節の特集で共通の FeatureHero
 * (components/features)で、ここは色を「christmas」に決めるだけ。
 * 冬の夜空と雪、電球のガーランドは以前のまま。
 */
export default function ChristmasHero(
  props: Omit<React.ComponentProps<typeof FeatureHero>, "theme">,
) {
  return <FeatureHero theme="christmas" {...props} />;
}
