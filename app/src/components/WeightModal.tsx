import React, { useEffect, useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { X, Weight as WeightIcon } from "lucide-react-native";
import { AppModal } from "./AppModal";
import { PressableScale } from "./PressableScale";
import { colors, radius, spacing, typography } from "../theme";

interface Props {
  visible: boolean;
  onClose: () => void;
  currentWeight: number | null;
  units: "kg" | "lb";
  onSave: (weight: number) => void;
}

export function WeightModal({ visible, onClose, currentWeight, units, onSave }: Props) {
  const [value, setValue] = useState(currentWeight ? String(currentWeight) : "");

  useEffect(() => {
    if (visible) setValue(currentWeight ? String(currentWeight) : "");
  }, [visible, currentWeight]);

  function handleSave() {
    const parsed = Number(value.replace(",", "."));
    if (!parsed || parsed <= 0) return;
    onSave(parsed);
    onClose();
  }

  return (
    <AppModal visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <WeightIcon size={18} color={colors.primary} />
          <Text style={typography.cardTitle}>Log weight</Text>
        </View>
        <PressableScale onPress={onClose} accessibilityLabel="Close">
          <X size={20} color={colors.textPrimary} />
        </PressableScale>
      </View>

      <Text style={[typography.caption, { marginBottom: spacing.sm }]}>
        Current weight ({units})
      </Text>
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder={units === "lb" ? "e.g. 160" : "e.g. 73"}
          placeholderTextColor={colors.textSecondary}
          keyboardType="decimal-pad"
          value={value}
          onChangeText={setValue}
          autoFocus
        />
        <View style={styles.unitBadge}>
          <Text style={[typography.body, { color: colors.primary }]}>{units}</Text>
        </View>
      </View>

      <PressableScale style={styles.primaryButton} onPress={handleSave}>
        <Text style={[typography.body, { color: colors.textOnPrimary }]}>Save weight</Text>
      </PressableScale>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm },
  headerTitle: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  row: { flexDirection: "row", gap: spacing.sm },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
  },
  unitBadge: {
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    alignItems: "center",
  },
});
