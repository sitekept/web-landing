"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { LeadForm, useContactForm } from "@/features/contact-form";
import type { FormCopy } from "@/features/contact-form/types";
import type { LeadDialogCopy } from "./lead-trigger";

interface LeadDialogProps {
  open: boolean;
  onClose: () => void;
  copy: FormCopy;
  dialog: LeadDialogCopy;
  offerId?: string;
  cta: string;
}

/**
 * Fenêtre du formulaire court. `<dialog>` natif ouvert par `showModal()` : le
 * navigateur garde le focus dedans, ferme avec Échap et rend la page inerte
 * derrière. Posée sous `<body>` pour ne rien hériter du bloc où se trouve le
 * bouton (alignement, couleur, paragraphe).
 */
export default function LeadDialog({
  open,
  onClose,
  copy,
  dialog,
  offerId,
  cta,
}: LeadDialogProps) {
  const element = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const form = useContactForm(`lead${id.replace(/[^a-zA-Z0-9]/g, "")}`, offerId);
  const [sent, setSent] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const node = element.current;
    if (!node) return;

    if (open && !node.open) {
      node.showModal();
      title.current?.focus();
    } else if (!open && node.open) {
      node.close();
    }
  }, [open]);

  // La page derrière ne défile pas tant que la fenêtre est ouverte.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  const handleClose = () => {
    // Après un envoi, la fenêtre rouverte repart d'un formulaire vide.
    if (sent) {
      form.reset();
      setSent(false);
      setRound((current) => current + 1);
    }
    onClose();
  };

  return createPortal(
    <dialog
      ref={element}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-lead`}
      onClose={handleClose}
      onClick={(event) => {
        // Un clic sur le voile, hors de la fenêtre, la ferme.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="sheet m-auto max-h-[calc(100dvh-1.5rem)] w-[min(100%-1.5rem,40rem)] max-w-none overflow-y-auto overscroll-contain rounded-xl bg-night-raised p-0 text-left text-body font-normal text-white shadow-[0_28px_60px_-24px_rgb(4_9_28/0.85)] backdrop:bg-night/80 motion-safe:open:animate-[lead-dialog-in_320ms_var(--ease-settle)]"
    >
      <style>{"@keyframes lead-dialog-in{from{opacity:0;transform:translateY(1.5rem)}}"}</style>
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-night-raised px-5 pt-5 pb-3 sm:px-8 sm:pt-7">
        <h2
          ref={title}
          id={`${id}-title`}
          tabIndex={-1}
          className="text-title-sm outline-none"
        >
          {dialog.title}
        </h2>
        <button
          type="button"
          onClick={() => element.current?.close()}
          className="-mt-1 -mr-2 flex size-12 shrink-0 items-center justify-center rounded-md bg-night-high text-white hover:bg-night-line"
        >
          <X aria-hidden="true" className="size-6" />
          <span className="sr-only">{dialog.close}</span>
        </button>
      </div>
      <div className="px-5 pb-6 sm:px-8 sm:pb-8">
        <p id={`${id}-lead`} className="max-w-[44ch] text-mist">
          {dialog.lead}
        </p>
        <div className="mt-6">
          <LeadForm
            key={round}
            copy={copy}
            form={form}
            cta={cta}
            onSent={() => setSent(true)}
          />
        </div>
      </div>
    </dialog>,
    document.body
  );
}
