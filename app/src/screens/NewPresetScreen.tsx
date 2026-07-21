import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { X, Search, X as RemoveIcon } from "lucide-react-native";
import { Card } from "../components/Card";
import { PressableScale } from "../components/PressableScale";
import { Stepper } from "../components/Stepper";
import { FoodsApi, PresetsApi } from "../api/endpoints";
import { colors, radius, spacing, typography } from "../theme";
import type { Food } from "../api/types";
import type { RootStackParamList } from "../navigation/RootNavigator";

const ICON_OPTIONS = ["🍽️", "🥗", "🍲", "🌮", "🥪", "🍳"];

interface Ingredient {
  food: Food;
  quantity: number;
}

export function NewPresetScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "NewPreset">>();
  const presetId = route.params?.presetId;

  const [name, setName] = useState("");
  const [icon, setIcon] = useState(ICON_OPTIONS[1]);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Food[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loadingExisting, setLoadingExisting] = useState(!!presetId);

  useEffect(() => {
    if (!presetId) return;
    (async () => {
      try {
        const [allFoods, presets] = await Promise.all([
          FoodsApi.list(undefined, "all"),
          PresetsApi.list(),
        ]);
        const existing = presets.find((p) => p.id === presetId);
        if (existing) {
          setName(existing.name);
          setIcon(existing.icon);
          setIngredients(
            existing.ingredients.map((pi) => {
              const food =
                allFoods.find((f) => f.id === pi.food_id) ??
                ({
                  id: pi.food_id,
                  name: pi.food_name,
                  icon: pi.food_icon,
                  serving_desc: "",
                  kcal: pi.kcal / pi.quantity,
                  carbs_g: 0,
                  protein_g: 0,
                  fat_g: 0,
                  is_custom: false,
                } satisfies Food);
              return { food, quantity: pi.quantity };
            })
          );
        }
      } finally {
        setLoadingExisting(false);
      }
    })();
  }, [presetId]);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (search.trim().length === 0) {
        setResults([]);
        return;
      }
      try {
        setResults(await FoodsApi.list(search, "all"));
      } catch {
        setResults([]);
      }
    }, 250);
    return () => clearTimeout(timeout);
  }, [search]);

  function addIngredient(food: Food) {
    setIngredients((prev) => {
      const existing = prev.find((i) => i.food.id === food.id);
      if (existing) {
        return prev.map((i) => (i.food.id === food.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { food, quantity: 1 }];
    });
    setSearch("");
    setResults([]);
  }

  function updateQuantity(foodId: number, quantity: number) {
    setIngredients((prev) => prev.map((i) => (i.food.id === foodId ? { ...i, quantity } : i)));
  }

  function removeIngredient(foodId: number) {
    setIngredients((prev) => prev.filter((i) => i.food.id !== foodId));
  }

  const totalKcal = ingredients.reduce((sum, i) => sum + i.food.kcal * i.quantity, 0);
  const totalCarbs = ingredients.reduce((sum, i) => sum + i.food.carbs_g * i.quantity, 0);
  const totalProtein = ingredients.reduce((sum, i) => sum + i.food.protein_g * i.quantity, 0);
  const totalFat = ingredients.reduce((sum, i) => sum + i.food.fat_g * i.quantity, 0);

  async function savePreset() {
    if (!name.trim()) {
      Alert.alert("Name required", "Give your preset a name.");
      return;
    }
    if (ingredients.length === 0) {
      Alert.alert("Add ingredients", "Add at least one food to this preset.");
      return;
    }
    const payload = ingredients.map((i) => ({ food_id: i.food.id, quantity: i.quantity }));
    if (presetId) {
      await PresetsApi.update(presetId, name.trim(), icon, payload);
    } else {
      await PresetsApi.create(name.trim(), icon, payload);
    }
    navigation.goBack();
  }

  if (loadingExisting) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xxl }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={typography.sectionTitle}>{presetId ? "Edit preset" : "New preset"}</Text>
        <PressableScale onPress={() => navigation.goBack()} accessibilityLabel="Close">
          <X size={24} color={colors.textPrimary} />
        </PressableScale>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <TextInput
          style={styles.input}
          placeholder="Chicken & Apple"
          placeholderTextColor={colors.textSecondary}
          value={name}
          onChangeText={setName}
        />

        <Text style={[typography.caption, styles.label]}>Pick an icon</Text>
        <View style={styles.iconRow}>
          {ICON_OPTIONS.map((opt) => (
            <PressableScale
              key={opt}
              style={[styles.iconOption, icon === opt && { borderColor: colors.primary, borderWidth: 2 }]}
              onPress={() => setIcon(opt)}
            >
              <Text style={{ fontSize: 22 }}>{opt}</Text>
            </PressableScale>
          ))}
        </View>

        <Text style={[typography.caption, styles.label]}>Ingredients</Text>
        <View style={styles.searchBar}>
          <Search size={16} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search foods to add..."
            placeholderTextColor={colors.textSecondary}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {results.length > 0 && (
          <View style={styles.resultsList}>
            {results.map((food) => (
              <PressableScale key={food.id} style={styles.resultRow} onPress={() => addIngredient(food)}>
                <Text style={{ fontSize: 20 }}>{food.icon}</Text>
                <Text style={[typography.body, { flex: 1, marginLeft: spacing.sm }]}>{food.name}</Text>
                <Text style={typography.caption}>{Math.round(food.kcal)} kcal</Text>
              </PressableScale>
            ))}
          </View>
        )}

        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          {ingredients.map((ing) => (
            <View key={ing.food.id} style={styles.ingredientRow}>
              <Text style={{ fontSize: 20 }}>{ing.food.icon}</Text>
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <Text style={typography.body}>{ing.food.name}</Text>
                <Text style={typography.caption}>{Math.round(ing.food.kcal)} kcal</Text>
              </View>
              <Stepper value={ing.quantity} onChange={(v) => updateQuantity(ing.food.id, v)} min={1} />
              <PressableScale style={{ marginLeft: spacing.sm }} onPress={() => removeIngredient(ing.food.id)}>
                <RemoveIcon size={18} color={colors.danger} />
              </PressableScale>
            </View>
          ))}
        </View>

        <Card style={{ marginTop: spacing.lg }}>
          <View style={styles.totalRow}>
            <Text style={typography.cardTitle}>Total</Text>
            <Text style={[typography.cardTitle, { color: colors.primary }]}>
              {Math.round(totalKcal)} kcal
            </Text>
          </View>
          <Text style={typography.caption}>
            {totalCarbs.toFixed(1)}g Carbs · {totalProtein.toFixed(1)}g Protein · {totalFat.toFixed(1)}g Fat
          </Text>
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <PressableScale style={styles.primaryButton} onPress={savePreset}>
          <Text style={[typography.body, { color: colors.textOnPrimary }]}>
            {presetId ? "Save changes" : "Save preset"}
          </Text>
        </PressableScale>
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
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
  },
  label: { marginTop: spacing.lg, marginBottom: spacing.sm },
  iconRow: { flexDirection: "row", gap: spacing.sm },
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
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.textPrimary },
  resultsList: {
    marginTop: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    overflow: "hidden",
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.xs },
  footer: { padding: spacing.lg },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    alignItems: "center",
  },
});
