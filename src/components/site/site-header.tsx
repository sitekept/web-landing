"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOGO_S } from "@/config/logo";
import { getAlternatePath, type PathMap } from "@/lib/i18n-paths";
import type { SiteLocale } from "@/i18n/locale";

export interface HeaderLink {
  href: string;
  label: string;
}

export interface HeaderServiceLink extends HeaderLink {
  /** Une phrase, affichée sous le libellé dans le menu déroulant. */
  description: string;
}

interface SiteHeaderProps {
  locale: SiteLocale;
  /** Table des chemins français → anglais, construite côté serveur. */
  pathMap: PathMap;
  home: HeaderLink;
  /** Les 4 services du registre, dans l'ordre du menu. */
  services: HeaderServiceLink[];
  links: HeaderLink[];
  book: HeaderLink;
  labels: {
    main: string;
    services: string;
    openMenu: string;
    closeMenu: string;
    switchLabel: string;
    switchAria: string;
  };
}

const navLinkClassName =
  "inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-white hover:bg-night-line aria-[current=page]:bg-night-line";

const mobileLinkClassName =
  "flex min-h-11 items-center py-1.5 text-2xl font-extrabold tracking-tight";

/**
 * En-tête fixe, au-dessus de tout (scène 3D comprise).
 *
 * Composant client pour trois raisons : le menu déroulant « Services », le menu
 * mobile, et le sélecteur de langue qui vise la même page dans l'autre langue.
 * Les textes et les liens arrivent du serveur, et tous les liens sont dans le
 * HTML rendu côté serveur (les panneaux fermés portent `hidden`) : un robot les
 * lit sans JavaScript.
 *
 * Au défilement, la barre devient plus transparente (classe `site-bar`, voir
 * `src/styles/site.css`). Les libellés restent blancs : même au-dessus d'une
 * feuille claire, le fond mélangé garde un contraste d'au moins 6:1.
 */
export function SiteHeader({
  locale,
  pathMap,
  home,
  services,
  links,
  book,
  labels,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const servicesToggleRef = useRef<HTMLButtonElement>(null);
  const servicesPanelId = useId();
  const alternateLocale = locale === "fr" ? "en" : "fr";

  // Changement de page : tout se referme.
  useEffect(() => {
    setIsMenuOpen(false);
    setIsServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > 16);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Échap et clic dehors, seulement quand quelque chose est ouvert.
  useEffect(() => {
    if (!isMenuOpen && !isServicesOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (isServicesOpen) {
        setIsServicesOpen(false);
        servicesToggleRef.current?.focus();
      } else {
        setIsMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    // Le menu mobile vit dans la barre (bouton compris) : un clic ou un toucher
    // hors de la barre le ferme. Le focus reste là où le visiteur a cliqué.
    const closeOnOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!servicesRef.current?.contains(target)) {
        setIsServicesOpen(false);
      }
      if (!barRef.current?.contains(target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutside);
    };
  }, [isMenuOpen, isServicesOpen]);

  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const isServicePage = services.some((service) => isCurrent(service.href));

  const languageSwitch = (
    <a
      href={getAlternatePath(pathname, locale, pathMap)}
      hrefLang={alternateLocale}
      lang={alternateLocale}
      aria-label={labels.switchAria}
      className="inline-flex size-11 items-center justify-center rounded-full text-base font-bold text-white hover:bg-night-line"
    >
      {labels.switchLabel}
    </a>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 max-[24rem]:px-2 sm:px-5 sm:pt-4">
      <div
        ref={barRef}
        data-scrolled={isScrolled && !isMenuOpen ? "" : undefined}
        className="site-bar mx-auto max-w-[84rem] rounded-[2rem]"
      >
        <div className="flex h-16 items-center justify-between gap-2 px-2.5 max-[24rem]:gap-1 max-[24rem]:px-2 sm:gap-4 sm:pl-3">
          <Link
            href={home.href}
            aria-label={home.label}
            className="flex shrink-0 items-center gap-2.5 rounded-full pr-2 max-[24rem]:gap-2 max-[24rem]:pr-0 sm:gap-3 sm:pr-3"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-ice max-[24rem]:size-10">
              <svg viewBox={LOGO_S.viewBox} aria-hidden="true" className="h-7 w-auto max-[24rem]:h-6">
                <defs>
                  <linearGradient id="logo-s" x1="0.75" y1="0" x2="0.2" y2="1">
                    <stop offset="0" stopColor="var(--color-electric)" />
                    <stop offset="0.55" stopColor="var(--color-grape)" />
                    <stop offset="1" stopColor="var(--color-night)" />
                  </linearGradient>
                </defs>
                <path d={LOGO_S.path} fill="url(#logo-s)" />
              </svg>
            </span>
            <span className="text-lg font-extrabold tracking-tight max-[24rem]:text-base sm:text-2xl">
              Sitekept
            </span>
          </Link>

          <nav aria-label={labels.main} className="hidden items-center gap-1 lg:flex">
            <div
              ref={servicesRef}
              className="relative"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setIsServicesOpen(false);
                }
              }}
            >
              <button
                ref={servicesToggleRef}
                type="button"
                aria-expanded={isServicesOpen}
                aria-controls={servicesPanelId}
                data-current={isServicePage ? "" : undefined}
                onClick={() => setIsServicesOpen((current) => !current)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowDown") return;
                  event.preventDefault();
                  setIsServicesOpen(true);
                  requestAnimationFrame(() =>
                    servicesRef.current?.querySelector<HTMLElement>("a")?.focus()
                  );
                }}
                className={`${navLinkClassName} gap-2 aria-expanded:bg-night-line data-current:bg-night-line`}
              >
                {labels.services}
                <svg
                  viewBox="0 0 12 8"
                  aria-hidden="true"
                  className={`h-2 w-3 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-settle ${isServicesOpen ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M1.5 1.5 6 6l4.5-4.5" />
                </svg>
              </button>
              <div
                id={servicesPanelId}
                hidden={!isServicesOpen}
                className="site-menu absolute left-0 top-full mt-4 w-[24rem] rounded-[1.75rem] bg-night-raised p-2 ring-1 ring-white/15"
              >
                <ul>
                  {services.map((service) => (
                    <li key={service.href}>
                      <Link
                        href={service.href}
                        onClick={() => setIsServicesOpen(false)}
                        aria-current={isCurrent(service.href) ? "page" : undefined}
                        className="block rounded-[1.25rem] px-4 py-3 hover:bg-night-line aria-[current=page]:bg-night-line"
                      >
                        <span className="block font-bold text-white">{service.label}</span>
                        <span className="mt-0.5 block text-base leading-snug text-mist">
                          {service.description}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent(link.href) ? "page" : undefined}
                className={navLinkClassName}
              >
                {link.label}
              </Link>
            ))}
            {languageSwitch}
            <Link href={book.href} className="btn btn-gold ml-2 min-h-11 py-2 text-base">
              {book.label}
            </Link>
          </nav>

          <div className="flex items-center gap-2 max-[24rem]:gap-1.5 lg:hidden">
            <Link
              href={book.href}
              className="btn btn-gold min-h-11 whitespace-nowrap px-3.5 py-2 text-sm max-[24rem]:px-3 max-[24rem]:text-[0.8125rem] sm:px-5 sm:text-base"
            >
              {book.label}
            </Link>
            <button
              ref={menuToggleRef}
              type="button"
              onClick={() => setIsMenuOpen((current) => !current)}
              aria-label={isMenuOpen ? labels.closeMenu : labels.openMenu}
              aria-expanded={isMenuOpen}
              aria-controls="menu-mobile"
              className="relative size-11 shrink-0 rounded-full bg-night-line"
            >
              <span
                aria-hidden="true"
                className={`absolute left-3 right-3 h-[3px] rounded-full bg-white motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-settle ${isMenuOpen ? "top-[1.28rem] rotate-45" : "top-[1rem]"}`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-3 right-3 h-[3px] rounded-full bg-white motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-settle ${isMenuOpen ? "top-[1.28rem] -rotate-45" : "top-[1.56rem]"}`}
              />
            </button>
          </div>
        </div>

        <nav
          id="menu-mobile"
          aria-label={labels.main}
          hidden={!isMenuOpen}
          className="max-h-[calc(100svh-6.5rem)] overflow-y-auto overscroll-contain px-4 pb-5 lg:hidden"
        >
          <p id="menu-mobile-services" className="pt-2 text-base font-semibold text-mist">
            {labels.services}
          </p>
          <ul aria-labelledby="menu-mobile-services" className="mt-1">
            {services.map((service) => (
              <li key={service.href}>
                <Link
                  href={service.href}
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={isCurrent(service.href) ? "page" : undefined}
                  className={mobileLinkClassName}
                >
                  {service.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-3 border-t-2 border-night-line pt-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                  className={mobileLinkClassName}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-end border-t-2 border-night-line pt-3">
            {languageSwitch}
          </div>
        </nav>
      </div>
    </header>
  );
}
