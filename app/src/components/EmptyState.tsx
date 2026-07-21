import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { colors, spacing, typography } from "../theme";

interface Props {
  icon: LucideIcon;
  message: string;
}

export function EmptyState({ icon: Icon, message }: Props) {
  return (
    <View style={styles.container}>
      <Icon size={32} color={colors.textSecondary} strokeWidth={1.5} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  message: {
    ...typography.caption,
    textAlign: "center",
  },
});
