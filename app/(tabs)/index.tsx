import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/AppText";
import { Button } from "@/components/Button";
import { FoodArt } from "@/components/FoodArt";
import { StoreCard } from "@/components/StoreCard";
import { useApp } from "@/context/AppState";
import { getItem, items } from "@/data/menu";
import { hoursLabel, isOpen } from "@/lib/hours";
import { formatMoney, formatPoints } from "@/lib/money";
import { displayPrice } from "@/lib/pricing";
import { colors, radius } from "@/theme";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, points, favorites } = useApp();
  const open = isOpen();
  const deals = items.filter((item) => item.categoryId === "deals");
  const featured = items.filter((item) => item.featured && item.categoryId !== "deals");
  const saved = favorites.map((id) => getItem(id)).filter((item) => item !== undefined);

  return (
    <ScrollView testID="home-screen" contentContainerStyle={{ paddingBottom: 28 }}>
      <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
        <View style={styles.top}>
          <View>
            <AppText variant="eyebrow">HIGH & MIGHTY</AppText>
            <AppText variant="muted">Pizza Joint · Gilroy</AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => (user ? router.navigate("/(tabs)/rewards") : router.push("/auth"))}
            style={styles.points}
          >
            <AppText variant="small" style={styles.pointsText}>
              {user ? `${formatPoints(points)} pts` : "Join rewards"}
            </AppText>
          </Pressable>
        </View>

        <View style={[styles.hours, open ? styles.hoursOpen : styles.hoursClosed]}>
          <AppText variant="small" style={styles.hoursText}>
            {hoursLabel()}
          </AppText>
        </View>

        <View style={styles.hero}>
          <AppText variant="eyebrow" style={{ color: colors.gold }}>
            GILROY · WOOD FIRED
          </AppText>
          <AppText variant="display" style={styles.heroTitle}>
            Saddle up for a slice.
          </AppText>
          <AppText variant="body" style={styles.heroCopy}>
            Artisan pies with smoked brisket, tri-tip, and chicken. Built for a fast pickup order.
          </AppText>
          <Button label="Start an order" onPress={() => router.navigate("/(tabs)/menu")} />
        </View>

        <AppText variant="title">Weekday deals</AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {deals.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: "/item/[id]", params: { id: item.id } })}
              style={styles.tile}
            >
              <FoodArt emoji={item.emoji} accent={item.accent} image={item.image} width={168} height={104} rounded={radius.md} />
              <AppText variant="heading">{item.name}</AppText>
              <AppText variant="muted">{item.badge}</AppText>
              <AppText variant="price">{formatMoney(item.priceCents)}</AppText>
            </Pressable>
          ))}
        </ScrollView>

        <AppText variant="title">House favorites</AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {featured.map((item) => {
            const price = displayPrice(item);
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: "/item/[id]", params: { id: item.id } })}
                style={styles.tile}
              >
                <FoodArt emoji={item.emoji} accent={item.accent} image={item.image} width={168} height={104} rounded={radius.md} />
                <AppText variant="heading" numberOfLines={2}>
                  {item.name}
                </AppText>
                <AppText variant="price">{formatMoney(price.cents)}</AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        {saved.length > 0 ? (
          <>
            <AppText variant="title">Saved</AppText>
            <View style={styles.saved}>
              {saved.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: "/item/[id]", params: { id: item.id } })}
                  style={styles.savedRow}
                >
                  <FoodArt emoji={item.emoji} accent={item.accent} image={item.image} width={48} height={48} rounded={12} />
                  <AppText variant="body" style={{ flex: 1 }}>
                    {item.name}
                  </AppText>
                  <AppText variant="price">{formatMoney(displayPrice(item).cents)}</AppText>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        <StoreCard />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, gap: 14 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  points: { backgroundColor: colors.ink, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 },
  pointsText: { color: colors.white, fontFamily: "Outfit_700Bold" },
  hours: { alignSelf: "flex-start", borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  hoursOpen: { backgroundColor: colors.sage },
  hoursClosed: { backgroundColor: colors.tomato },
  hoursText: { color: colors.white, fontFamily: "Outfit_700Bold" },
  hero: {
    backgroundColor: colors.ink,
    borderRadius: 28,
    padding: 20,
    gap: 12,
  },
  heroTitle: { color: colors.white },
  heroCopy: { color: colors.cream },
  row: { gap: 12, paddingRight: 8 },
  tile: {
    width: 180,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  saved: { gap: 8 },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
