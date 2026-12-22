import Image from "next/image";
import type { Photo } from "../photos";

interface PhotoImageProps {
  photo: Photo;
  /** Largeur affichée, au plus près : elle décide du fichier téléchargé. */
  sizes: string;
  priority?: boolean;
}

/** Photo qui remplit son cadre ; le cadre, dimensionné en CSS, la recoupe. */
export function PhotoImage({ photo, sizes, priority }: PhotoImageProps) {
  return (
    <Image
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
