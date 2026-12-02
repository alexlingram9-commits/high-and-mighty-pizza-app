import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { FoodArt } from "@/components/FoodArt";
import { useApp } from "@/context/AppState";
import { getItem } from "@/data/menu";
import { formatMoney } from "@/lib/money";
import { buildLine, defaultSelections, defaultSizeId, displayPrice } from "@/lib/pricing";
import { colors, radius } from "@/theme";
import type { MenuItem } from "@/types";

export function MenuCard({ item }: { item: MenuItem }) {
  const { favorites, toggleFavorite, addLine } = useApp();
  const saved = favorites.includes(item.id);
  const price = displayPrice(item);
  const orderable = item.orderable !== false;

  const open = () => {
    router.push({ pathname: "/item/[id]", params: { id: item.id } });
  };

  const quickAdd = () => {
    const fresh = getItem(item.id);
    if (!fresh || fresh.orderable === false) {
      open();
      return;
    }
    addLine(
      buildLine(fresh, {
        sizeId: defaultSizeId(fresh),
        selections: defaultSelections(fresh),
        quantity: 1,
      }),
    );
  };

  if (item.image) {
    return (
      <View style={styles.photoCard}>
        <Pressable accessibilityRole="button" accessibilityLabel={item.name} onPress={open}>
          <FoodArt emoji={item.emoji} accent={item.accent} image={item.image} width="100%" height={190} rounded={0} />
          <View style={styles.photoBody}>
            <View style={styles.titleRow}>
              <AppText variant="heading" style={styles.name}>
                {item.name}
              </AppText>
              {item.badge ? (
                <View style={styles.badge}>
                  <AppText variant="small" style={styles.badgeText}>
                    {item.badge}
                  </AppText>
                </View>
              ) : null}
            </View>
            <AppText variant="muted" numberOfLines={2}>
              {item.description}
            </AppText>
          </View>
        </Pressable>
        <View style={styles.photoFoot}>
          <AppText variant="price">
            {price.unlisted ? "Price not listed" : `${price.from ? "From " : ""}${formatMoney(price.cents)}`}
          </AppText>
          {orderable ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${item.name}`}
              onPress={quickAdd}
              style={styles.add}
            >
              <Ionicons name="add" size={22} color={colors.white} />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? "Remove favorite" : "Save favorite"}
          onPress={() => toggleFavorite(item.id)}
          hitSlop={6}
          style={styles.photoHeart}
        >
          <Ionicons name={saved ? "heart" : "heart-outline"} size={22} color={saved ? colors.tomato : colors.white} />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={item.name} onPress={open} style={styles.main}>
        <FoodArt emoji={item.emoji} accent={item.accent} width={92} height={92} rounded={radius.md} />
        <View style={styles.copy}>
          <View style={styles.titleRow}>
            <AppText variant="heading" style={styles.name}>
              {item.name}
            </AppText>
            {item.badge ? (
              <View style={styles.badge}>
                <AppText variant="small" style={styles.badgeText}>
                  {item.badge}
                </AppText>
              </View>
            ) : null}
          </View>
          <AppText variant="muted" numberOfLines={2}>
            {item.description}
          </AppText>
          <AppText variant="price">
            {price.unlisted ? "Price not listed" : `${price.from ? "From " : ""}${formatMoney(price.cents)}`}
          </AppText>
        </View>
      </Pressable>
      <View style={styles.side}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? "Remove favorite" : "Save favorite"}
          onPress={() => toggleFavorite(item.id)}
          hitSlop={6}
          style={styles.iconButton}
        >
          <Ionicons name={saved ? "heart" : "heart-outline"} size={22} color={saved ? colors.tomato : colors.ink} />
        </Pressable>
        {orderable ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Add ${item.name}`} onPress={quickAdd} style={styles.add}>
            <Ionicons name="add" size={22} color={colors.white} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  main: { flex: 1, flexDirection: "row", gap: 12 },
  copy: { flex: 1, gap: 4 },
  titleRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" },
  name: { flexShrink: 1 },
  badge: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: colors.inkSoft, fontSize: 12 },
  side: { alignItems: "center", justifyContent: "space-between" },
  iconButton: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  add: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.tomato,
    alignItems: "center",
    justifyContent: "center",
  },
  photoCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.line,
  },
  photoBody: { paddingHorizontal: 14, paddingTop: 12, gap: 6 },
  photoFoot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 8,
  },
  photoHeart: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(35,31,32,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
});
