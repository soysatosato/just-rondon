"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { markTweetPosted, markTweetRejected } from "@/utils/actions/tweets";

type Props = {
  id: string;
  body: string;
  category: string;
  createdAt: string;
  /** 貼ってある記事がまだ公開されていないときの注意。 */
  notice?: string;
};

/** 本文を入れた状態で X の投稿画面を開く URL。API は使わないので費用はかからない。 */
function composeUrl(body: string) {
  return `https://x.com/intent/tweet?text=${encodeURIComponent(body)}`;
}

export default function TweetDraftCard({ id, body, category, createdAt, notice }: Props) {
  const [copied, setCopied] = useState(false);
  // 投稿画面を開いただけでは投稿したか分からないので、投稿済みにはせず、
  // 次に押すボタンを目立たせるだけにする。
  const [opened, setOpened] = useState(false);
  const [confirmingReject, setConfirmingReject] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function handleCopy() {
    await navigator.clipboard.writeText(body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleMarkPosted() {
    startTransition(() => markTweetPosted(id));
  }

  function handleReject() {
    if (!confirmingReject) {
      setConfirmingReject(true);
      return;
    }
    startTransition(() => markTweetRejected(id));
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <Badge variant="secondary">{category}</Badge>
        <span className="text-xs text-muted-foreground">{createdAt}</span>
      </CardHeader>
      <CardContent>
        {notice && (
          <p className="mb-3 rounded-md border border-warning-border bg-warning-surface px-3 py-2 text-xs text-warning-foreground">
            {notice}
          </p>
        )}
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{body}</p>
        <p className="mt-2 text-right text-xs text-muted-foreground">
          {body.length} / 140
        </p>
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        {/* 記事の公開前は出さない。いま投稿するとリンク先が404になる。 */}
        {!notice && (
          <Button asChild size="sm" variant={opened ? "outline" : "default"}>
            <a
              href={composeUrl(body)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpened(true)}
            >
              Xで開く
            </a>
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={handleCopy}>
          {copied ? "コピーしました" : "コピー"}
        </Button>
        <Button
          size="sm"
          variant={opened ? "default" : "outline"}
          disabled={isPending}
          onClick={handleMarkPosted}
        >
          投稿済みにする
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto text-destructive hover:text-destructive"
          disabled={isPending}
          onClick={handleReject}
          onBlur={() => setConfirmingReject(false)}
        >
          {confirmingReject ? "本当に不採用にする？" : "不採用"}
        </Button>
      </CardFooter>
    </Card>
  );
}
