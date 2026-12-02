import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { colors, radius } from "@/theme";

export function QtyStepper({
  quantity,
  onChange,
  allowZero = false,
}: {
  quantity: number;
  onChange: (quantity: number) => void;
  /** When true, the minus button at 1 becomes a remove button. */
  allowZero?: boolean;
}) {
  const atFloor = quantity <= 1;
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={allowZero && atFloor ? "Remove item" : "Decrease quantity"}
        disabled={!allowZero && atFloor}
        onPress={() => onChange(quantity - 1)}
        style={styles.button}
      >
        <Ionicons
          name={allowZero && atFloor ? "trash-outline" : "remove"}
          size={18}
          color={!allowZero && atFloor ? colors.muted : colors.ink}
        />
      </Pressable>
      <AppText variant="heading" style={styles.count}>
        {quantity}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        onPress={() => onChange(quantity + 1)}
        style={styles.button}
      >
        <Ionicons name="add" size={18} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
  },
  button: { width: 42, height: 42, alignItems: "center", justifyContent: "center" },
  count: { minWidth: 24, textAlign: "center" },
});
