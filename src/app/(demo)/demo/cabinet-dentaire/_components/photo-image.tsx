"use client";

import Image, { getImageProps, type ImageLoaderProps } from "next/image";
import type { Photo } from "../photos";

/** Largeurs préparées ; la dernière est toujours celle de l'original. */
const WIDTHS = [384, 640, 828, 1200, 1920];

/** Fichier préparé dont la largeur convient. */
const loaderFor =
  (photo: Photo) =>
  ({ src, width }: ImageLoaderProps) => {
    const prepared = WIDTHS.find((w) => w >= width && w < photo.width);
    return src.replace(/\.jpg$/, `-${prepared ?? photo.width}.webp`);
  };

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
  return (
    <Image
      loader={loaderFor(photo)}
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

interface FirstPhotoProps {
  photo: Photo;
  sizes: string;
  /** Autre cadrage de la même photo, servi seul quand `media` s'applique. */
  other: { photo: Photo; sizes: string; media: string };
}

/** Photo visible dès l'ouverture, en deux cadrages : un seul est téléchargé. */
export function FirstPhoto({ photo, sizes, other }: FirstPhotoProps) {
  const propsOf = (item: Photo, itemSizes: string) =>
    getImageProps({
      loader: loaderFor(item),
      src: item.src,
      alt: item.alt,
      fill: true,
      sizes: itemSizes,
      loading: "eager",
      fetchPriority: "high",
      style: { objectFit: "cover" },
    }).props;
  const { srcSet, sizes: otherSizes } = propsOf(other.photo, other.sizes);
  const { alt, ...main } = propsOf(photo, sizes);
  return (
    <picture>
      <source media={other.media} srcSet={srcSet} sizes={otherSizes} />
      <img alt={alt} {...main} />
    </picture>
  );
}
