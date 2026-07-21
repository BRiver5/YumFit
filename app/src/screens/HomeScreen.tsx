import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Zap, Footprints, Droplet, Trash2 } from "lucide-react-native";
import { Card } from "../components/Card";
import { ProgressRing } from "../components/ProgressRing";
import { Stepper } from "../components/Stepper";
import { StepsModal } from "../components/StepsModal";
import { EmptyState } from "../components/EmptyState";
import { ErrorRetry } from "../components/ErrorRetry";
import { PressableScale } from "../components/PressableScale";
import { useFocusedQuery } from "../hooks/useFocusedQuery";
import { DeviceApi, MetricsApi, LogsApi } from "../api/endpoints";
import { colors, spacing, typography } from "../theme";
import type { Device, DailyMetric, DailyMetricUpdate, LogList } from "../api/types";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function HomeScreen() {
  const [expanded, setExpanded] = useState<"water" | null>(null);
  const [stepsModalVisible, setStepsModalVisible] = useState(false);

  const deviceQuery = useFocusedQuery<Device>(() => DeviceApi.get());
  const metricQuery = useFocusedQuery<DailyMetric>(() => MetricsApi.get());
  const logQuery = useFocusedQuery<LogList>(() => LogsApi.list("day"));

  const loading = deviceQuery.loading || metricQuery.loading || logQuery.loading;
  const error = deviceQuery.error || metricQuery.error || logQuery.error;

  const reloadAll = async () => {
    await Promise.all([deviceQuery.reload(), metricQuery.reload(), logQuery.reload()]);
  };

  if (error && !deviceQuery.data) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ErrorRetry message={error} onRetry={reloadAll} />
      </SafeAreaView>
    );
  }

  const target = deviceQuery.data?.daily_kcal_target ?? 2000;
  const consumed = logQuery.data?.total_kcal ?? 0;
  const left = Math.max(0, Math.round(target - consumed));
  const nickname = deviceQuery.data?.nickname;

  async function updateMetric(patch: DailyMetricUpdate) {
    if (!metricQuery.data) return;
    const optimistic = { ...metricQuery.data, ...patch };
    metricQuery.setData(optimistic);
    await MetricsApi.update(patch);
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={typography.greeting}>{greeting()}</Text>
          <Text style={typography.name}>{nickname || "there"}</Text>
        </View>

        <Card>
          <View style={styles.cardTitleRow}>
            <Zap size={16} color={colors.primary} />
            <Text style={typography.cardTitle}>Daily intake</Text>
          </View>
          <View style={styles.ringWrap}>
            <ProgressRing progress={target > 0 ? consumed / target : 0} size={220} strokeWidth={18}>
              <Text style={typography.statBig}>{Math.round(consumed)}</Text>
              <Text style={typography.caption}>of {Math.round(target)} kcal</Text>
              <Text style={[typography.body, { color: colors.primary, marginTop: 4 }]}>
                {left} left
              </Text>
            </ProgressRing>
          </View>
        </Card>

        <View style={styles.row}>
          <Card style={styles.halfCard}>
            <PressableScale onPress={() => setStepsModalVisible(true)}>
              <Footprints size={20} color={colors.primary} />
              <Text style={[typography.statMedium, styles.metricNumber]}>
                {metricQuery.data?.steps ?? 0}
              </Text>
              <Text style={typography.caption}>steps · tap to log</Text>
            </PressableScale>
          </Card>

          <Card style={styles.halfCard}>
            <PressableScale onPress={() => setExpanded(expanded === "water" ? null : "water")}>
              <Droplet size={20} color={colors.primary} />
              <Text style={[typography.statMedium, styles.metricNumber]}>
                {metricQuery.data?.water_glasses ?? 0}
              </Text>
              <Text style={typography.caption}>glasses · tap to edit</Text>
            </PressableScale>
            {expanded === "water" && (
              <View style={styles.stepperRow}>
                <Stepper
                  value={metricQuery.data?.water_glasses ?? 0}
                  step={1}
                  onChange={(v) => updateMetric({ water_glasses: v })}
                />
              </View>
            )}
          </Card>
        </View>

        <View style={styles.logHeader}>
          <Text style={typography.sectionTitle}>Today's log</Text>
          <Text style={[typography.body, { color: colors.primary }]}>
            {Math.round(consumed)} kcal
          </Text>
        </View>

        {loading && !logQuery.data ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
        ) : logQuery.data && logQuery.data.entries.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            {logQuery.data.entries.map((entry) => (
              <View key={entry.id} style={styles.logRow}>
                <Text style={styles.logIcon}>{entry.food_icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={typography.body}>{entry.food_name}</Text>
                  <Text style={typography.caption}>
                    {entry.quantity} × {entry.serving_desc}
                  </Text>
                </View>
                <Text style={typography.body}>{Math.round(entry.kcal)} kcal</Text>
                <PressableScale
                  style={styles.deleteButton}
                  onPress={async () => {
                    await LogsApi.remove(entry.id);
                    logQuery.reload();
                  }}
                >
                  <Trash2 size={16} color={colors.textSecondary} />
                </PressableScale>
              </View>
            ))}
          </View>
        ) : (
          <EmptyState icon={Zap} message="No entries yet — tap + to add your first meal" />
        )}
      </ScrollView>

      <StepsModal
        visible={stepsModalVisible}
        onClose={() => setStepsModalVisible(false)}
        currentSteps={metricQuery.data?.steps ?? 0}
        units={deviceQuery.data?.units ?? "kg"}
        onAddSteps={(steps) => updateMetric({ steps: (metricQuery.data?.steps ?? 0) + steps })}
        onSetSteps={(steps) => updateMetric({ steps })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
  header: { gap: 2, marginTop: spacing.sm },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs, marginBottom: spacing.md },
  ringWrap: { alignItems: "center" },
  row: { flexDirection: "row", gap: spacing.lg },
  halfCard: { flex: 1 },
  metricNumber: { marginTop: spacing.sm },
  stepperRow: { marginTop: spacing.md },
  logHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  logRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.md,
  },
  logIcon: { fontSize: 24 },
  deleteButton: { padding: spacing.xs },
});
