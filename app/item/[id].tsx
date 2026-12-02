import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/AppText";
import { Button } from "@/components/Button";
import { FoodArt } from "@/components/FoodArt";
import { QtyStepper } from "@/components/QtyStepper";
import { useApp } from "@/context/AppState";
import { getCategory, getItem } from "@/data/menu";
import { formatMoney } from "@/lib/money";
import {
  buildLine,
  defaultSelections,
  defaultSizeId,
  optionPriceLabel,
  selectionError,
  selectionFrom,
  unitPriceCents,
} from "@/lib/pricing";
import { colors, radius } from "@/theme";
import type { LineSelection, MenuOption, MenuOptionGroup } from "@/types";

export default function ItemScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string; lineId?: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const lineId = Array.isArray(params.lineId) ? params.lineId[0] : params.lineId;
  const item = getItem(id ?? "");
  const { cart, addLine, updateLine, favorites, toggleFavorite, showToast } = useApp();
  const existing = lineId ? cart.find((line) => line.lineId === lineId) : undefined;

  if (!item) {
    return (
      <View style={styles.missing}>
        <AppText variant="title">That item is not on the menu.</AppText>
        <Button label="Back to the menu" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <ItemEditor
      key={`${item.id}:${existing?.lineId ?? "new"}`}
      itemId={item.id}
      lineId={existing && !existing.rewardId ? existing.lineId : undefined}
      initialSizeId={existing?.sizeId}
      initialSelections={existing && !existing.rewardId ? existing.selections : undefined}
      initialQty={existing && !existing.rewardId ? existing.quantity : 1}
      saved={favorites.includes(item.id)}
      bottomInset={insets.bottom}
      onToggleFavorite={() => toggleFavorite(item.id)}
      onSave={(line, editing) => {
        if (editing) updateLine(editing, line);
        else addLine(line);
        router.back();
      }}
      onBlocked={showToast}
    />
  );
}

function ItemEditor({
  itemId,
  lineId,
  initialSizeId,
  initialSelections,
  initialQty,
  saved,
  bottomInset,
  onToggleFavorite,
  onSave,
  onBlocked,
}: {
  itemId: string;
  lineId?: string;
  initialSizeId?: string;
  initialSelections?: LineSelection[];
  initialQty: number;
  saved: boolean;
  bottomInset: number;
  onToggleFavorite: () => void;
  onSave: (line: ReturnType<typeof buildLine>, lineId?: string) => void;
  onBlocked: (message: string) => void;
}) {
  const item = getItem(itemId)!;
  const category = getCategory(item.categoryId);
  const [sizeId, setSizeId] = useState(initialSizeId ?? defaultSizeId(item));
  const [selected, setSelected] = useState<LineSelection[]>(initialSelections ?? defaultSelections(item));
  const [quantity, setQuantity] = useState(initialQty);
  const orderable = item.orderable !== false;

  const unit = useMemo(() => unitPriceCents(item, sizeId, selected), [item, sizeId, selected]);

  const chooseSingle = (group: MenuOptionGroup, option: MenuOption) => {
    setSelected((current) => [
      ...current.filter((selection) => selection.groupId !== group.id),
      selectionFrom(group, option),
    ]);
  };

  const toggleMulti = (group: MenuOptionGroup, option: MenuOption) => {
    const exists = selected.some((selection) => selection.groupId === group.id && selection.optionId === option.id);
    if (!exists && group.max && selected.filter((selection) => selection.groupId === group.id).length >= group.max) {
      onBlocked(`Pick up to ${group.max} toppings.`);
      return;
    }
    setSelected((current) => {
      const already = current.some((selection) => selection.groupId === group.id && selection.optionId === option.id);
      if (already) {
        return current.filter((selection) => !(selection.groupId === group.id && selection.optionId === option.id));
      }
      return [...current, selectionFrom(group, option)];
    });
  };

  const save = () => {
    const problem = selectionError(item, selected);
    if (problem) {
      onBlocked(problem);
      return;
    }
    onSave(buildLine(item, { sizeId, selections: selected, quantity }), lineId);
  };

  return (
    <View testID="item-screen" style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <FoodArt
          emoji={item.emoji}
          accent={item.accent}
          image={item.image}
          width="100%"
          height={220}
          rounded={0}
          showPlaceholder={!item.image}
        />
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <AppText variant="eyebrow">{category?.name ?? "Menu"}</AppText>
              <AppText variant="title">{item.name}</AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={saved ? "Remove favorite" : "Save favorite"}
              onPress={onToggleFavorite}
              style={styles.heart}
            >
              <Ionicons name={saved ? "heart" : "heart-outline"} size={26} color={saved ? colors.tomato : colors.ink} />
            </Pressable>
          </View>
          <AppText variant="price">{orderable ? formatMoney(unit) : "Price not listed"}</AppText>
          <AppText variant="body">{item.description}</AppText>
          {item.priceNote ? (
            <View style={styles.note}>
              <AppText variant="small">{item.priceNote}</AppText>
            </View>
          ) : null}
          {!orderable ? (
            <View style={styles.warn}>
              <AppText variant="small">
                This is on the public menu, but it can't be ordered here until a price is added in data/menu.ts.
              </AppText>
            </View>
          ) : null}

          {item.sizes && item.sizes.length > 0 ? (
            <View style={styles.group}>
              <AppText variant="heading">Size</AppText>
              <View style={styles.chips}>
                {item.sizes.map((size) => {
                  const on = size.id === sizeId;
                  return (
                    <Pressable
                      key={size.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      onPress={() => setSizeId(size.id)}
                      style={[styles.chip, on && styles.chipOn]}
                    >
                      <AppText variant="small" style={{ color: on ? colors.white : colors.ink, fontFamily: "Outfit_700Bold" }}>
                        {size.name} · {formatMoney(size.priceCents)}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {item.optionGroups?.map((group) => (
            <View key={group.id} style={styles.group}>
              <AppText variant="heading">
                {group.name}
                {group.required ? "" : " · optional"}
              </AppText>
              {group.help ? <AppText variant="muted">{group.help}</AppText> : null}
              {group.kind === "single" ? (
                <View style={styles.chips}>
                  {group.options.map((option) => {
                    const on = selected.some((selection) => selection.groupId === group.id && selection.optionId === option.id);
                    return (
                      <Pressable
                        key={option.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: on }}
                        onPress={() => chooseSingle(group, option)}
                        style={[styles.chip, on && styles.chipOn]}
                      >
                        <AppText variant="small" style={{ color: on ? colors.white : colors.ink, fontFamily: "Outfit_700Bold" }}>
                          {option.name} · {optionPriceLabel(option)}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.options}>
                  {group.options.map((option) => {
                    const on = selected.some((selection) => selection.groupId === group.id && selection.optionId === option.id);
                    return (
                      <Pressable
                        key={option.id}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: on }}
                        onPress={() => toggleMulti(group, option)}
                        style={[styles.optionRow, on && styles.optionOn]}
                      >
                        <Ionicons name={on ? "checkbox" : "square-outline"} size={22} color={on ? colors.tomato : colors.ink} />
                        <AppText variant="body" style={{ flex: 1 }}>
                          {option.name}
                        </AppText>
                        <AppText variant="small" style={{ color: colors.muted }}>
                          {optionPriceLabel(option)}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
      {orderable ? (
        <View style={[styles.footer, { paddingBottom: Math.max(bottomInset, 12) }]}>
          <QtyStepper quantity={quantity} onChange={(next) => setQuantity(Math.max(1, Math.min(20, next)))} />
          <View style={{ flex: 1 }}>
            <Button
              label={`${lineId ? "Update" : "Add to order"} · ${formatMoney(unit * quantity)}`}
              onPress={save}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: 24 },
  body: { padding: 20, gap: 12 },
  titleRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  heart: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  note: { backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: 12 },
  warn: { backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: 12 },
  group: { gap: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  options: { gap: 8 },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  optionOn: { borderColor: colors.tomato },
  footer: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.bg,
  },
  missing: { flex: 1, padding: 24, gap: 16, justifyContent: "center" },
});
