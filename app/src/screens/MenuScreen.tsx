import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { Info, RotateCcw } from "lucide-react-native";
import { Card } from "../components/Card";
import { PressableScale } from "../components/PressableScale";
import { SegmentedControl } from "../components/SegmentedControl";
import { DeviceApi } from "../api/endpoints";
import { colors, radius, spacing, typography } from "../theme";
import type { Device } from "../api/types";

export function MenuScreen() {
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);
  const [nickname, setNickname] = useState("");
  const [kcalTarget, setKcalTarget] = useState("2000");

  useEffect(() => {
    (async () => {
      try {
        const data = await DeviceApi.get();
        setDevice(data);
        setNickname(data.nickname ?? "");
        setKcalTarget(String(data.daily_kcal_target));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function saveNickname() {
    const updated = await DeviceApi.update({ nickname: nickname.trim() || null });
    setDevice(updated);
  }

  async function saveKcalTarget() {
    const value = Math.round(Number(kcalTarget));
    if (!value || value < 500 || value > 10000) {
      Alert.alert("Invalid target", "Enter a daily kcal target between 500 and 10000.");
      setKcalTarget(String(device?.daily_kcal_target ?? 2000));
      return;
    }
    const updated = await DeviceApi.update({ daily_kcal_target: value });
    setDevice(updated);
  }

  async function changeUnits(units: "kg" | "lb") {
    const updated = await DeviceApi.update({ units });
    setDevice(updated);
  }

  function confirmReset() {
    Alert.alert(
      "Reset all data",
      "This clears all logged food, presets, metrics, and custom foods on this device. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await DeviceApi.reset();
            Alert.alert("Done", "All data has been cleared.");
          },
        },
      ]
    );
  }

  if (loading || !device) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xxl }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={typography.sectionTitle}>Menu</Text>

        <Card>
          <Text style={typography.cardTitle}>Nickname</Text>
          <Text style={[typography.caption, { marginBottom: spacing.sm }]}>
            Shown in the Home greeting
          </Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Lion"
            placeholderTextColor={colors.textSecondary}
            value={nickname}
            onChangeText={setNickname}
            onBlur={saveNickname}
          />
        </Card>

        <Card>
          <Text style={typography.cardTitle}>Daily kcal target</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={kcalTarget}
            onChangeText={setKcalTarget}
            onBlur={saveKcalTarget}
          />
        </Card>

        <Card>
          <Text style={[typography.cardTitle, { marginBottom: spacing.sm }]}>Units</Text>
          <SegmentedControl
            value={device.units}
            onChange={changeUnits}
            options={[
              { value: "kg", label: "kg" },
              { value: "lb", label: "lb" },
            ]}
          />
        </Card>

        <PressableScale style={styles.resetRow} onPress={confirmReset}>
          <RotateCcw size={18} color={colors.danger} />
          <Text style={[typography.body, { color: colors.danger }]}>Reset all data</Text>
        </PressableScale>

        <Card>
          <View style={styles.aboutRow}>
            <Info size={16} color={colors.primary} />
            <Text style={typography.cardTitle}>About</Text>
          </View>
          <Text style={typography.body}>YumFit: Healthy Meal Planner</Text>
          <Text style={typography.caption}>Healthy food that actually tastes good</Text>
          <Text style={[typography.caption, { marginTop: spacing.sm }]}>
            Version {Constants.expoConfig?.version ?? "1.0.0"}
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
  },
  resetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  aboutRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs, marginBottom: spacing.sm },
});
