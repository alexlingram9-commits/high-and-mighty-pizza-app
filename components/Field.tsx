import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";

import { AppText } from "@/components/AppText";
import { colors, radius } from "@/theme";

export function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.wrap}>
      <AppText variant="eyebrow" style={styles.label}>
        {label}
      </AppText>
      <TextInput
        placeholderTextColor={colors.muted}
        accessibilityLabel={label}
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { color: colors.muted, letterSpacing: 0.6 },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontFamily: "Outfit_500Medium",
    fontSize: 16,
    color: colors.ink,
  },
});
