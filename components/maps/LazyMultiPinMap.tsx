import type { ComponentProps } from "react";
import SafeIsland from "@/components/shared/SafeIsland";
import LazyMultiPinMapClient from "./LazyMultiPinMapClient";

export type { MapPin } from "./LazyMultiPinMapClient";
/**
 * 実体は LazyMultiPinMapClient.tsx。ここは SafeIsland で包むための入口で、
 * 呼び出し側の import はそのまま使える。Google の描画で JS の分割ファイルが
 * 読めなかったとき、この部品だけを外してページは残す(components/shared/SafeIsland.tsx)。
 */
export default function LazyMultiPinMap(props: ComponentProps<typeof LazyMultiPinMapClient>) {
  return (
    <SafeIsland>
      <LazyMultiPinMapClient {...props} />
    </SafeIsland>
  );
}
