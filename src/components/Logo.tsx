import Image from "next/image";

type LogoProps = {
  width?: number;
  variant?: "colour" | "white" | "mark";
  className?: string;
};

/**
 * Kwadat Kente logo. Files live in public/logo/ (see logo-kit README).
 * - colour: black logo on light backgrounds (default) — transparent PNG, so it
 *   sits cleanly on the warm paper header (warm paper); the white-background PNG
 *   (kwadat-kente-logo-1024.png) is for emails/documents only, NOT the site.
 * - white: white logo on dark backgrounds / photos
 * - mark: the square mark only (favicons, avatars, small spaces)
 */
export default function Logo({ width = 180, variant = "colour", className }: LogoProps) {
  const src =
    variant === "white"
      ? "/logo/kwadat-kente-logo-white-1024.png"
      : variant === "mark"
        ? "/logo/kwadat-kente-mark-512.png"
        : "/logo/kwadat-kente-logo-transparent-1024.png";
  // Logo aspect ratio: 144 : 119
  const height = Math.round((width * 119) / 144);
  return (
    <Image
      src={src}
      alt="Kwadat Kente Gallery Ltd."
      width={width}
      height={height}
      className={className}
      priority
    />
  );
}
