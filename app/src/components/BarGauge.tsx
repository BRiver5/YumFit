import React, { useEffect, useState } from "react";
import { View, StyleSheet, LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Text } from "react-native";
import { colors, radius, typography, motion, spacing } from "../theme";

interface Props {
  value: number;
  min: number;
  max: number;
  scaleMax: number;
}

export function BarGauge({ value, min, max, scaleMax }: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  const progress = useSharedValue(0);

  const safeScaleMax = scaleMax > 0 ? scaleMax : 1;
  const pct = Math.max(0, Math.min(1, value / safeScaleMax));
  const minPct = Math.max(0, Math.min(1, min / safeScaleMax));
  const maxPct = Math.max(0, Math.min(1, max / safeScaleMax));

  useEffect(() => {
    progress.value = withTiming(pct, motion.fill);
  }, [pct]);

  const fillStyle = useAnimatedStyle(() => ({
    width: trackWidth * progress.value,
  }));

  const onLayout = (e: LayoutChangeEvent) => setTrackWidth(e.nativeEvent.layout.width);

  return (
    <View>
      <View style={styles.track} onLayout={onLayout}>
        <View
          style={[
            styles.rangeHighlight,
            {
              left: `${minPct * 100}%`,
              width: `${Math.max(0, (maxPct - minPct) * 100)}%`,
            },
          ]}
        />
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      <View style={styles.labels}>
        <Text style={typography.caption}>0</Text>
        <Text style={typography.caption}>
          Target range {Math.round(min)}–{Math.round(max)}
        </Text>
        <Text style={typography.caption}>{Math.round(safeScaleMax)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    overflow: "hidden",
    justifyContent: "center",
  },
  rangeHighlight: {
    position: "absolute",
    top: 0,
    bottom: 0,
    backgroundColor: colors.primaryMuted,
  },
  fill: {
    height: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
});
