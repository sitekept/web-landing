/** Ancre d'un intertitre : « Que publier ? » → `que-publier`. */
export function slugifyHeading(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Intertitres `##` d'un article, pour son sommaire. */
export function getHeadings(body: string) {
  return [...body.matchAll(/^##[ \t]+(.+)$/gm)].map((match) => {
    const title = match[1].replace(/\\(.)/g, "$1").replace(/[*_`]/g, "").trim();
    return { title, id: slugifyHeading(title) };
  });
}
