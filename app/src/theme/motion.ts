import { Easing } from "react-native-reanimated";

/**
 * Every animation in this app must go through these presets. Timing only —
 * no withSpring, no bounce/elastic easing, no overshoot. Keeps the whole
 * app's motion language calm and predictable.
 */
export const motion = {
  enter: { duration: 320, easing: Easing.out(Easing.cubic) },
  exit: { duration: 220, easing: Easing.in(Easing.cubic) },
  toggle: { duration: 260, easing: Easing.inOut(Easing.cubic) },
  fill: { duration: 700, easing: Easing.out(Easing.cubic) },
  pressIn: { duration: 80, easing: Easing.out(Easing.cubic) },
  pressOut: { duration: 120, easing: Easing.in(Easing.cubic) },
} as const;
