import React, { useState } from "react";
import { View, Text, StyleSheet, LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { PressableScale } from "./PressableScale";
import { colors, radius, spacing, typography, motion } from "../theme";

interface Props<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  const [layouts, setLayouts] = useState<Record<string, { x: number; width: number }>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);

  const activeLayout = layouts[value];

  React.useEffect(() => {
    if (activeLayout) {
      x.value = withTiming(activeLayout.x, motion.toggle);
      width.value = withTiming(activeLayout.width, motion.toggle);
    }
  }, [activeLayout?.x, activeLayout?.width]);

  const highlightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
    width: width.value,
  }));

  return (
    <View style={styles.container}>
      {activeLayout && (
        <Animated.View style={[styles.highlight, highlightStyle]} />
      )}
      {options.map((opt) => (
        <PressableScale
          key={opt.value}
          style={styles.segment}
          onLayout={(e: LayoutChangeEvent) => {
            const { x: layoutX, width: layoutWidth } = e.nativeEvent.layout;
            setLayouts((prev) => ({
              ...prev,
              [opt.value]: { x: layoutX, width: layoutWidth },
            }));
          }}
          onPress={() => onChange(opt.value)}
        >
          <Text
            style={[
              typography.body,
              { color: value === opt.value ? colors.textOnPrimary : colors.textSecondary },
            ]}
          >
            {opt.label}
          </Text>
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.track,
    borderRadius: radius.pill,
    padding: 4,
    position: "relative",
  },
  segment: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  highlight: {
    position: "absolute",
    top: 4,
    bottom: 4,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
  },
});
