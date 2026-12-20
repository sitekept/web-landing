import Image from "next/image";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import type { Capture } from "@/lib/content/schemas";
import { cn } from "@/lib/utils";

/**
 * Capture d'écran, dans un cadre d'ordinateur ou de téléphone. Les dimensions
 * viennent du fichier de contenu : la place est réservée avant le chargement.
 */
export function FramedCapture({
  capture,
  locale,
  sizes,
  priority = false,
  className,
}: {
  capture: Capture;
  locale: SiteLocale;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const image = (
    <Image
      src={capture.src}
      alt={getLocalizedText(capture.alt, locale)}
      width={capture.largeur}
      height={capture.hauteur}
      sizes={sizes}
      priority={priority}
      className="block h-auto w-full"
    />
  );

  if (capture.cadre === "mobile") {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-[2.25rem] border-[0.6rem] border-night bg-night",
          className
        )}
      >
        <div className="overflow-hidden rounded-[1.6rem]">{image}</div>
      </div>
    );
  }

  return (
    <div className={cn("overflow-hidden rounded-inset bg-night", className)}>
      <div aria-hidden="true" className="flex gap-2 px-4 py-3">
        <span className="size-3 rounded-full bg-electric" />
        <span className="size-3 rounded-full bg-grape" />
        <span className="size-3 rounded-full bg-sky" />
      </div>
      {image}
    </div>
  );
}
