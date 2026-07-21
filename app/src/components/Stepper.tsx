import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Minus, Plus } from "lucide-react-native";
import { PressableScale } from "./PressableScale";
import { colors, radius, spacing, typography } from "../theme";

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
  decimals?: number;
}

export function Stepper({ value, onChange, min = 0, step = 1, decimals = 0 }: Props) {
  const display = decimals > 0 ? value.toFixed(decimals) : String(value);

  return (
    <View style={styles.row}>
      <PressableScale
        style={styles.button}
        onPress={() => onChange(Math.max(min, +(value - step).toFixed(decimals)))}
      >
        <Minus size={16} color={colors.primary} />
      </PressableScale>
      <Text style={[typography.body, styles.value]}>{display}</Text>
      <PressableScale style={styles.button} onPress={() => onChange(+(value + step).toFixed(decimals))}>
        <Plus size={16} color={colors.primary} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  button: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    minWidth: 24,
    textAlign: "center",
  },
});
