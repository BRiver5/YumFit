import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { X, Search, ChevronLeft } from "lucide-react-native";
import { Card } from "../components/Card";
import { PressableScale } from "../components/PressableScale";
import { SegmentedControl } from "../components/SegmentedControl";
import { Stepper } from "../components/Stepper";
import { EmptyState } from "../components/EmptyState";
import { FoodsApi, LogsApi, PresetsApi } from "../api/endpoints";
import { colors, radius, spacing, typography } from "../theme";
import type { Food, Preset, FoodCreate } from "../api/types";

type FilterTab = "all" | "presets" | "custom";

const ICON_OPTIONS = ["🍽️", "🥗", "🍲", "🌮", "🥪", "🍳"];

export function AddFoodScreen() {
  const navigation = useNavigation();
  const [filter, setFilter] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [customDraft, setCustomDraft] = useState<FoodCreate>({
    name: "",
    icon: ICON_OPTIONS[0],
    serving_desc: "1 serving",
    kcal: 0,
    carbs_g: 0,
    protein_g: 0,
    fat_g: 0,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (filter === "presets") {
        setPresets(await PresetsApi.list());
      } else {
        setFoods(await FoodsApi.list(search || undefined, filter === "custom" ? "custom" : "all"));
      }
    } catch {
      // Defensive: leave previous data on screen rather than crash
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  useEffect(() => {
    const timeout = setTimeout(load, 250);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function confirmAdd() {
    if (!selectedFood) return;
    await LogsApi.create(selectedFood.id, quantity);
    setSelectedFood(null);
    setQuantity(1);
    navigation.goBack();
  }

  async function logPreset(preset: Preset) {
    await PresetsApi.log(preset.id);
    navigation.goBack();
  }

  async function saveCustomFood() {
    if (!customDraft.name.trim() || customDraft.kcal <= 0) {
      Alert.alert("Missing info", "Give your food a name and a kcal value above zero.");
      return;
    }
    await FoodsApi.create(customDraft);
    setCreatingCustom(false);
    setCustomDraft({ ...customDraft, name: "", kcal: 0, carbs_g: 0, protein_g: 0, fat_g: 0 });
    setFilter("custom");
    load();
  }

  if (selectedFood) {
    const scaledKcal = selectedFood.kcal * quantity;
    const scaledCarbs = selectedFood.carbs_g * quantity;
    const scaledProtein = selectedFood.protein_g * quantity;
    const scaledFat = selectedFood.fat_g * quantity;
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.header}>
          <PressableScale onPress={() => setSelectedFood(null)} accessibilityLabel="Back">
            <ChevronLeft size={24} color={colors.textPrimary} />
          </PressableScale>
          <Text style={typography.sectionTitle}>{selectedFood.name}</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.confirmBody}>
          <Text style={styles.bigIcon}>{selectedFood.icon}</Text>
          <Text style={typography.caption}>{selectedFood.serving_desc} per unit</Text>
          <View style={{ marginTop: spacing.xl }}>
            <Stepper value={quantity} onChange={setQuantity} min={0.5} step={0.5} decimals={1} />
          </View>
          <Card style={{ marginTop: spacing.xl, width: "100%" }}>
            <Text style={typography.statMedium}>{Math.round(scaledKcal)} kcal</Text>
            <Text style={typography.caption}>
              {scaledCarbs.toFixed(1)}g carbs · {scaledProtein.toFixed(1)}g protein · {scaledFat.toFixed(1)}g fat
            </Text>
          </Card>
          <PressableScale style={styles.primaryButton} onPress={confirmAdd}>
            <Text style={[typography.body, { color: colors.textOnPrimary }]}>Add to today's log</Text>
          </PressableScale>
        </View>
      </SafeAreaView>
    );
  }

  if (creatingCustom) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.header}>
          <PressableScale onPress={() => setCreatingCustom(false)} accessibilityLabel="Back">
            <ChevronLeft size={24} color={colors.textPrimary} />
          </PressableScale>
          <Text style={typography.sectionTitle}>New custom food</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.confirmBody}>
          <TextInput
            style={styles.input}
            placeholder="Food name"
            placeholderTextColor={colors.textSecondary}
            value={customDraft.name}
            onChangeText={(name) => setCustomDraft({ ...customDraft, name })}
          />
          <View style={styles.iconRow}>
            {ICON_OPTIONS.map((icon) => (
              <PressableScale
                key={icon}
                style={[
                  styles.iconOption,
                  customDraft.icon === icon && { borderColor: colors.primary, borderWidth: 2 },
                ]}
                onPress={() => setCustomDraft({ ...customDraft, icon })}
              >
                <Text style={{ fontSize: 22 }}>{icon}</Text>
              </PressableScale>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder="Serving description (e.g. 1 cup)"
            placeholderTextColor={colors.textSecondary}
            value={customDraft.serving_desc}
            onChangeText={(serving_desc) => setCustomDraft({ ...customDraft, serving_desc })}
          />
          <TextInput
            style={styles.input}
            placeholder="Kcal"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numeric"
            value={customDraft.kcal ? String(customDraft.kcal) : ""}
            onChangeText={(v) => setCustomDraft({ ...customDraft, kcal: Number(v) || 0 })}
          />
          <View style={styles.row3}>
            <TextInput
              style={[styles.input, styles.thirdInput]}
              placeholder="Carbs g"
              placeholderTextColor={colors.textSecondary}
              keyboardType="numeric"
              value={customDraft.carbs_g ? String(customDraft.carbs_g) : ""}
              onChangeText={(v) => setCustomDraft({ ...customDraft, carbs_g: Number(v) || 0 })}
            />
            <TextInput
              style={[styles.input, styles.thirdInput]}
              placeholder="Protein g"
              placeholderTextColor={colors.textSecondary}
              keyboardType="numeric"
              value={customDraft.protein_g ? String(customDraft.protein_g) : ""}
              onChangeText={(v) => setCustomDraft({ ...customDraft, protein_g: Number(v) || 0 })}
            />
            <TextInput
              style={[styles.input, styles.thirdInput]}
              placeholder="Fat g"
              placeholderTextColor={colors.textSecondary}
              keyboardType="numeric"
              value={customDraft.fat_g ? String(customDraft.fat_g) : ""}
              onChangeText={(v) => setCustomDraft({ ...customDraft, fat_g: Number(v) || 0 })}
            />
          </View>
          <PressableScale style={styles.primaryButton} onPress={saveCustomFood}>
            <Text style={[typography.body, { color: colors.textOnPrimary }]}>Save custom food</Text>
          </PressableScale>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={typography.sectionTitle}>Add food</Text>
        <PressableScale onPress={() => navigation.goBack()} accessibilityLabel="Close">
          <X size={24} color={colors.textPrimary} />
        </PressableScale>
      </View>

      <View style={styles.searchBar}>
        <Search size={16} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search foods..."
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={{ paddingHorizontal: spacing.lg, marginBottom: spacing.md }}>
        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All Foods" },
            { value: "presets", label: "My Presets" },
            { value: "custom", label: "Custom" },
          ]}
        />
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
        ) : filter === "presets" ? (
          presets.length === 0 ? (
            <EmptyState icon={Search} message="No presets yet — create one below" />
          ) : (
            <View style={styles.gridInner}>
              {presets.map((preset) => (
                <PressableScale key={preset.id} style={styles.foodCard} onPress={() => logPreset(preset)}>
                  <Text style={styles.foodIcon}>{preset.icon}</Text>
                  <Text style={typography.body}>{preset.name}</Text>
                  <Text style={styles.kcalText}>{Math.round(preset.total_kcal)} kcal</Text>
                </PressableScale>
              ))}
            </View>
          )
        ) : foods.length === 0 ? (
          <EmptyState icon={Search} message="No foods found" />
        ) : (
          <View style={styles.gridInner}>
            {foods.map((food) => (
              <PressableScale
                key={food.id}
                style={styles.foodCard}
                onPress={() => {
                  setSelectedFood(food);
                  setQuantity(1);
                }}
              >
                <Text style={styles.foodIcon}>{food.icon}</Text>
                <Text style={typography.body}>{food.name}</Text>
                <Text style={styles.kcalText}>{Math.round(food.kcal)} kcal</Text>
                <Text style={typography.caption}>{food.serving_desc}</Text>
              </PressableScale>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <PressableScale
          style={styles.secondaryButton}
          onPress={() => (navigation as any).navigate("NewPreset")}
        >
          <Text style={[typography.body, { color: colors.primary }]}>+ Create preset</Text>
        </PressableScale>
        {filter === "custom" && (
          <PressableScale style={[styles.secondaryButton, { marginTop: spacing.sm }]} onPress={() => setCreatingCustom(true)}>
            <Text style={[typography.body, { color: colors.primary }]}>+ New custom food</Text>
          </PressableScale>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.textPrimary },
  grid: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  gridInner: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  foodCard: {
    width: "47%",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 2,
  },
  foodIcon: { fontSize: 28, marginBottom: spacing.xs },
  kcalText: { ...typography.body, color: colors.primary },
  footer: { padding: spacing.lg, paddingBottom: spacing.xl },
  secondaryButton: {
    alignItems: "center",
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryMuted,
  },
  confirmBody: { alignItems: "center", padding: spacing.xl, gap: spacing.xs },
  bigIcon: { fontSize: 56 },
  primaryButton: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.pill,
    width: "100%",
    alignItems: "center",
  },
  input: {
    width: "100%",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  row3: { flexDirection: "row", gap: spacing.sm, width: "100%" },
  thirdInput: { flex: 1 },
  iconRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md },
  iconOption: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
});
