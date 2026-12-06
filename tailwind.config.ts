import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      /*
        和文の書体を明示する。以前は Tailwind 既定の system-ui 任せで、
        Windows では細く表示される Yu Gothic UI になっていた。

        欧文は各OSのUI書体(Mac/iPhone は SF、Windows は Segoe UI)。
        和文はその後ろから拾われる: Mac/iPhone はヒラギノ、Windows は
        BIZ UDPゴシック(Windows 10 1809 以降に標準で入っている、読みやすさを
        優先した書体)、無ければメイリオ。Android は該当が無く sans-serif
        (Roboto+Noto Sans CJK)になり、従来と同じ。Webフォントは読み込まない
        (和文フォントは数MBあり、表示が遅れる)。
      */
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          '"Hiragino Sans"',
          '"Hiragino Kaku Gothic ProN"',
          '"Noto Sans JP"',
          '"BIZ UDPGothic"',
          "Meiryo",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        /* 本文中のリンクの色。text-blue-600 を直書きしていた箇所の置き換え。 */
        link: "hsl(var(--link))",
        /*
          長い段落の文字色。見出しと強調は foreground、補足は
          muted-foreground、地の文はこれ。以前は neutral-700〜950 の直書きが
          5通りあった(2026-12 の UI 監査)。
        */
        body: "hsl(var(--body))",
        /*
          状態の色。注意書きの枠(地・枠線・文字)と、印や記号の色(DEFAULT)。
          区分ごとの色(観光は緑など)には使わない。
            bg-warning-surface border-warning-border text-warning-foreground
        */
        warning: {
          DEFAULT: "hsl(var(--warning))",
          surface: "hsl(var(--warning-surface))",
          border: "hsl(var(--warning-border))",
          foreground: "hsl(var(--warning-foreground))",
        },
        danger: {
          DEFAULT: "hsl(var(--danger))",
          surface: "hsl(var(--danger-surface))",
          border: "hsl(var(--danger-border))",
          foreground: "hsl(var(--danger-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          surface: "hsl(var(--success-surface))",
          border: "hsl(var(--success-border))",
          foreground: "hsl(var(--success-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          surface: "hsl(var(--info-surface))",
          border: "hsl(var(--info-border))",
          foreground: "hsl(var(--info-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
      },
      /*
        本文の最大幅。16px で1行45字、17px で約42字。記事・ガイド・美術館・
        作品ページの地の文をこの幅にそろえる(以前は 720〜950px)。
      */
      maxWidth: {
        measure: "45rem",
      },
      /*
        英字の小見出し(EYEBROW)の型。大文字・字間0.2em・11px。以前は
        9〜12px と字間 0.1〜0.3em の組み合わせが175通り直書きされていた。
      */
      fontSize: {
        eyebrow: ["11px", { lineHeight: "1rem", letterSpacing: "0.2em" }],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        slideOut: {
          "0%": { transform: "translateX(0)", opacity: "1" },
          "100%": { transform: "translateX(100%) rotate(15deg)", opacity: "0" },
        },
        // スタンプが上から落ちてきて、ぐっと押される。傾きは印面ごとに
        // 違うので、要素の --stamp-tilt を最後の姿勢にする。
        "stamp-press": {
          "0%": {
            opacity: "0",
            transform:
              "scale(1.8) rotate(calc(var(--stamp-tilt, 0deg) - 14deg))",
          },
          "45%": {
            opacity: "1",
            transform: "scale(0.92) rotate(var(--stamp-tilt, 0deg))",
          },
          "70%": { transform: "scale(1.04) rotate(var(--stamp-tilt, 0deg))" },
          "100%": {
            opacity: "1",
            transform: "scale(1) rotate(var(--stamp-tilt, 0deg))",
          },
        },
        // 進み具合の棒が左から伸びる。transform-origin は使う側で left にする。
        "bar-fill": {
          from: { transform: "scaleX(0)" },
          to: { transform: "scaleX(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        slideOut: "slideOut 1s ease-out forwards",
        "stamp-press": "stamp-press 0.55s cubic-bezier(0.2, 0.9, 0.3, 1) both",
        "bar-fill": "bar-fill 0.9s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
};
export default config;
