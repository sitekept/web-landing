"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, lazy, useRef, useState, type MouseEvent } from "react";
import type { FormCopy } from "@/features/contact-form/types";

export interface LeadDialogCopy {
  title: string;
  lead: string;
  close: string;
}

interface LeadTriggerProps {
  href: string;
  offerId?: string;
  cta: string;
  label: string;
  accessibleLabel?: string;
  className: string;
  copy: FormCopy;
  dialog: LeadDialogCopy;
}

// Le formulaire (et la librairie des numéros de téléphone) n'est téléchargé
// qu'au premier survol ou au premier clic, pas avec la page.
const loadDialog = () => import("./lead-dialog");
const LeadDialog = lazy(loadDialog);

/**
 * Le lien d'un bouton d'offre. Un clic simple ouvre la fenêtre du formulaire ;
 * un clic avec une touche (nouvel onglet, nouvelle fenêtre) suit le lien.
 */
export function LeadTrigger({
  href,
  offerId,
  cta,
  label,
  accessibleLabel,
  className,
  copy,
  dialog,
}: LeadTriggerProps) {
  const router = useRouter();
  const trigger = useRef<HTMLAnchorElement>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      typeof HTMLDialogElement === "undefined"
    ) {
      return;
    }

    event.preventDefault();
    // Si le formulaire ne se charge pas (réseau coupé), le lien joue son rôle.
    loadDialog().then(
      () => {
        setMounted(true);
        setOpen(true);
      },
      () => router.push(href)
    );
  };

  const preload = () => {
    void loadDialog().catch(() => undefined);
  };

  return (
    <>
      <Link
        ref={trigger}
        href={href}
        prefetch={false}
        data-lead-offer={offerId}
        data-lead-cta={cta}
        aria-haspopup="dialog"
        aria-label={accessibleLabel}
        onClick={handleClick}
        onPointerEnter={preload}
        onFocus={preload}
        className={className}
      >
        {label}
      </Link>
      {mounted ? (
        <Suspense fallback={null}>
          <LeadDialog
            open={open}
            onClose={() => {
              setOpen(false);
              trigger.current?.focus();
            }}
            copy={copy}
            dialog={dialog}
            offerId={offerId}
            cta={cta}
          />
        </Suspense>
      ) : null}
    </>
  );
}
