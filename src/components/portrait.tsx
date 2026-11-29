import Image from "next/image";
import { initials } from "@/lib/data";

type Props = {
  name: string;
  photo?: string;
  /** Rendered width in CSS pixels, used to pick the right image size. */
  sizes: string;
  className?: string;
  priority?: boolean;
};

/** A square portrait, cropped to face height. Falls back to a monogram when there's no photo yet. */
export function Portrait({ name, photo, sizes, className = "", priority }: Props) {
  if (photo) {
    return (
      <div className={`relative overflow-hidden bg-surface-muted ${className}`}>
        <Image
          src={photo}
          alt={`Portrait of ${name}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-[50%_30%]"
        />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={`${name} (photo coming soon)`}
      className={`flex items-center justify-center bg-gradient-to-br from-crimson-deep to-crimson text-gold-bright ${className}`}
    >
      <span className="font-display text-[length:var(--monogram,2.5rem)] font-semibold tracking-wide">
        {initials(name)}
      </span>
    </div>
  );
}
