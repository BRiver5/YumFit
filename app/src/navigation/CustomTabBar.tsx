import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Home, BarChart3, Bookmark, Menu as MenuIcon, Plus } from "lucide-react-native";
import { PressableScale } from "../components/PressableScale";
import { colors, radius, spacing, typography } from "../theme";

const ICONS: Record<string, typeof Home> = {
  Home: Home,
  Progress: BarChart3,
  Presets: Bookmark,
  Menu: MenuIcon,
};

const LABELS: Record<string, string> = {
  Home: "Home",
  Progress: "Progress",
  Presets: "Presets",
  Menu: "Menu",
};

export function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
      {state.routes.map((route, index) => {
        if (route.name === "AddFoodTab") {
          return (
            <View key={route.key} style={styles.centerSlot}>
              <PressableScale
                style={styles.centerButton}
                scaleTo={0.92}
                onPress={() => navigation.getParent()?.navigate("AddFood")}
                accessibilityLabel="Add food"
              >
                <Plus size={28} color={colors.textOnPrimary} strokeWidth={2.5} />
              </PressableScale>
            </View>
          );
        }

        const Icon = ICONS[route.name];
        const isFocused = state.index === index;
        const color = isFocused ? colors.primary : colors.textSecondary;

        return (
          <PressableScale
            key={route.key}
            style={styles.tabButton}
            onPress={() => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }}
          >
            <Icon size={22} color={color} strokeWidth={isFocused ? 2.4 : 2} />
            <Text style={[typography.caption, { color, fontSize: 11, marginTop: 2 }]}>
              {LABELS[route.name]}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.cardBorder,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    ...Platform.select({
      android: { elevation: 8 },
      default: {},
    }),
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xs,
  },
  centerSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  centerButton: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -28,
    shadowColor: colors.shadow,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
    borderWidth: 4,
    borderColor: colors.background,
  },
});
