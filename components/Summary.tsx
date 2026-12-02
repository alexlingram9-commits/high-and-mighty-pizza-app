import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { formatMoney, formatPoints } from "@/lib/money";
import type { Quote } from "@/lib/pricing";
import { store } from "@/data/store";
import { colors, radius } from "@/theme";
import type { Fulfillment } from "@/types";

export function Summary({
  quote,
  fulfillment,
  signedIn,
}: {
  quote: Quote;
  fulfillment: Fulfillment;
  signedIn: boolean;
}) {
  const taxPercent = (store.taxRate * 100).toFixed(2);
  return (
    <View style={styles.card}>
      <Row label="Food" value={formatMoney(quote.foodMenuCents)} />
      {quote.rewardSavingsCents > 0 ? (
        <Row label="Rewards" value={`-${formatMoney(quote.rewardSavingsCents)}`} accent />
      ) : null}
      {quote.cashBackCents > 0 ? (
        <Row label="Cash back" value={`-${formatMoney(quote.cashBackCents)}`} accent />
      ) : null}
      {fulfillment === "delivery" ? (
        <Row
          label={store.deliveryFeeIsSample ? "Delivery (sample)" : "Delivery"}
          value={formatMoney(quote.deliveryFeeCents)}
        />
      ) : null}
      <Row label={`Est. tax (${taxPercent}%)`} value={formatMoney(quote.taxCents)} />
      <View style={styles.rule} />
      <Row label="Total" value={formatMoney(quote.totalCents)} strong />
      <AppText variant="muted">
        Tax is an estimate of Gilroy's combined sales tax on the food. It is not a final charge.
      </AppText>
      <AppText variant="small" style={{ color: colors.sage }}>
        {signedIn
          ? `You'll earn ${formatPoints(quote.pointsToEarn)} points`
          : `Sign in to earn ${formatPoints(quote.pointsToEarn)} points on this order`}
      </AppText>
    </View>
  );
}

function Row({
  label,
  value,
  strong,
  accent,
}: {
  label: string;
  value: string;
  strong?: boolean;
  accent?: boolean;
}) {
  return (
    <View style={styles.row}>
      <AppText variant={strong ? "heading" : "body"}>{label}</AppText>
      <AppText variant={strong ? "heading" : "price"} style={accent ? { color: colors.sage } : undefined}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  rule: { height: 1, backgroundColor: colors.line, marginVertical: 4 },
});
