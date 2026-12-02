import * as Haptics from "expo-haptics";
import { ActivityIndicator, Platform, Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";

import { AppText } from "@/components/AppText";
import { colors, radius } from "@/theme";

type Tone = "primary" | "dark" | "ghost" | "soft";

export function Button({
  label,
  onPress,
  tone = "primary",
  disabled,
  loading,
  small,
  style,
}: {
  label: string;
  onPress: () => void;
  tone?: Tone;
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = tones[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled || loading) }}
      disabled={disabled || loading}
      onPress={() => {
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
        onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        { backgroundColor: palette.bg, borderColor: palette.border },
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <AppText variant={small ? "small" : "body"} style={{ color: palette.fg, fontFamily: "Outfit_700Bold" }}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const tones: Record<Tone, { bg: string; fg: string; border: string }> = {
  primary: { bg: colors.tomato, fg: colors.white, border: colors.tomato },
  dark: { bg: colors.ink, fg: colors.white, border: colors.ink },
  ghost: { bg: "transparent", fg: colors.ink, border: colors.line },
  soft: { bg: colors.goldSoft, fg: colors.ink, border: colors.goldSoft },
};

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderWidth: 1,
  },
  small: { minHeight: 42, paddingHorizontal: 14, borderRadius: radius.sm },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.88 },
});
