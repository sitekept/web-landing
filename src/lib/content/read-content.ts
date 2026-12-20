import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ZodType, ZodTypeDef } from "zod";

/**
 * Lecture du dossier `content/` au build.
 *
 * Ajouter un contenu = ajouter un fichier : rien à déclarer dans le code. Un
 * fichier mal rempli arrête le build avec le nom du fichier et du champ, plutôt
 * que de publier une page incomplète.
 */
const CONTENT_ROOT = path.join(process.cwd(), "content");

export function listContentFiles(folder: string, extension: string) {
  return fs
    .readdirSync(path.join(CONTENT_ROOT, folder))
    .filter((name) => name.endsWith(extension) && !name.startsWith("_"))
    .sort()
    .map((name) => ({
      slug: name.slice(0, -extension.length),
      file: `content/${folder}/${name}`,
      raw: fs.readFileSync(path.join(CONTENT_ROOT, folder, name), "utf8"),
    }));
}

export function parseContent<Output, Input>(
  schema: ZodType<Output, ZodTypeDef, Input>,
  value: unknown,
  file: string
): Output {
  const result = schema.safeParse(value);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(racine)"} : ${issue.message}`)
      .join("\n");
    throw new Error(`Contenu invalide dans ${file}\n${details}`);
  }

  return result.data;
}

/** Garde le résultat en mémoire au build ; relit les fichiers en développement. */
export function memoizeContent<T>(load: () => T): () => T {
  let cached: T | undefined;

  return () => {
    if (process.env.NODE_ENV === "development") return load();
    cached ??= load();
    return cached;
  };
}
