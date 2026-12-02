import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { Button } from "@/components/Button";
import { StatusTracker } from "@/components/StatusTracker";
import { useApp } from "@/context/AppState";
import { formatDateTime } from "@/lib/hours";
import { formatMoney, formatPoints } from "@/lib/money";
import { lineDetail } from "@/lib/pricing";
import { orderStatus } from "@/lib/orders";
import { colors, radius } from "@/theme";

export default function OrderScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { orders, reorder } = useApp();
  const order = orders.find((entry) => entry.id === id);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!order) {
    return (
      <View style={styles.missing}>
        <AppText variant="title">We couldn't find that order on this phone.</AppText>
        <Button label="Back home" onPress={() => router.dismissTo("/(tabs)")} />
      </View>
    );
  }

  const status = orderStatus(order.createdAt, now);

  return (
    <ScrollView testID="order-screen" contentContainerStyle={styles.page}>
      <AppText variant="eyebrow">ORDER {order.number}</AppText>
      <AppText variant="title">You're all set.</AppText>
      <StatusTracker status={status} fulfillment={order.fulfillment} />

      <View style={styles.card}>
        <AppText variant="heading">{order.fulfillment === "delivery" ? "Delivery" : "Pickup"}</AppText>
        <AppText variant="body">{order.timeMode === "asap" ? "ASAP" : formatDateTime(order.scheduledFor ?? order.createdAt)}</AppText>
        {order.deliveryStreet ? <AppText variant="muted">{order.deliveryStreet}</AppText> : (
          <AppText variant="muted">7661 Monterey Rd, Gilroy</AppText>
        )}
        <AppText variant="muted">
          {order.contactName} · {order.contactPhone}
        </AppText>
        {order.kitchenNote ? <AppText variant="muted">Note: {order.kitchenNote}</AppText> : null}
      </View>

      <View style={styles.card}>
        {order.items.map((line) => (
          <View key={line.lineId} style={styles.line}>
            <View style={{ flex: 1 }}>
              <AppText variant="body">
                {line.quantity} × {line.name}
              </AppText>
              {lineDetail(line) ? <AppText variant="muted">{lineDetail(line)}</AppText> : null}
            </View>
            <AppText variant="price">{line.unitPriceCents === 0 ? "Free" : formatMoney(line.unitPriceCents * line.quantity)}</AppText>
          </View>
        ))}
        {(order.cashBackCents ?? 0) > 0 ? (
          <View style={styles.line}>
            <AppText variant="body">Cash back</AppText>
            <AppText variant="price">-{formatMoney(order.cashBackCents ?? 0)}</AppText>
          </View>
        ) : null}
        <View style={styles.rule} />
        <View style={styles.line}>
          <AppText variant="heading">Total</AppText>
          <AppText variant="heading">{formatMoney(order.totalCents)}</AppText>
        </View>
        <AppText variant="muted">Est. tax {formatMoney(order.taxCents)} is included in the total.</AppText>
      </View>

      <View style={styles.card}>
        <AppText variant="eyebrow">DEMO CARD</AppText>
        <AppText variant="body">Ending in {order.payment.last4}</AppText>
        <AppText variant="muted">No charge was made. Reference {order.payment.transactionId}.</AppText>
        {order.pointsEarned > 0 ? (
          <AppText variant="body" style={{ color: colors.sage }}>
            You earned {formatPoints(order.pointsEarned)} points.
          </AppText>
        ) : (
          <AppText variant="muted">No points were earned on this order.</AppText>
        )}
        {order.pointsRedeemed > 0 ? (
          <AppText variant="muted">{formatPoints(order.pointsRedeemed)} points redeemed.</AppText>
        ) : null}
      </View>

      <Button
        label="Reorder"
        tone="dark"
        onPress={() => {
          const result = reorder(order.id);
          if (result.ok) router.dismissTo("/(tabs)/cart");
        }}
      />
      <Button label="Back to the menu" tone="ghost" onPress={() => router.dismissTo("/(tabs)/menu")} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, gap: 14, paddingBottom: 40 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  line: { flexDirection: "row", gap: 12, justifyContent: "space-between" },
  rule: { height: 1, backgroundColor: colors.line },
  missing: { flex: 1, padding: 24, gap: 16, justifyContent: "center" },
});
