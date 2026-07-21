export const colors = {
  background: "#FBF6EF",
  card: "#FFFFFF",
  cardBorder: "#F0E9DD",
  primary: "#FF6B4A",
  primaryMuted: "#FFE4DC",
  track: "#E8E2D8",
  textPrimary: "#2B2620",
  textSecondary: "#8A8378",
  textOnPrimary: "#FFFFFF",
  carbs: "#FF6B4A",
  protein: "#5B5FEF",
  fat: "#FFB84D",
  danger: "#E24B4B",
  success: "#3FA35A",
  shadow: "#2B2620",
} as const;

export type ColorKey = keyof typeof colors;
