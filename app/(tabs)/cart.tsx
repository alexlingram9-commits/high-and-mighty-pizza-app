import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/AppText";
import { Button } from "@/components/Button";
import { QtyStepper } from "@/components/QtyStepper";
import { Segmented } from "@/components/Segmented";
import { Summary } from "@/components/Summary";
import { useApp } from "@/context/AppState";
import { store } from "@/data/store";
import { hoursLabel, isOpen, upcomingSlots } from "@/lib/hours";
import { formatMoney } from "@/lib/money";
import { lineDetail, lineHasEstimate } from "@/lib/pricing";
import { colors, radius } from "@/theme";
import type { Fulfillment, TimeMode } from "@/types";

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const app = useApp();
  const slots = upcomingSlots().slice(0, 16);
  const openNow = isOpen();
  const defaultedTime = useRef(false);

  useEffect(() => {
    if (defaultedTime.current) return;
    defaultedTime.current = true;
    if (isOpen()) return;
    if (app.timeMode === "asap") app.setTimeMode("scheduled");
    if (!app.scheduledSlot) {
      const first = upcomingSlots()[0];
      if (first) app.setScheduledSlot(first.iso);
    }
  }, [app.scheduledSlot, app.setScheduledSlot, app.setTimeMode, app.timeMode]);

  return (
    <ScrollView testID="cart-screen" contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}>
      <AppText variant="title">Your order</AppText>
      <AppText variant="muted">{hoursLabel()}</AppText>

      <Segmented<Fulfillment>
        value={app.fulfillment}
        onChange={app.setFulfillment}
        options={[
          { value: "pickup", label: "Pickup" },
          { value: "delivery", label: "Delivery", disabled: !store.deliveryOffered },
        ]}
      />
      {app.fulfillment === "delivery" ? (
        <View style={styles.note}>
          <AppText variant="small">
            Sample delivery fee. The restaurant's public ordering page listed pickup only when this app was built.
            Confirm delivery before a real launch, or turn it off in data/store.ts.
          </AppText>
        </View>
      ) : null}

      <AppText variant="heading">{app.fulfillment === "delivery" ? "When should it arrive?" : "Pickup time"}</AppText>
      <Segmented<TimeMode>
        value={app.timeMode}
        onChange={app.setTimeMode}
        options={[
          { value: "asap", label: "ASAP", disabled: !openNow },
          { value: "scheduled", label: "Schedule" },
        ]}
      />
      {app.timeMode === "scheduled" ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.slots}>
          {slots.map((slot) => {
            const selected = app.scheduledSlot === slot.iso;
            return (
              <Pressable
                key={slot.iso}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => app.setScheduledSlot(slot.iso)}
                style={[styles.slot, selected && styles.slotOn]}
              >
                <AppText variant="small" style={{ color: selected ? colors.white : colors.ink, fontFamily: "Outfit_700Bold" }}>
                  {slot.label}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : (
        <AppText variant="muted">{openNow ? "We'll treat this as the next pie in the oven." : hoursLabel()}</AppText>
      )}

      {app.cart.length === 0 ? (
        <View style={styles.empty}>
          <AppText variant="title">Cart is empty</AppText>
          <AppText variant="muted">Add a pie, a side, or a weekday deal.</AppText>
          <Button label="Browse the menu" onPress={() => router.navigate("/(tabs)/menu")} />
        </View>
      ) : (
        <>
          <View style={styles.lines}>
            {app.cart.map((line) => (
              <View key={line.lineId} style={styles.line}>
                <Pressable
                  accessibilityRole="button"
                  disabled={Boolean(line.rewardId)}
                  onPress={() =>
                    router.push({ pathname: "/item/[id]", params: { id: line.itemId, lineId: line.lineId } })
                  }
                  style={{ flex: 1, gap: 4 }}
                >
                  <AppText variant="heading">{line.name}</AppText>
                  {lineDetail(line) ? <AppText variant="muted">{lineDetail(line)}</AppText> : null}
                  {line.rewardId ? (
                    <AppText variant="small" style={{ color: colors.sage }}>
                      Reward · Free
                    </AppText>
                  ) : null}
                  {lineHasEstimate(line) ? <AppText variant="muted">Estimated add-on</AppText> : null}
                  {!line.rewardId ? <AppText variant="muted">Tap to edit</AppText> : null}
                </Pressable>
                <View style={styles.lineSide}>
                  <AppText variant="price">
                    {line.unitPriceCents === 0 ? "Free" : formatMoney(line.unitPriceCents * line.quantity)}
                  </AppText>
                  <QtyStepper allowZero quantity={line.quantity} onChange={(quantity) => app.updateQty(line.lineId, quantity)} />
                </View>
              </View>
            ))}
          </View>
          {app.cashBack ? (
            <View style={styles.cashBack}>
              <View style={{ flex: 1, gap: 4 }}>
                <AppText variant="heading">{app.cashBack.name}</AppText>
                <AppText variant="muted">
                  {formatMoney(app.cashBack.cents)} off the food · {app.cashBack.points.toLocaleString("en-US")} points
                </AppText>
              </View>
              <Button small tone="ghost" label="Remove" onPress={app.clearCashBack} />
            </View>
          ) : null}
          <Summary quote={app.quote} fulfillment={app.fulfillment} signedIn={Boolean(app.user)} />
          <Button label={`Checkout · ${formatMoney(app.quote.totalCents)}`} onPress={() => router.push("/checkout")} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingBottom: 32, gap: 12 },
  note: { backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: 12 },
  slots: { gap: 8, paddingVertical: 4 },
  slot: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  slotOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  empty: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  lines: { gap: 10 },
  line: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  lineSide: { alignItems: "flex-end", gap: 8 },
  cashBack: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.goldSoft,
    borderRadius: radius.lg,
    padding: 14,
  },
});
