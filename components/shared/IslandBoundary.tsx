"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { usePathname } from "next/navigation";

type Props = {
  children: ReactNode;
  fallback: ReactNode;
};

/**
 * SafeIsland の中身。落ちた部品の代わりに fallback を出す。
 *
 * 別のページへ移ったら一度だけ描き直す。読み込みの失敗はたいてい一時的で、
 * ナビのようにレイアウトに居続ける部品が、1回の失敗でずっと消えたままに
 * ならないようにするため。
 */
export default function IslandBoundary({ children, fallback }: Props) {
  const pathname = usePathname();
  return (
    <Boundary resetKey={pathname} fallback={fallback}>
      {children}
    </Boundary>
  );
}

class Boundary extends Component<
  Props & { resetKey: string | null },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // 握りつぶすと原因が追えないので、コンソールには残す。
    console.error("[SafeIsland] 部品の描画に失敗したため外しました", error, info.componentStack);
  }

  componentDidUpdate(prev: { resetKey: string | null }) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
