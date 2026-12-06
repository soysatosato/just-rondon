import type { ComponentProps } from "react";
import SafeIsland from "@/components/shared/SafeIsland";
import InstagramEmbedClient from "./InstagramEmbedClient";

/**
 * 実体は InstagramEmbedClient.tsx。ここは SafeIsland で包むための入口で、
 * 呼び出し側の import はそのまま使える。Google の描画で JS の分割ファイルが
 * 読めなかったとき、この部品だけを外してページは残す(components/shared/SafeIsland.tsx)。
 */
export default function InstagramEmbed(props: ComponentProps<typeof InstagramEmbedClient>) {
  return (
    <SafeIsland>
      <InstagramEmbedClient {...props} />
    </SafeIsland>
  );
}
