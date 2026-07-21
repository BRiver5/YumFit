import React, { useEffect } from "react";
import { View, StyleSheet, Text } from "react-native";
import Svg, { Circle, G } from "react-native-svg";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors, motion, typography } from "../theme";
import type { MacroSplit } from "../api/types";

interface Props {
  data: MacroSplit;
  size?: number;
  strokeWidth?: number;
  label: string;
}

const SEGMENT_ORDER: Array<{ key: keyof MacroSplit; color: string }> = [
  { key: "carbs_g", color: colors.carbs },
  { key: "protein_g", color: colors.protein },
  { key: "fat_g", color: colors.fat },
];

export function MacroDonut({ data, size = 130, strokeWidth = 18, label }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = data.carbs_g + data.protein_g + data.fat_g;

  const reveal = useSharedValue(0);
  useEffect(() => {
    reveal.value = 0;
    reveal.value = withTiming(1, motion.fill);
  }, [total]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: reveal.value,
    transform: [{ scale: 0.9 + reveal.value * 0.1 }],
  }));

  let cumulative = 0;
  const segments =
    total > 0
      ? SEGMENT_ORDER.map(({ key, color }) => {
          const value = data[key];
          const length = circumference * (value / total);
          const offset = -cumulative;
          cumulative += length;
          return { color, length, offset };
        })
      : [];

  return (
    <View style={styles.container}>
      <Animated.View style={animatedStyle}>
        <Svg width={size} height={size}>
          <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={colors.track}
              strokeWidth={strokeWidth}
              fill="none"
            />
            {segments.map((seg, i) => (
              <Circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${seg.length} ${circumference - seg.length}`}
                strokeDashoffset={seg.offset}
                fill="none"
              />
            ))}
          </G>
        </Svg>
      </Animated.View>
      <Text style={[typography.caption, styles.label]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  label: {
    marginTop: 8,
  },
});
