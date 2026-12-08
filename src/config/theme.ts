/**
 * JRajCab design tokens — approved brand palette.
 * Do not introduce new primary accents outside this system.
 */
export const colors = {
  primary: "#0B5ED7",
  navy: "#0B1F3A",
  secondary: "#2563EB",
  light: "#EFF6FF",
  background: "#F1F5F9",
  white: "#FFFFFF",
  text: "#0A1628",
  muted: "#64748B",
  success: "#16A34A",
  ink: "#020617",
  deep: "#071526",
} as const;

export const radii = {
  sm: "0.5rem",
  md: "0.75rem",
  lg: "1rem",
  xl: "1.125rem",
} as const;

export const shadows = {
  sm: "shadow-sm",
  md: "shadow-md",
} as const;

export const typography = {
  hero: "text-[32px] sm:text-[42px] lg:text-[52px] xl:text-[58px]",
  section: "text-2xl sm:text-3xl lg:text-[34px]",
  body: "text-[15px] sm:text-base",
  label: "text-[13px]",
  badge: "text-xs sm:text-[13px]",
  nav: "text-[15px]",
  button: "text-[15px] sm:text-base",
} as const;
