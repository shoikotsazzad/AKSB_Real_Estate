import Image from "next/image";
import type { Photo } from "@/lib/types";

/** Fills its (relative, sized) parent with a photo, cropped with object-cover. */
export function Img({
  photo,
  sizes = "100vw",
  priority = false,
  className = "",
}: {
  photo: Photo;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={photo.url}
      alt={photo.alt}
      fill
      sizes={sizes}
      preload={priority}
      fetchPriority={priority ? "high" : undefined}
      className={`object-cover ${className}`}
    />
  );
}
