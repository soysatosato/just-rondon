/**
 * 「実務メモ」。本文の主張から外れる補足を、本文と視覚的に分ける。
 * TravelGuideLayout の tips と同じ見た目にそろえてある。
 */
export default function GuideNotes({ items }: { items: readonly string[] }) {
  if (items.length === 0) return null;

  return (
    <div className="mt-5 rounded-xl border border-border bg-neutral-50 p-4 dark:bg-neutral-800/60">
      <p className="text-xs font-bold tracking-wide text-muted-foreground">
        実務メモ
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-body marker:text-neutral-400">
        {items.map((item) => (
          <li key={item} className="leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
