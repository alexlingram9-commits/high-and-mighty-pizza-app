import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/AppText";
import { Button } from "@/components/Button";
import { StoreCard } from "@/components/StoreCard";
import { useApp } from "@/context/AppState";
import { getItem } from "@/data/menu";
import { formatDateTime } from "@/lib/hours";
import { formatMoney, formatPoints } from "@/lib/money";
import { orderStatus, statusLabel } from "@/lib/orders";
import { displayPrice } from "@/lib/pricing";
import { colors, radius } from "@/theme";

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const { user, points, favorites, orders, signOut, reorder } = useApp();
  const [now] = useState(() => Date.now());

  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}>
      <AppText variant="title">Account</AppText>
      {user ? (
        <View style={styles.profile}>
          <AppText variant="heading">{user.name}</AppText>
          <AppText variant="muted">{user.email}</AppText>
          <AppText variant="price">{formatPoints(points)} points</AppText>
          <Button small tone="ghost" label="Sign out" onPress={signOut} />
        </View>
      ) : (
        <View style={styles.profile}>
          <AppText variant="heading">You're ordering as a guest</AppText>
          <AppText variant="muted">
            Create an account on this phone to earn points, save favorites, and reorder. Nothing is sent to a server.
          </AppText>
          <Button label="Sign in or create account" onPress={() => router.push("/auth")} />
        </View>
      )}

      <AppText variant="heading">Favorites</AppText>
      {favorites.length === 0 ? (
        <AppText variant="muted">Tap the heart on a menu item to save it.</AppText>
      ) : (
        favorites.map((id) => {
          const item = getItem(id);
          if (!item) return null;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: "/item/[id]", params: { id } })}
              style={styles.row}
            >
              <AppText variant="body" style={{ flex: 1 }}>
                {item.name}
              </AppText>
              <AppText variant="price">{formatMoney(displayPrice(item).cents)}</AppText>
            </Pressable>
          );
        })
      )}

      <AppText variant="heading">Past orders</AppText>
      {orders.length === 0 ? (
        <AppText variant="muted">Orders you place on this phone show up here.</AppText>
      ) : (
        orders.map((order) => (
          <View key={order.id} style={styles.order}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: "/order/[id]", params: { id: order.id } })}
              style={{ gap: 4 }}
            >
              <AppText variant="heading">{order.number}</AppText>
              <AppText variant="muted">
                {formatDateTime(order.createdAt)} · {statusLabel(orderStatus(order.createdAt, now))}
              </AppText>
              <AppText variant="price">{formatMoney(order.totalCents)}</AppText>
            </Pressable>
            <Button
              small
              tone="soft"
              label="Reorder"
              onPress={() => {
                const result = reorder(order.id);
                if (result.ok) router.navigate("/(tabs)/cart");
              }}
            />
          </View>
        ))
      )}

      <StoreCard />
      <AppText variant="muted">
        Menu prices were copied from the restaurant's public pages. Accounts, payments, and the points club in this
        app are demos stored on your phone.
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingBottom: 36, gap: 12 },
  profile: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  order: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
