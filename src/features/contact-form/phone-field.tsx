"use client";

import {
  createContext,
  forwardRef,
  useContext,
  type ChangeEvent,
  type ComponentProps,
} from "react";
import PhoneInput, {
  type Country,
  type FlagProps,
} from "react-phone-number-input";
import enLabels from "react-phone-number-input/locale/en.json";
import frLabels from "react-phone-number-input/locale/fr.json";
import "react-phone-number-input/style.css";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { FIELD_CLASS } from "./styles";

export const DEFAULT_PHONE_COUNTRY: Country = "FR";
const PRIORITY_COUNTRIES: Country[] = ["FR", "BE", "CH", "LU", "CA", "IL"];

// Drapeau en emoji : le rendu par défaut de la librairie charge ses SVG depuis
// un CDN tiers. Windows n'affiche pas ces emojis et montre « FR » à la place.
function CountryFlag({ country }: FlagProps) {
  const flag = String.fromCodePoint(
    ...[...country].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65)
  );

  return (
    <span aria-hidden="true" className="block text-center leading-none">
      {flag}
    </span>
  );
}

/** Ce qu'un numéro peut contenir à la frappe : chiffres, `+`, espaces, tirets, points, parenthèses. */
const PHONE_CHARS = /^[\d\s+\-.()]*$/;

/** Prévient le formulaire quand la librairie efface des lettres tapées. */
const RejectContext = createContext<() => void>(() => {});

// Même habillage que les autres champs. Déclaré hors du composant : recréé à
// chaque rendu, il ferait perdre le focus. La librairie retire en silence tout
// ce qui n'est pas un chiffre : la valeur brute est lue avant elle, pour dire
// au visiteur pourquoi ses lettres ont disparu.
const PhoneInputControl = forwardRef<HTMLInputElement, ComponentProps<"input">>(
  function PhoneInputControl({ className, onChange, ...props }, ref) {
    const onReject = useContext(RejectContext);
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const rejected = !PHONE_CHARS.test(event.target.value);
      onChange?.(event);
      if (rejected) onReject();
    };
    return (
      <input
        {...props}
        ref={ref}
        onChange={handleChange}
        className={cn(FIELD_CLASS, className)}
      />
    );
  }
);

/**
 * Sélecteur d'indicatif : une case de la hauteur du champ, avec le drapeau et
 * une flèche. Le `<select>` natif de la librairie la recouvre, invisible : le
 * contour de focus est donc porté par la case.
 */
const COUNTRY_BOX =
  "[&_.PhoneInputCountry]:mr-2 [&_.PhoneInputCountry]:min-h-14 [&_.PhoneInputCountry]:min-w-16 [&_.PhoneInputCountry]:justify-center [&_.PhoneInputCountry]:rounded-inset [&_.PhoneInputCountry]:border-2 [&_.PhoneInputCountry]:border-ink/55 [&_.PhoneInputCountry]:bg-white [&_.PhoneInputCountry]:px-3 [&_.PhoneInputCountry]:text-xl [&_.PhoneInputCountry:focus-within]:outline-3 [&_.PhoneInputCountry:focus-within]:outline-offset-3 [&_.PhoneInputCountry:focus-within]:outline-electric";

interface PhoneFieldProps {
  locale: SiteLocale;
  id: string;
  value: string;
  onChange: (value: string) => void;
  onCountryChange: (country: string) => void;
  onBlur?: () => void;
  /** Le visiteur a tapé ou collé des lettres, effacées par le champ. */
  onRejectChars: () => void;
  invalid: boolean;
  describedBy?: string;
  countryLabel: string;
}

/**
 * Téléphone avec indicatif pays. France par défaut ; la valeur remontée est le
 * numéro au format E.164 (`+33612345678`), ou une chaîne vide.
 */
export function PhoneField({
  locale,
  id,
  value,
  onChange,
  onCountryChange,
  onBlur,
  onRejectChars,
  invalid,
  describedBy,
  countryLabel,
}: PhoneFieldProps) {
  return (
    <RejectContext.Provider value={onRejectChars}>
      <PhoneInput
        id={id}
        name="phone"
        addInternationalOption={false}
        defaultCountry={DEFAULT_PHONE_COUNTRY}
        countryOptionsOrder={[...PRIORITY_COUNTRIES, "|", "..."]}
        labels={locale === "fr" ? frLabels : enLabels}
        flagComponent={CountryFlag}
        inputComponent={PhoneInputControl}
        countrySelectProps={{ "aria-label": countryLabel }}
        value={value || undefined}
        // La librairie rappelle `onChange` sans changement après des lettres
        // effacées : ignoré, pour garder le message « chiffres seuls ».
        onChange={(next) => {
          if ((next ?? "") !== value) onChange(next ?? "");
        }}
        onCountryChange={(country) => onCountryChange(country ?? "")}
        onBlur={onBlur}
        autoComplete="tel"
        required
        aria-required="true"
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cn(
          "mt-2 [--PhoneInputCountryFlag-backgroundColor--loading:transparent] [--PhoneInputCountryFlag-borderColor:transparent] [--PhoneInputCountrySelectArrow-opacity:1]",
          COUNTRY_BOX
        )}
      />
    </RejectContext.Provider>
  );
}
