"use client";

import Image, { type ImageLoaderProps } from "next/image";
import type { Photo } from "../photos";

/** Largeurs préparées ; la dernière est toujours celle de l'original. */
const WIDTHS = [384, 640, 828, 1200, 1920];

interface PhotoImageProps {
  photo: Photo;
  /** Largeur affichée, au plus près : elle décide du fichier téléchargé. */
  sizes: string;
  priority?: boolean;
}

/**
 * Photo qui remplit son cadre ; le cadre, dimensionné en CSS, la recoupe.
 * Les fichiers WebP sont déjà dans `public/` (`hero-828.webp`…) : la page ne
 * dépend d'aucun service d'optimisation d'images, ni de son quota.
 */
export function PhotoImage({ photo, sizes, priority }: PhotoImageProps) {
  const loader = ({ src, width }: ImageLoaderProps) => {
    const prepared = WIDTHS.find((w) => w >= width && w < photo.width);
    return src.replace(/\.jpg$/, `-${prepared ?? photo.width}.webp`);
  };
  return (
    <Image
      loader={loader}
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      priority={priority}
      fetchPriority={priority ? "high" : undefined}
      style={{ objectFit: "cover", objectPosition: photo.position }}
    />
  );
}
