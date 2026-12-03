import Image from "next/image";
import { cn } from "@/lib/utils";

export function CoverMedia({
  src,
  alt,
  sizes,
  priority = false,
  className,
  drift = false,
}: {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  drift?: boolean;
}) {
  if (src.endsWith(".svg")) {
    return (
      // Province silhouettes are local SVG files. next/image does not optimize them.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        data-image-drift={drift ? true : undefined}
        className={cn("absolute inset-0 size-full object-cover", className)}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      unoptimized={src.startsWith("/api/media/")}
      sizes={sizes}
      data-image-drift={drift ? true : undefined}
      className={cn("object-cover", className)}
    />
  );
}
