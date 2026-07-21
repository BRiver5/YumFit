import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Flame, Salad, Weight as WeightIcon, BarChart3 } from "lucide-react-native";
import { Card } from "../components/Card";
import { PressableScale } from "../components/PressableScale";
import { SegmentedControl } from "../components/SegmentedControl";
import { BarGauge } from "../components/BarGauge";
import { MacroDonut } from "../components/MacroDonut";
import { MacroLegend } from "../components/MacroLegend";
import { EmptyState } from "../components/EmptyState";
import { ErrorRetry } from "../components/ErrorRetry";
import { WeightModal } from "../components/WeightModal";
import { useFocusedQuery } from "../hooks/useFocusedQuery";
import { StatsApi, DeviceApi, MetricsApi } from "../api/endpoints";
import { colors, spacing, typography } from "../theme";
import type { Stats, Range, Device } from "../api/types";

export function ProgressScreen() {
  const [range, setRange] = useState<Range>("day");
  const [weightModalVisible, setWeightModalVisible] = useState(false);
  const statsQuery = useFocusedQuery<Stats>(() => StatsApi.get(range), [range]);
  const deviceQuery = useFocusedQuery<Device>(() => DeviceApi.get());

  const stats = statsQuery.data;
  const units = deviceQuery.data?.units ?? "kg";

  async function saveWeight(weight: number) {
    await MetricsApi.update({ weight });
    statsQuery.reload();
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={typography.sectionTitle}>Statistics</Text>

        <SegmentedControl
          value={range}
          onChange={setRange}
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />

        {statsQuery.error && !stats ? (
          <ErrorRetry message={statsQuery.error} onRetry={statsQuery.reload} />
        ) : !stats || !stats.has_data ? (
          <Card>
            <EmptyState icon={BarChart3} message="No entries yet — tap + to add your first meal" />
          </Card>
        ) : (
          <>
            <Card>
              <View style={styles.kcalRow}>
                <Text style={typography.statMedium}>{Math.round(stats.kcal_total)}</Text>
                <Text style={typography.caption}>Target: {Math.round(stats.kcal_target)} Kcal</Text>
              </View>
              <Text style={typography.caption}>Kcal {range === "day" ? "today" : `this ${range}`}</Text>
            </Card>

            <Card>
              <View style={styles.cardTitleRow}>
                <Flame size={16} color={colors.primary} />
                <Text style={typography.cardTitle}>Daily calories</Text>
              </View>
              <Text style={[typography.statMedium, { marginBottom: spacing.md }]}>
                {Math.round(stats.kcal_total)} kcal
              </Text>
              <BarGauge
                value={stats.kcal_total}
                min={stats.target_range.min}
                max={stats.target_range.max}
                scaleMax={Math.max(stats.target_range.max * 1.1, stats.kcal_total * 1.05)}
              />
            </Card>

            <Card>
              <View style={styles.cardTitleRow}>
                <Salad size={16} color={colors.primary} />
                <Text style={typography.cardTitle}>Nutrition info</Text>
              </View>
              <View style={styles.donutRow}>
                <MacroDonut data={stats.macros_recommended} label="Recommended" />
                <MacroDonut data={stats.macros_actual} label="Actual" />
              </View>
              <View style={{ marginTop: spacing.md }}>
                <MacroLegend />
              </View>
            </Card>

            <Card>
              <PressableScale onPress={() => setWeightModalVisible(true)}>
                <View style={styles.cardTitleRow}>
                  <WeightIcon size={16} color={colors.primary} />
                  <Text style={typography.cardTitle}>Weight</Text>
                </View>
                <Text style={typography.statMedium}>
                  {stats.weight ?? "—"} <Text style={typography.caption}>{units}</Text>
                </Text>
                <Text style={typography.caption}>tap to log</Text>
              </PressableScale>
            </Card>
          </>
        )}
      </ScrollView>

      <WeightModal
        visible={weightModalVisible}
        onClose={() => setWeightModalVisible(false)}
        currentWeight={stats?.weight ?? null}
        units={units}
        onSave={saveWeight}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
  kcalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs, marginBottom: spacing.md },
  donutRow: { flexDirection: "row", justifyContent: "space-evenly" },
});
