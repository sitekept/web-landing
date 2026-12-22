/** Signe du cabinet : une vallée, qui est aussi un sourire. Même dessin que `icon.svg`. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <circle cx="32" cy="32" r="32" fill="#1e3a2d" />
      <path d="M12 25a20 20 0 0 0 40 0z" fill="#f7f1e3" />
    </svg>
  );
}
