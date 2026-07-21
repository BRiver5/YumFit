import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { WifiOff } from "lucide-react-native";
import { PressableScale } from "./PressableScale";
import { colors, radius, spacing, typography } from "../theme";

interface Props {
  message: string;
  onRetry: () => void;
}

export function ErrorRetry({ message, onRetry }: Props) {
  return (
    <View style={styles.container}>
      <WifiOff size={28} color={colors.textSecondary} strokeWidth={1.5} />
      <Text style={styles.message}>{message}</Text>
      <PressableScale style={styles.button} onPress={onRetry}>
        <Text style={[typography.body, { color: colors.textOnPrimary }]}>Try again</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  message: {
    ...typography.caption,
    textAlign: "center",
    paddingHorizontal: spacing.xl,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
  },
});
