import React from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Bookmark, Pencil, Trash2 } from "lucide-react-native";
import { Card } from "../components/Card";
import { PressableScale } from "../components/PressableScale";
import { EmptyState } from "../components/EmptyState";
import { ErrorRetry } from "../components/ErrorRetry";
import { useFocusedQuery } from "../hooks/useFocusedQuery";
import { PresetsApi } from "../api/endpoints";
import { colors, radius, spacing, typography } from "../theme";
import type { Preset } from "../api/types";

export function PresetsScreen() {
  const navigation = useNavigation();
  const presetsQuery = useFocusedQuery<Preset[]>(() => PresetsApi.list());

  async function logPreset(preset: Preset) {
    await PresetsApi.log(preset.id);
    Alert.alert("Logged", `${preset.name} added to today's log.`);
    presetsQuery.reload();
  }

  function confirmDelete(preset: Preset) {
    Alert.alert("Delete preset", `Remove "${preset.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await PresetsApi.remove(preset.id);
          presetsQuery.reload();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={typography.sectionTitle}>Presets</Text>

        {presetsQuery.error && !presetsQuery.data ? (
          <ErrorRetry message={presetsQuery.error} onRetry={presetsQuery.reload} />
        ) : presetsQuery.loading && !presetsQuery.data ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
        ) : !presetsQuery.data || presetsQuery.data.length === 0 ? (
          <Card>
            <EmptyState icon={Bookmark} message="No presets yet — create one from the + button" />
          </Card>
        ) : (
          <View style={{ gap: spacing.md }}>
            {presetsQuery.data.map((preset) => (
              <Card key={preset.id} style={styles.row}>
                <Text style={styles.icon}>{preset.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={typography.cardTitle}>{preset.name}</Text>
                  <Text style={typography.caption}>{Math.round(preset.total_kcal)} kcal</Text>
                </View>
                <PressableScale
                  style={[styles.iconButton, { backgroundColor: colors.primaryMuted }]}
                  onPress={() => (navigation as any).navigate("NewPreset", { presetId: preset.id })}
                >
                  <Pencil size={16} color={colors.primary} />
                </PressableScale>
                <PressableScale style={styles.iconButton} onPress={() => confirmDelete(preset)}>
                  <Trash2 size={16} color={colors.danger} />
                </PressableScale>
                <PressableScale style={styles.logButton} onPress={() => logPreset(preset)}>
                  <Text style={[typography.caption, { color: colors.textOnPrimary }]}>Log this</Text>
                </PressableScale>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  icon: { fontSize: 26 },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  logButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
});
