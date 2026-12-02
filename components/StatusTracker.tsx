import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { statusDetail, statusLabel } from "@/lib/orders";
import { colors, radius } from "@/theme";
import type { Fulfillment, OrderStatus } from "@/types";

const STEPS: OrderStatus[] = ["received", "preparing", "ready"];

export function StatusTracker({
  status,
  fulfillment,
}: {
  status: OrderStatus;
  fulfillment: Fulfillment;
}) {
  const active = STEPS.indexOf(status);
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        {STEPS.map((step, index) => {
          const done = index <= active;
          return (
            <View key={step} style={styles.step}>
              {index > 0 ? <View style={[styles.line, done && styles.lineDone]} /> : <View style={styles.lineGap} />}
              <View style={[styles.dot, done && styles.dotDone]} />
              <AppText variant="small" style={[styles.stepLabel, done && styles.stepLabelDone]}>
                {statusLabel(step)}
              </AppText>
            </View>
          );
        })}
      </View>
      <AppText variant="heading">{statusDetail(status, fulfillment)}</AppText>
      <AppText variant="muted">Demo timer, not a live kitchen. It moves on its own so you can see the steps.</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  row: { flexDirection: "row", alignItems: "flex-start" },
  step: { flex: 1, alignItems: "center", gap: 8 },
  line: { position: "absolute", left: "-50%", right: "50%", top: 7, height: 3, backgroundColor: colors.line },
  lineDone: { backgroundColor: colors.sage },
  lineGap: { height: 3 },
  dot: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.line },
  dotDone: { backgroundColor: colors.sage },
  stepLabel: { color: colors.muted, textAlign: "center" },
  stepLabelDone: { color: colors.ink, fontFamily: "Outfit_700Bold" },
});
