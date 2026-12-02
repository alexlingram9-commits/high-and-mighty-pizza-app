import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { Summary } from "@/components/Summary";
import { useApp } from "@/context/AppState";
import { formatDateTime } from "@/lib/hours";
import { formatMoney } from "@/lib/money";
import { DEMO_DECLINE_CARD, DEMO_SUCCESS_CARD, MOCK_PAYMENT_NOTICE } from "@/lib/payments";
import { colors, radius } from "@/theme";

export default function CheckoutScreen() {
  const app = useApp();
  const [name, setName] = useState(app.user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [cardName, setCardName] = useState(app.user?.name ?? "");
  const [cardNumber, setCardNumber] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  const when =
    app.timeMode === "asap" ? "ASAP" : app.scheduledSlot ? formatDateTime(app.scheduledSlot) : "Pick a time in the cart";

  const place = async () => {
    setError(null);
    setPlacing(true);
    const result = await app.placeOrder({
      contactName: name,
      contactPhone: phone,
      kitchenNote: note,
      card: { name: cardName, number: cardNumber, exp, cvc },
    });
    setPlacing(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.replace({ pathname: "/order/[id]", params: { id: result.orderId } });
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView testID="checkout-screen" contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        {app.cart.length === 0 ? (
          <>
            <AppText variant="title">Nothing to check out</AppText>
            <Button label="Back to the menu" onPress={() => router.dismissTo("/(tabs)/menu")} />
          </>
        ) : (
          <>
            <View style={styles.card}>
              <AppText variant="eyebrow">{app.fulfillment === "delivery" ? "DELIVERY" : "PICKUP"}</AppText>
              <AppText variant="heading">{when}</AppText>
              {app.fulfillment === "delivery" ? (
                <AppText variant="muted">{app.deliveryStreet || "Add an address below."}</AppText>
              ) : (
                <AppText variant="muted">7661 Monterey Rd, Gilroy</AppText>
              )}
              <Button small tone="ghost" label="Change in cart" onPress={() => router.back()} />
            </View>

            <Field label="Name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" />
            <Field
              label="Phone"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              placeholder="(408) 555-0100"
            />
            {app.fulfillment === "delivery" ? (
              <>
                <Field
                  label="Street address"
                  value={app.deliveryStreet}
                  onChangeText={app.setDeliveryStreet}
                  autoComplete="street-address"
                  placeholder="123 Example Ave"
                />
                <Field
                  label="Delivery notes"
                  value={app.deliveryNotes}
                  onChangeText={app.setDeliveryNotes}
                  placeholder="Gate code, apartment, leave at door"
                />
              </>
            ) : null}
            <Field label="Note for the kitchen" value={note} onChangeText={setNote} placeholder="Optional" />

            <Summary quote={app.quote} fulfillment={app.fulfillment} signedIn={Boolean(app.user)} />
            {!app.user ? (
              <Button small tone="soft" label="Sign in to earn points" onPress={() => router.push("/auth")} />
            ) : null}

            <View style={styles.pay}>
              <AppText variant="eyebrow">MOCK PAYMENT</AppText>
              <AppText variant="heading">Demo card</AppText>
              <AppText variant="small">{MOCK_PAYMENT_NOTICE}</AppText>
              <AppText variant="muted">
                Success: {DEMO_SUCCESS_CARD.replace(/(\d{4})(?=\d)/g, "$1 ").trim()}. Decline:{" "}
                {DEMO_DECLINE_CARD.replace(/(\d{4})(?=\d)/g, "$1 ").trim()}.
              </AppText>
              <Field label="Name on card" value={cardName} onChangeText={setCardName} autoComplete="cc-name" />
              <Field
                label="Card number"
                value={cardNumber}
                onChangeText={(value) => setCardNumber(formatCard(value))}
                keyboardType="number-pad"
                autoComplete="cc-number"
                placeholder="4242 4242 4242 4242"
              />
              <View style={styles.split}>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Exp"
                    value={exp}
                    onChangeText={(value) => setExp(formatExp(value))}
                    keyboardType="number-pad"
                    autoComplete="cc-exp"
                    placeholder="12/28"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Field
                    label="CVC"
                    value={cvc}
                    onChangeText={(value) => setCvc(value.replace(/\D/g, "").slice(0, 4))}
                    keyboardType="number-pad"
                    autoComplete="cc-csc"
                    placeholder="123"
                  />
                </View>
              </View>
            </View>

            {error ? (
              <View style={styles.error}>
                <AppText variant="small" style={{ color: colors.danger }}>
                  {error}
                </AppText>
              </View>
            ) : null}
            <Button
              label={placing ? "Placing demo order" : `Place demo order · ${formatMoney(app.quote.totalCents)}`}
              loading={placing}
              onPress={place}
            />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function formatCard(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

function formatExp(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  page: { padding: 20, gap: 14, paddingBottom: 40 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  pay: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.ember,
    backgroundColor: colors.goldSoft,
    borderRadius: radius.lg,
    padding: 16,
    gap: 10,
  },
  split: { flexDirection: "row", gap: 10 },
  error: { backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: 12 },
});
