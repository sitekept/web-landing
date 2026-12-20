"use client";

import Link from "next/link";
import type { FormCopy } from "./types";

export type FormProblem = "fields" | "rate" | "error" | null;

/**
 * Message placé au-dessus du bouton d'envoi. `role="alert"` : il est lu dès
 * qu'il apparaît. En cas d'échec, il donne le mail et le téléphone de l'agence
 * plutôt qu'un détail technique.
 */
export function FormAlert({ copy, problem }: { copy: FormCopy; problem: FormProblem }) {
  const { errors, direct } = copy;

  return (
    <div role="alert">
      {problem === "fields" ? (
        <p className="rounded-inset bg-red-700 px-5 py-4 font-semibold text-white">
          {errors.summary}
        </p>
      ) : null}
      {problem === "rate" || problem === "error" ? (
        <p className="rounded-inset bg-red-700 px-5 py-4 font-semibold text-white [&_a]:underline [&_a]:underline-offset-4">
          {problem === "rate" ? errors.rate : errors.generic}{" "}
          <a href={`mailto:${direct.email}`} className="inline-block py-2">
            {direct.email}
          </a>
          {", "}
          <a href={direct.phoneHref} className="inline-block py-2 whitespace-nowrap">
            {direct.phoneDisplay}
          </a>
        </p>
      ) : null}
    </div>
  );
}

/** Bouton d'envoi. Jamais `disabled` : il garde le focus pendant l'envoi. */
export function SubmitButton({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean;
  label: string;
  pendingLabel: string;
}) {
  return (
    <button
      type="submit"
      aria-disabled={pending}
      className="btn btn-lg btn-night w-full aria-disabled:cursor-progress aria-disabled:opacity-70 sm:w-auto"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

export function PrivacyNote({ copy }: { copy: FormCopy }) {
  return (
    <p className="text-base text-ink-soft">
      {copy.privacy.text}{" "}
      <Link href={copy.privacy.href} className="link inline-block py-2.5">
        {copy.privacy.link}
      </Link>
    </p>
  );
}
