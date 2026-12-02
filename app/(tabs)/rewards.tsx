import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/AppText";
import { Button } from "@/components/Button";
import { useApp } from "@/context/AppState";
import { getItem } from "@/data/menu";
import { POINTS_PER_DOLLAR, REWARDS_PROGRAM_NAME, nextRewardTarget, rewards } from "@/data/rewards";
import { formatDateTime } from "@/lib/hours";
import { formatPoints } from "@/lib/money";
import { colors, radius } from "@/theme";

export default function RewardsScreen() {
  const insets = useSafeAreaInsets();
  const { user, points, availablePoints, pointsHistory, redeem } = useApp();
  const target = nextRewardTarget(availablePoints);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <ScrollView testID="rewards-screen" contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}>
      <AppText variant="eyebrow">{REWARDS_PROGRAM_NAME}</AppText>
      <AppText variant="title">Rewards</AppText>
      <AppText variant="muted">
        A demo points club for this app. The restaurant's website says the Cowboy Pizza Club is coming soon, so these
        rates are not official. You earn {POINTS_PER_DOLLAR} points per $1 of food, before tax and delivery.
      </AppText>

      {user ? (
        <View style={styles.balance}>
          <AppText variant="muted" style={{ color: "#F3E6D4" }}>
            {user.name.split(" ")[0]}'s balance
          </AppText>
          <AppText variant="display" style={styles.balanceNumber}>
            {formatPoints(availablePoints)}
          </AppText>
          <AppText variant="body" style={styles.balanceLabel}>
            points ready to use
          </AppText>
          {availablePoints !== points ? (
            <AppText variant="small" style={{ color: colors.gold }}>
              {formatPoints(points - availablePoints)} are held by rewards in your cart.
            </AppText>
          ) : null}
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(target.progress * 100)}%` }]} />
          </View>
          <AppText variant="small" style={{ color: "#F3E6D4" }}>
            {target.reward
              ? `${formatPoints(target.remaining)} points to ${target.reward.name.toLowerCase()}`
              : "You can redeem any reward."}
          </AppText>
        </View>
      ) : (
        <View style={styles.guest}>
          <AppText variant="heading">Sign in to keep your points</AppText>
          <AppText variant="muted">Accounts stay on this phone. There is no password server.</AppText>
          <Button label="Create a free account" onPress={() => router.push("/auth")} />
        </View>
      )}

      <AppText variant="heading">Catalog</AppText>
      {rewards.map((reward) => {
        const can = Boolean(user) && availablePoints >= reward.points;
        const open = openId === reward.id;
        return (
          <View key={reward.id} style={styles.reward}>
            <View style={styles.rewardTop}>
              <View style={{ flex: 1, gap: 4 }}>
                <AppText variant="heading">{reward.name}</AppText>
                <AppText variant="muted">{reward.detail}</AppText>
              </View>
              <AppText variant="price">{formatPoints(reward.points)} pts</AppText>
            </View>
            {reward.itemIds.length === 1 ? (
                <Button
                small
                label={user ? (can ? "Redeem" : "Not enough points") : "Sign in to redeem"}
                disabled={!can}
                onPress={() => {
                  const result = redeem(reward.id, reward.itemIds[0]);
                  if (result.ok) router.navigate("/(tabs)/cart");
                }}
              />
            ) : (
              <>
                <Button
                  small
                  tone={open ? "ghost" : "primary"}
                  label={user ? (can ? (open ? "Hide choices" : "Choose and redeem") : "Not enough points") : "Sign in to redeem"}
                  disabled={!can}
                  onPress={() => setOpenId(open ? null : reward.id)}
                />
                {open ? (
                  <View style={styles.choices}>
                    {reward.itemIds.map((itemId) => (
                      <Pressable
                        key={itemId}
                        accessibilityRole="button"
                        onPress={() => {
                          const result = redeem(reward.id, itemId);
                          if (result.ok) router.navigate("/(tabs)/cart");
                        }}
                        style={styles.choice}
                      >
                        <AppText variant="body">{getItem(itemId)?.name ?? itemId}</AppText>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </>
            )}
          </View>
        );
      })}

      <AppText variant="heading">Points history</AppText>
      {!user ? (
        <AppText variant="muted">Sign in and place an order to start a history.</AppText>
      ) : pointsHistory.length === 0 ? (
        <AppText variant="muted">No points yet. A $20 pie earns {20 * POINTS_PER_DOLLAR} points.</AppText>
      ) : (
        pointsHistory.map((event) => (
          <View key={event.id} style={styles.history}>
            <View style={{ flex: 1 }}>
              <AppText variant="body">{event.label}</AppText>
              <AppText variant="muted">{formatDateTime(event.at)}</AppText>
            </View>
            <AppText variant="price" style={{ color: event.delta >= 0 ? colors.sage : colors.tomato }}>
              {event.delta >= 0 ? "+" : ""}
              {formatPoints(event.delta)}
            </AppText>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingBottom: 36, gap: 12 },
  balance: { backgroundColor: colors.ink, borderRadius: 28, padding: 20, gap: 6 },
  balanceNumber: { color: colors.white },
  balanceLabel: { color: "#F3E6D4" },
  track: { height: 12, borderRadius: radius.pill, backgroundColor: "#3A2A22", overflow: "hidden", marginTop: 8 },
  fill: { height: "100%", backgroundColor: colors.gold, borderRadius: radius.pill },
  guest: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  reward: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  rewardTop: { flexDirection: "row", gap: 12 },
  choices: { gap: 8 },
  choice: {
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: colors.bg,
  },
  history: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
