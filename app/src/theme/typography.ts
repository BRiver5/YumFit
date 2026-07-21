import { TextStyle } from "react-native";
import { colors } from "./colors";

export const typography = {
  greeting: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textSecondary,
  } as TextStyle,
  name: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.textPrimary,
  } as TextStyle,
  statBig: {
    fontSize: 44,
    fontWeight: "800",
    color: colors.textPrimary,
  } as TextStyle,
  statMedium: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.textPrimary,
  } as TextStyle,
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
  } as TextStyle,
  body: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.textPrimary,
  } as TextStyle,
  caption: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textSecondary,
  } as TextStyle,
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.textPrimary,
  } as TextStyle,
} as const;
