import type { ComponentProps } from "react";
import SafeIsland from "@/components/shared/SafeIsland";
import PageCommentSectionClient from "./PageCommentSectionClient";

export type { PageCommentReply, PageCommentItem } from "./PageCommentSectionClient";
/**
 * 実体は PageCommentSectionClient.tsx。ここは SafeIsland で包むための入口で、
 * 呼び出し側の import はそのまま使える。Google の描画で JS の分割ファイルが
 * 読めなかったとき、この部品だけを外してページは残す(components/shared/SafeIsland.tsx)。
 */
export default function PageCommentSection(props: ComponentProps<typeof PageCommentSectionClient>) {
  return (
    <SafeIsland>
      <PageCommentSectionClient {...props} />
    </SafeIsland>
  );
}
