"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getAlternatePath, type PathMap } from "@/lib/i18n-paths";
import type { SiteLocale } from "@/i18n/locale";

export interface HeaderLink {
  href: string;
  label: string;
}

interface SiteHeaderProps {
  locale: SiteLocale;
  /** Table des chemins français → anglais, construite côté serveur. */
  pathMap: PathMap;
  home: HeaderLink;
  links: HeaderLink[];
  book: HeaderLink;
  labels: {
    main: string;
    openMenu: string;
    closeMenu: string;
    switchLabel: string;
    switchAria: string;
  };
}

/**
 * En-tête fixe. Composant client pour deux raisons : le menu mobile, et le
 * sélecteur de langue qui vise la même page dans l'autre langue. Les textes et
 * les liens arrivent du serveur.
 */
export function SiteHeader({
  locale,
  pathMap,
  home,
  links,
  book,
  labels,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const alternateLocale = locale === "fr" ? "en" : "fr";

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const languageSwitch = (
    <a
      href={getAlternatePath(pathname, locale, pathMap)}
      hrefLang={alternateLocale}
      lang={alternateLocale}
      aria-label={labels.switchAria}
      className="inline-flex size-11 items-center justify-center rounded-full text-base font-bold text-mist hover:bg-night-line hover:text-white"
    >
      {labels.switchLabel}
    </a>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto max-w-[84rem] rounded-[2rem] bg-night-raised">
        <div className="flex h-16 items-center justify-between gap-4 pl-3 pr-2.5">
          <Link
            href={home.href}
            aria-label={home.label}
            className="flex items-center gap-3 rounded-full pr-3"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-[#fcfcfc]">
              <Image src="/logo.png" alt="" width={25} height={30} priority />
            </span>
            <span className="text-2xl font-extrabold tracking-tight">Sitekept</span>
          </Link>

          <nav aria-label={labels.main} className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent(link.href) ? "page" : undefined}
                className="rounded-full px-4 py-2.5 font-semibold text-mist hover:bg-night-line hover:text-white aria-[current=page]:text-white"
              >
                {link.label}
              </Link>
            ))}
            {languageSwitch}
            <Link href={book.href} className="btn btn-gold ml-2 min-h-11 py-2 text-base">
              {book.label}
            </Link>
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href={book.href}
              className="btn btn-gold hidden min-h-11 px-5 py-2 text-base sm:inline-flex"
            >
              {book.label}
            </Link>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setIsOpen((current) => !current)}
              aria-label={isOpen ? labels.closeMenu : labels.openMenu}
              aria-expanded={isOpen}
              aria-controls="menu-mobile"
              className="relative size-11 rounded-full bg-night-line"
            >
              <span
                aria-hidden="true"
                className={`absolute left-3 right-3 h-[3px] rounded-full bg-white transition-all duration-300 ease-settle ${isOpen ? "top-[1.28rem] rotate-45" : "top-[1rem]"}`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-3 right-3 h-[3px] rounded-full bg-white transition-all duration-300 ease-settle ${isOpen ? "top-[1.28rem] -rotate-45" : "top-[1.56rem]"}`}
              />
            </button>
          </div>
        </div>

        <nav
          id="menu-mobile"
          aria-label={labels.main}
          hidden={!isOpen}
          className="px-4 pb-5 lg:hidden"
        >
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                  className="block py-3 text-3xl font-extrabold tracking-tight"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-3">
            <Link
              href={book.href}
              onClick={() => setIsOpen(false)}
              className="btn btn-gold flex-1"
            >
              {book.label}
            </Link>
            {languageSwitch}
          </div>
        </nav>
      </div>
    </header>
  );
}
