import Markdown from "react-markdown";

export default function MuseumAbout({
  description,
}: {
  description?: string | null;
}) {
  if (!description) return null;

  const paragraphs = description.split(/\r?\n/).filter((p) => p.trim());

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6">
        <span className="inline-block rounded-full bg-indigo-600 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
          About
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight">
          どんなところか
        </h2>
      </div>

      {/*
        館の紹介はページの地の文なので、下の物語(MarkdownBody)と同じ
        16px・行送り1.8・本文色・1行45字にそろえる。以前は 14px の補足色で、
        幅も 864px あった。
      */}
      <div className="max-w-measure space-y-4 text-base leading-[1.8] text-body [&_a]:text-link [&_a]:underline [&_strong]:font-semibold [&_strong]:text-foreground">
        {paragraphs.map((text, i) => (
          <div key={i}>
            <Markdown>{text}</Markdown>
          </div>
        ))}
      </div>
    </section>
  );
}
