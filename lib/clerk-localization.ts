import { jaJP } from "@clerk/localizations";

/**
 * Clerk の画面の日本語(app/layout.tsx の ClerkProvider に渡す)。
 *
 * jaJP をそのまま使うと、サインイン画面の見出しの下に「お帰りなさい！
 * 続行するにはサインインしてください」と出る。スタンプ帳や旅行プランの
 * 保存で初めてこの画面を開いた人にも同じ文言が出て、登録の入口は
 * 最下段の小さな「サインアップ」だけだった(2026-12 の UX 監査)。
 *
 * 初めての人の行き先を見出しの下で言い、最下段の案内も同じ言葉にそろえる。
 * 新しいメールアドレスをこの画面に入れてそのまま登録まで進めるかは
 * 確かめていないので、「同じ画面から始められる」とは書かず、登録の
 * リンクへ案内する。
 */
export const clerkLocalization = {
  ...jaJP,
  signIn: {
    ...jaJP.signIn,
    start: {
      ...jaJP.signIn?.start,
      subtitle: "初めての方は、下の「新規登録」から始められます",
      actionText: "初めての方は",
      actionLink: "新規登録",
    },
  },
} satisfies typeof jaJP;
