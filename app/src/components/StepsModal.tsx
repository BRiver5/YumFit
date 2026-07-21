import React, { useMemo, useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { X, Footprints } from "lucide-react-native";
import { AppModal } from "./AppModal";
import { PressableScale } from "./PressableScale";
import { Stepper } from "./Stepper";
import { colors, radius, spacing, typography } from "../theme";

const STEPS_PER_KM = 1312;
const STEPS_PER_MILE = 2112;

interface Props {
  visible: boolean;
  onClose: () => void;
  currentSteps: number;
  units: "kg" | "lb";
  onAddSteps: (steps: number) => void;
  onSetSteps: (steps: number) => void;
}

export function StepsModal({ visible, onClose, currentSteps, units, onAddSteps, onSetSteps }: Props) {
  const [distance, setDistance] = useState("");
  const unitLabel = units === "lb" ? "mi" : "km";
  const perUnit = units === "lb" ? STEPS_PER_MILE : STEPS_PER_KM;

  const computedSteps = useMemo(() => {
    const value = Number(distance.replace(",", "."));
    if (!value || value <= 0) return 0;
    return Math.round(value * perUnit);
  }, [distance, perUnit]);

  function handleAdd() {
    if (computedSteps <= 0) return;
    onAddSteps(computedSteps);
    setDistance("");
    onClose();
  }

  return (
    <AppModal visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <Footprints size={18} color={colors.primary} />
          <Text style={typography.cardTitle}>Log steps</Text>
        </View>
        <PressableScale onPress={onClose} accessibilityLabel="Close">
          <X size={20} color={colors.textPrimary} />
        </PressableScale>
      </View>

      <Text style={[typography.caption, { marginBottom: spacing.lg }]}>
        Today: {currentSteps} steps
      </Text>

      <Text style={[typography.body, { marginBottom: spacing.sm }]}>Add by distance</Text>
      <View style={styles.distanceRow}>
        <TextInput
          style={styles.distanceInput}
          placeholder={`e.g. 2.5`}
          placeholderTextColor={colors.textSecondary}
          keyboardType="decimal-pad"
          value={distance}
          onChangeText={setDistance}
        />
        <View style={styles.unitBadge}>
          <Text style={[typography.body, { color: colors.primary }]}>{unitLabel}</Text>
        </View>
      </View>
      <Text style={[typography.caption, { marginTop: spacing.sm }]}>
        ≈ {computedSteps} steps
      </Text>

      <PressableScale
        style={[styles.primaryButton, computedSteps <= 0 && styles.primaryButtonDisabled]}
        onPress={handleAdd}
      >
        <Text style={[typography.body, { color: colors.textOnPrimary }]}>
          Add {computedSteps > 0 ? computedSteps : ""} steps
        </Text>
      </PressableScale>

      <View style={styles.divider} />

      <Text style={[typography.body, { marginBottom: spacing.sm }]}>Adjust manually</Text>
      <Stepper value={currentSteps} step={100} onChange={onSetSteps} />
    </AppModal>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm },
  headerTitle: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  distanceRow: { flexDirection: "row", gap: spacing.sm },
  distanceInput: {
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
  primaryButtonDisabled: {
    opacity: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: colors.cardBorder,
    marginVertical: spacing.lg,
  },
});
