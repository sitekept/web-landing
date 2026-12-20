import { SHOW_TODO_MARKERS } from "@/config/site";

/**
 * Repère « À COMPLÉTER ». Visible en local et sur les previews, jamais en
 * production : le manque se voit pendant la relecture, pas chez le visiteur.
 */
export function ToComplete({ items }: { items: string[] }) {
  if (!SHOW_TODO_MARKERS || items.length === 0) return null;

  return (
    <aside
      data-nosnippet
      className="rounded-inset border-2 border-dashed border-gold-deep bg-gold/15 p-5 text-base"
    >
      <p className="font-bold">À COMPLÉTER (visible hors production)</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </aside>
  );
}
