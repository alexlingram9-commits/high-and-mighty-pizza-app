import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/AppText";
import { MenuCard } from "@/components/MenuCard";
import { categories, items } from "@/data/menu";
import { colors, radius } from "@/theme";

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const [categoryId, setCategoryId] = useState("all");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (categoryId !== "all" && item.categoryId !== categoryId) return false;
        if (!q) return true;
        return `${item.name} ${item.description}`.toLowerCase().includes(q);
      })
      .sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)));
  }, [categoryId, query]);

  return (
    <View testID="menu-screen" style={styles.screen}>
      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingTop: insets.top + 12 }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <AppText variant="title">Menu</AppText>
            <AppText variant="muted">Wood-fired pies, sides, pasta, and drinks.</AppText>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search the menu"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Search the menu"
              style={styles.search}
            />
            <View style={styles.chips}>
              <Chip label="All" selected={categoryId === "all"} onPress={() => setCategoryId("all")} />
              {categories.map((category) => (
                <Chip
                  key={category.id}
                  label={category.name}
                  selected={categoryId === category.id}
                  onPress={() => setCategoryId(category.id)}
                />
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => <MenuCard item={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={<AppText variant="muted">Nothing matches that search.</AppText>}
      />
    </View>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipOn]}
    >
      <AppText variant="small" style={{ color: selected ? colors.white : colors.ink, fontFamily: "Outfit_700Bold" }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  list: { paddingHorizontal: 20, paddingBottom: 28, gap: 12 },
  header: { gap: 10, marginBottom: 6 },
  search: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "Outfit_500Medium",
    fontSize: 16,
    color: colors.ink,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
});
