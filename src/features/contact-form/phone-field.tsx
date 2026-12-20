"use client";

import { forwardRef, useEffect, useState, type ComponentProps } from "react";
import PhoneInput, {
  type Country,
  type FlagProps,
} from "react-phone-number-input";
import enLabels from "react-phone-number-input/locale/en.json";
import frLabels from "react-phone-number-input/locale/fr.json";
import { isSupportedCountry } from "libphonenumber-js";
import "react-phone-number-input/style.css";
import { Input } from "@/components/ui/input";
import type { SiteLocale } from "@/i18n/locale";
import { getVisitorCountry } from "./contact-form.action";

const FALLBACK_COUNTRY: Country = "FR";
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

function getBrowserCountry() {
  const region = navigator.language.split("-")[1]?.toUpperCase();
  return region && isSupportedCountry(region) ? region : undefined;
}

// Même habillage que les autres champs. Déclaré hors du composant : recréé à
// chaque rendu, il ferait perdre le focus.
const PhoneInputControl = forwardRef<HTMLInputElement, ComponentProps<"input">>(
  function PhoneInputControl(props, ref) {
    return (
      <Input
        {...props}
        ref={ref}
        className="h-auto min-h-14 rounded-inset border-2 border-ice-line bg-white px-5 py-3 text-lg text-ink shadow-none md:text-lg"
      />
    );
  }
);

interface PhoneFieldProps {
  locale: SiteLocale;
  id: string;
  name: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  invalid: boolean;
  describedBy?: string;
}

export function PhoneField({
  locale,
  id,
  name,
  value,
  onChange,
  invalid,
  describedBy,
}: PhoneFieldProps) {
  const [country, setCountry] = useState<Country>(FALLBACK_COUNTRY);

  // Résolu après le montage : lire l'en-tête de géolocalisation pendant le rendu
  // ferait basculer les pages du site en rendu dynamique.
  useEffect(() => {
    let cancelled = false;

    getVisitorCountry()
      .catch(() => null)
      .then((visitorCountry) => {
        if (cancelled) return;
        const detected =
          visitorCountry && isSupportedCountry(visitorCountry)
            ? visitorCountry
            : getBrowserCountry();
        if (detected) setCountry(detected);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <PhoneInput
      id={id}
      name={name}
      international
      addInternationalOption={false}
      defaultCountry={country}
      countryOptionsOrder={[...PRIORITY_COUNTRIES, "|", "..."]}
      labels={locale === "fr" ? frLabels : enLabels}
      flagComponent={CountryFlag}
      inputComponent={PhoneInputControl}
      value={value}
      onChange={onChange}
      autoComplete="tel"
      required
      aria-invalid={invalid}
      aria-describedby={describedBy}
      className="mt-2 [--PhoneInputCountryFlag-borderColor:transparent] [--PhoneInputCountryFlag-backgroundColor--loading:transparent]"
    />
  );
}
