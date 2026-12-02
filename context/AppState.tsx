import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { getItem } from "@/data/menu";
import { MAX_CASH_BACK_CENTS, rewards } from "@/data/rewards";
import { store } from "@/data/store";
import { isOpen, hoursLabel } from "@/lib/hours";
import { makeId } from "@/lib/ids";
import { buildLine, defaultSelections, quoteCart, selectionFrom, type Quote } from "@/lib/pricing";
import { hashPassword } from "@/lib/password";
import { paymentProvider, type CardInput } from "@/lib/payments";
import type {
  CartLine,
  CashBack,
  Fulfillment,
  LineSelection,
  Order,
  PointsEvent,
  StoredUser,
  TimeMode,
} from "@/types";

const STORAGE_KEY = "high-mighty-state-v1";

type AppData = {
  users: StoredUser[];
  sessionUserId: string | null;
  cart: CartLine[];
  guestOrders: Order[];
  guestFavorites: string[];
  fulfillment: Fulfillment;
  timeMode: TimeMode;
  scheduledSlot: string | null;
  deliveryStreet: string;
  deliveryNotes: string;
  cashBack: CashBack | null;
};

type Persisted = AppData & { version: 1 };

const emptyData: AppData = {
  users: [],
  sessionUserId: null,
  cart: [],
  guestOrders: [],
  guestFavorites: [],
  fulfillment: "pickup",
  timeMode: "asap",
  scheduledSlot: null,
  deliveryStreet: "",
  deliveryNotes: "",
  cashBack: null,
};

export type ActionResult = { ok: true } | { ok: false; message: string };
export type PlaceOrderResult = { ok: true; orderId: string } | { ok: false; message: string };

export type PlaceOrderInput = {
  contactName: string;
  contactPhone: string;
  kitchenNote: string;
  card: CardInput;
};

type PublicUser = {
  id: string;
  name: string;
  email: string;
};

type AppContextValue = {
  ready: boolean;
  toast: string | null;
  showToast: (message: string) => void;
  user: PublicUser | null;
  points: number;
  availablePoints: number;
  pointsHistory: PointsEvent[];
  favorites: string[];
  orders: Order[];
  cart: CartLine[];
  cartCount: number;
  quote: Quote;
  fulfillment: Fulfillment;
  timeMode: TimeMode;
  scheduledSlot: string | null;
  deliveryStreet: string;
  deliveryNotes: string;
  setFulfillment: (fulfillment: Fulfillment) => void;
  setTimeMode: (timeMode: TimeMode) => void;
  setScheduledSlot: (iso: string | null) => void;
  setDeliveryStreet: (value: string) => void;
  setDeliveryNotes: (value: string) => void;
  signUp: (name: string, email: string, password: string) => Promise<ActionResult>;
  signIn: (email: string, password: string) => Promise<ActionResult>;
  signOut: () => void;
  toggleFavorite: (itemId: string) => void;
  addLine: (line: Omit<CartLine, "lineId">) => void;
  updateLine: (lineId: string, line: Omit<CartLine, "lineId">) => void;
  updateQty: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  cashBack: CashBack | null;
  clearCashBack: () => void;
  redeem: (rewardId: string, itemId?: string) => ActionResult;
  placeOrder: (input: PlaceOrderInput) => Promise<PlaceOrderResult>;
  reorder: (orderId: string) => ActionResult;
};

const AppContext = createContext<AppContextValue | null>(null);

function currentUser(data: AppData): StoredUser | null {
  if (!data.sessionUserId) return null;
  return data.users.find((user) => user.id === data.sessionUserId) ?? null;
}

function heldPoints(cart: CartLine[], cashBack: CashBack | null): number {
  const fromItems = cart.reduce((sum, line) => {
    if (!line.rewardId) return sum;
    const reward = rewards.find((entry) => entry.id === line.rewardId);
    return sum + (reward?.points ?? 0) * line.quantity;
  }, 0);
  return fromItems + (cashBack?.points ?? 0);
}

function isPersisted(value: unknown): value is Persisted {
  if (!value || typeof value !== "object") return false;
  const record = value as Persisted;
  return (
    record.version === 1 &&
    Array.isArray(record.users) &&
    Array.isArray(record.cart) &&
    Array.isArray(record.guestOrders) &&
    Array.isArray(record.guestFavorites)
  );
}

function stripRewards(cart: CartLine[]): CartLine[] {
  return cart.filter((line) => !line.rewardId);
}

function visibleOrders(data: AppData): Order[] {
  return currentUser(data)?.orders ?? data.guestOrders;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const dataRef = useRef(data);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  dataRef.current = data;

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (isPersisted(parsed)) {
          const { version: _version, ...rest } = parsed;
          setData({ ...emptyData, ...rest });
        }
      })
      .catch(() => {
        // A bad save should not block the app. Start fresh.
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const handle = setTimeout(() => {
      const payload: Persisted = { version: 1, ...data };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
    }, 120);
    return () => clearTimeout(handle);
  }, [data, ready]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  };

  const value = useMemo<AppContextValue>(() => {
    const userRecord = currentUser(data);
    const user = userRecord
      ? { id: userRecord.id, name: userRecord.name, email: userRecord.email }
      : null;
    const points = userRecord?.points ?? 0;
    const onHold = heldPoints(data.cart, data.cashBack);

    const signUp = async (name: string, email: string, password: string): Promise<ActionResult> => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (cleanName.length < 2) return { ok: false, message: "Tell us your name." };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, message: "Enter an email address." };
      }
      if (password.length < 6) return { ok: false, message: "Use at least 6 characters for the password." };
      if (dataRef.current.users.some((entry) => entry.email === cleanEmail)) {
        return { ok: false, message: "That email already has an account on this phone." };
      }
      const salt = makeId("salt");
      const passwordHash = await hashPassword(salt, password);
      const created: StoredUser = {
        id: makeId("user"),
        name: cleanName,
        email: cleanEmail,
        passwordSalt: salt,
        passwordHash,
        points: 0,
        pointsHistory: [],
        orders: [],
        favorites: [],
        createdAt: new Date().toISOString(),
      };
      let saved = false;
      setData((prev) => {
        if (prev.users.some((entry) => entry.email === cleanEmail)) return prev;
        saved = true;
        return {
          ...prev,
          users: [
            ...prev.users,
            {
              ...created,
              favorites: Array.from(new Set([...created.favorites, ...prev.guestFavorites])),
              orders: prev.guestOrders,
            },
          ],
          sessionUserId: created.id,
          guestFavorites: [],
          guestOrders: [],
          cart: stripRewards(prev.cart),
          cashBack: null,
        };
      });
      if (!saved) return { ok: false, message: "That email already has an account on this phone." };
      showToast(`Welcome, ${cleanName.split(" ")[0]}`);
      return { ok: true };
    };

    const signIn = async (email: string, password: string): Promise<ActionResult> => {
      const cleanEmail = email.trim().toLowerCase();
      const existing = dataRef.current.users.find((entry) => entry.email === cleanEmail);
      if (!existing) return { ok: false, message: "Email or password doesn't match." };
      const passwordHash = await hashPassword(existing.passwordSalt, password);
      if (passwordHash !== existing.passwordHash) {
        return { ok: false, message: "Email or password doesn't match." };
      }
      setData((prev) => ({
        ...prev,
        sessionUserId: existing.id,
        users: prev.users.map((entry) =>
          entry.id === existing.id
            ? {
                ...entry,
                favorites: Array.from(new Set([...entry.favorites, ...prev.guestFavorites])),
              }
            : entry,
        ),
        guestFavorites: [],
        cart: stripRewards(prev.cart),
        cashBack: null,
      }));
      showToast(`Hi, ${existing.name.split(" ")[0]}`);
      return { ok: true };
    };

    const signOut = () => {
      const hadReward = dataRef.current.cart.some((line) => line.rewardId);
      setData((prev) => ({ ...prev, sessionUserId: null, cart: stripRewards(prev.cart), cashBack: null }));
      showToast(hadReward ? "Signed out. Reward items were taken out of the cart." : "Signed out");
    };

    return {
      ready,
      toast,
      showToast,
      user,
      points,
      availablePoints: Math.max(0, points - onHold),
      pointsHistory: userRecord?.pointsHistory ?? [],
      favorites: userRecord?.favorites ?? data.guestFavorites,
      orders: userRecord?.orders ?? data.guestOrders,
      cart: data.cart,
      cartCount: data.cart.reduce((sum, line) => sum + line.quantity, 0),
      quote: quoteCart(data.cart, data.fulfillment, data.cashBack?.cents ?? 0),
      cashBack: data.cashBack,
      clearCashBack: () => setData((prev) => ({ ...prev, cashBack: null })),
      fulfillment: data.fulfillment,
      timeMode: data.timeMode,
      scheduledSlot: data.scheduledSlot,
      deliveryStreet: data.deliveryStreet,
      deliveryNotes: data.deliveryNotes,
      setFulfillment: (fulfillment) => setData((prev) => ({ ...prev, fulfillment })),
      setTimeMode: (timeMode) => setData((prev) => ({ ...prev, timeMode })),
      setScheduledSlot: (scheduledSlot) => setData((prev) => ({ ...prev, scheduledSlot })),
      setDeliveryStreet: (deliveryStreet) => setData((prev) => ({ ...prev, deliveryStreet })),
      setDeliveryNotes: (deliveryNotes) => setData((prev) => ({ ...prev, deliveryNotes })),
      signUp,
      signIn,
      signOut,
      toggleFavorite: (itemId) => {
        setData((prev) => {
          const signedIn = currentUser(prev);
          const toggle = (ids: string[]) =>
            ids.includes(itemId) ? ids.filter((id) => id !== itemId) : [...ids, itemId];
          if (!signedIn) return { ...prev, guestFavorites: toggle(prev.guestFavorites) };
          return {
            ...prev,
            users: prev.users.map((entry) =>
              entry.id === signedIn.id ? { ...entry, favorites: toggle(entry.favorites) } : entry,
            ),
          };
        });
      },
      addLine: (line) => {
        setData((prev) => ({ ...prev, cart: [...prev.cart, { ...line, lineId: makeId("line") }] }));
        showToast(`Added ${line.name}`);
      },
      updateLine: (lineId, line) => {
        setData((prev) => ({
          ...prev,
          cart: prev.cart.map((existing) => (existing.lineId === lineId ? { ...line, lineId } : existing)),
        }));
        showToast(`Updated ${line.name}`);
      },
      updateQty: (lineId, quantity) => {
        const prev = dataRef.current;
        const line = prev.cart.find((entry) => entry.lineId === lineId);
        if (!line) return;
        if (quantity <= 0) {
          setData((current) => ({ ...current, cart: current.cart.filter((entry) => entry.lineId !== lineId) }));
          return;
        }
        const nextQty = Math.min(20, quantity);
        if (line.rewardId) {
          const reward = rewards.find((entry) => entry.id === line.rewardId);
          const userNow = currentUser(prev);
          const others = heldPoints(
            prev.cart.filter((entry) => entry.lineId !== lineId),
            prev.cashBack,
          );
          const cost = (reward?.points ?? 0) * nextQty;
          if (!userNow || userNow.points < others + cost) {
            showToast("Not enough points for another one.");
            return;
          }
        }
        setData((current) => ({
          ...current,
          cart: current.cart.map((entry) => (entry.lineId === lineId ? { ...entry, quantity: nextQty } : entry)),
        }));
      },
      removeLine: (lineId) => {
        setData((prev) => ({ ...prev, cart: prev.cart.filter((entry) => entry.lineId !== lineId) }));
      },
      redeem: (rewardId, itemId) => {
        const prev = dataRef.current;
        const signedIn = currentUser(prev);
        if (!signedIn) return { ok: false, message: "Sign in to redeem points." };
        const reward = rewards.find((entry) => entry.id === rewardId);
        if (!reward) return { ok: false, message: "That reward is not on the list." };
        if (reward.cashBackCents) {
          if (reward.cashBackCents > MAX_CASH_BACK_CENTS) {
            return { ok: false, message: "Cash back stops at $20 off." };
          }
          const foodCents = prev.cart.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
          if (foodCents < reward.cashBackCents) {
            return { ok: false, message: "Add more food before using this cash back." };
          }
          const available =
            signedIn.points - heldPoints(prev.cart, prev.cashBack) + (prev.cashBack?.points ?? 0);
          if (available < reward.points) return { ok: false, message: "Not enough points yet." };
          setData((current) => ({
            ...current,
            cashBack: {
              rewardId: reward.id,
              name: reward.name,
              cents: reward.cashBackCents ?? 0,
              points: reward.points,
            },
          }));
          showToast(`${reward.name} applied to your order`);
          return { ok: true };
        }
        if (!itemId || !reward.itemIds.includes(itemId)) {
          return { ok: false, message: "That reward is not on the list." };
        }
        const item = getItem(itemId);
        if (!item || item.orderable === false) {
          return { ok: false, message: "That item is not orderable." };
        }
        if (signedIn.points - heldPoints(prev.cart, prev.cashBack) < reward.points) {
          return { ok: false, message: "Not enough points yet." };
        }
        const sizeId = reward.sizeId ?? item.sizes?.[0]?.id;
        const line = buildLine(item, {
          sizeId,
          selections: defaultSelections(item),
          quantity: 1,
          rewardId: reward.id,
        });
        setData((current) => ({ ...current, cart: [...current.cart, { ...line, lineId: makeId("line") }] }));
        showToast(`${reward.name} added to your order`);
        return { ok: true };
      },
      placeOrder: async (input) => {
        const prev = dataRef.current;
        if (prev.cart.length === 0) return { ok: false, message: "Your cart is empty." };
        const foodCents = prev.cart.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
        if (prev.cashBack && foodCents < prev.cashBack.cents) {
          return {
            ok: false,
            message: `Add more food to use ${prev.cashBack.name}, or remove the cash back.`,
          };
        }
        const contactName = input.contactName.trim();
        const phoneDigits = input.contactPhone.replace(/\D/g, "");
        if (contactName.length < 2) return { ok: false, message: "Enter the name for the order." };
        if (phoneDigits.length < 10) return { ok: false, message: "Enter a phone number so the shop can reach you." };
        if (prev.fulfillment === "delivery") {
          if (!store.deliveryOffered) return { ok: false, message: "Delivery is turned off in the store file." };
          if (prev.deliveryStreet.trim().length < 5) {
            return { ok: false, message: "Enter a street address for delivery." };
          }
        }
        if (prev.timeMode === "asap" && !isOpen()) {
          return { ok: false, message: `${hoursLabel()} Pick a scheduled time instead of ASAP.` };
        }
        if (prev.timeMode === "scheduled") {
          if (!prev.scheduledSlot) return { ok: false, message: "Pick a time." };
          if (new Date(prev.scheduledSlot).getTime() < Date.now() - 60_000) {
            return { ok: false, message: "That time already passed. Pick another." };
          }
        }
        const signedIn = currentUser(prev);
        const quote = quoteCart(prev.cart, prev.fulfillment, prev.cashBack?.cents ?? 0);
        const redeemed = heldPoints(prev.cart, prev.cashBack);
        if (!signedIn && (prev.cart.some((line) => line.rewardId) || prev.cashBack)) {
          return { ok: false, message: "Sign in to use rewards." };
        }
        if (signedIn && redeemed > signedIn.points) {
          return { ok: false, message: "You don't have enough points for the rewards in this order." };
        }

        const number = makeOrderNumber(visibleOrders(prev).map((order) => order.number));
        const payment = await paymentProvider.charge({
          amountCents: quote.totalCents,
          currency: "usd",
          card: input.card,
          orderNumber: number,
        });
        if (!payment.ok) return { ok: false, message: payment.message };

        const now = new Date().toISOString();
        let pointsBalance = signedIn?.points ?? 0;
        const historyAdds: PointsEvent[] = [];
        if (signedIn) {
          for (const line of prev.cart) {
            if (!line.rewardId) continue;
            const reward = rewards.find((entry) => entry.id === line.rewardId);
            const delta = -((reward?.points ?? 0) * line.quantity);
            pointsBalance += delta;
            historyAdds.push({
              id: makeId("pts"),
              at: now,
              label: `Redeemed ${reward?.name ?? "reward"}`,
              delta,
              balanceAfter: pointsBalance,
            });
          }
          if (prev.cashBack) {
            const delta = -prev.cashBack.points;
            pointsBalance += delta;
            historyAdds.push({
              id: makeId("pts"),
              at: now,
              label: prev.cashBack.name,
              delta,
              balanceAfter: pointsBalance,
            });
          }
          if (quote.pointsToEarn > 0) {
            pointsBalance += quote.pointsToEarn;
            historyAdds.push({
              id: makeId("pts"),
              at: now,
              label: `Order ${number}`,
              delta: quote.pointsToEarn,
              balanceAfter: pointsBalance,
            });
          }
        }

        const order: Order = {
          id: makeId("order"),
          number,
          createdAt: now,
          items: prev.cart,
          fulfillment: prev.fulfillment,
          deliveryStreet: prev.fulfillment === "delivery" ? prev.deliveryStreet.trim() : undefined,
          deliveryNotes: prev.fulfillment === "delivery" ? prev.deliveryNotes.trim() || undefined : undefined,
          timeMode: prev.timeMode,
          scheduledFor: prev.timeMode === "scheduled" ? prev.scheduledSlot ?? undefined : undefined,
          contactName,
          contactPhone: input.contactPhone.trim(),
          kitchenNote: input.kitchenNote.trim() || undefined,
          foodMenuCents: quote.foodMenuCents,
          rewardSavingsCents: quote.rewardSavingsCents,
          cashBackCents: quote.cashBackCents,
          foodChargeCents: quote.foodChargeCents,
          deliveryFeeCents: quote.deliveryFeeCents,
          taxCents: quote.taxCents,
          totalCents: quote.totalCents,
          pointsEarned: signedIn ? quote.pointsToEarn : 0,
          pointsRedeemed: signedIn ? redeemed : 0,
          payment: {
            provider: "mock",
            status: "succeeded",
            transactionId: payment.transactionId,
            last4: payment.last4,
          },
        };

        setData((current) => {
          const active = currentUser(current);
          if (active) {
            return {
              ...current,
              cart: [],
              cashBack: null,
              users: current.users.map((entry) =>
                entry.id === active.id
                  ? {
                      ...entry,
                      points: pointsBalance,
                      pointsHistory: [...historyAdds].reverse().concat(entry.pointsHistory),
                      orders: [order, ...entry.orders],
                    }
                  : entry,
              ),
            };
          }
          return { ...current, cart: [], cashBack: null, guestOrders: [order, ...current.guestOrders] };
        });
        return { ok: true, orderId: order.id };
      },
      reorder: (orderId) => {
        const prev = dataRef.current;
        const order = visibleOrders(prev).find((entry) => entry.id === orderId);
        if (!order) return { ok: false, message: "That order is not on this phone." };
        const rebuilt: CartLine[] = [];
        let missing = 0;
        for (const line of order.items) {
          if (line.rewardId) {
            missing += 1;
            continue;
          }
          const next = reprice(line);
          if (!next) {
            missing += 1;
            continue;
          }
          rebuilt.push({ ...next, lineId: makeId("line") });
        }
        if (rebuilt.length === 0) {
          return { ok: false, message: "Those items are not on the menu anymore." };
        }
        setData((current) => ({ ...current, cart: [...current.cart, ...rebuilt] }));
        showToast(
          missing > 0
            ? "Added what we could, at today's menu prices."
            : "Added to your order at today's menu prices.",
        );
        return { ok: true };
      },
    };
  }, [data, ready, toast]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function reprice(line: CartLine): Omit<CartLine, "lineId"> | null {
  const item = getItem(line.itemId);
  if (!item || item.orderable === false) return null;
  const selections: LineSelection[] = [];
  for (const saved of line.selections) {
    const group = item.optionGroups?.find((entry) => entry.id === saved.groupId);
    const option = group?.options.find((entry) => entry.id === saved.optionId);
    if (!group || !option) continue;
    selections.push(selectionFrom(group, option));
  }
  for (const group of item.optionGroups ?? []) {
    if (!group.required || group.kind !== "single") continue;
    if (selections.some((selection) => selection.groupId === group.id)) continue;
    if (group.options[0]) selections.push(selectionFrom(group, group.options[0]));
  }
  const sizeId = item.sizes?.some((size) => size.id === line.sizeId) ? line.sizeId : item.sizes?.[0]?.id;
  return buildLine(item, { sizeId, selections, quantity: line.quantity });
}

function makeOrderNumber(existing: string[]): string {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const number = `HM-${Math.floor(1000 + Math.random() * 9000)}`;
    if (!existing.includes(number)) return number;
  }
  return `HM-${Date.now().toString().slice(-6)}`;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}
