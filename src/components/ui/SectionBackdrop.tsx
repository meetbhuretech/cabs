import Image from "next/image";
import { cn } from "@/lib/utils";

type SectionBackdropProps = {
  src: string;
  alt?: string;
  /** Dark navy wash strength for readable text */
  overlay?: "light" | "medium" | "heavy";
  priority?: boolean;
  /** Slow cinematic zoom/pan on the photo */
  kenBurns?: boolean;
  className?: string;
  imageClassName?: string;
};

const washClasses = {
  light: "bg-[#020617]/50",
  medium: "bg-[#020617]/65",
  heavy: "bg-[#020617]/72",
} as const;

const gradientClasses = {
  light: "bg-gradient-to-r from-[#020617]/70 via-[#0B1F3A]/45 to-[#0B5ED7]/20",
  medium: "bg-gradient-to-r from-[#020617]/85 via-[#0B1F3A]/60 to-[#0B5ED7]/30",
  heavy: "bg-gradient-to-r from-[#020617]/92 via-[#0B1F3A]/75 to-[#0B5ED7]/35",
} as const;

export function SectionBackdrop({
  src,
  alt = "",
  overlay = "medium",
  priority = false,
  kenBurns = false,
  className,
  imageClassName,
}: SectionBackdropProps) {
  return (
    <div className={cn("absolute inset-0", className)} aria-hidden={alt ? undefined : true}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        quality={70}
        className={cn(
          "object-cover object-center",
          kenBurns && "ken-burns",
          imageClassName,
        )}
        sizes="100vw"
      />
      <div className={cn("absolute inset-0", washClasses[overlay])} />
      <div className={cn("absolute inset-0", gradientClasses[overlay])} />
    </div>
  );
}
