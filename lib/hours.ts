import { store } from "../data/store";

const TIME_ZONE = store.timeZone;

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekday: string;
};

export function zonedParts(date: Date): ZonedParts {
  const bag: Record<string, string> = {};
  for (const part of new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  }).formatToParts(date)) {
    if (part.type !== "literal") bag[part.type] = part.value;
  }
  let hour = Number(bag.hour);
  if (hour === 24) hour = 0;
  return {
    year: Number(bag.year),
    month: Number(bag.month),
    day: Number(bag.day),
    hour,
    minute: Number(bag.minute),
    weekday: bag.weekday ?? "",
  };
}

/** Offset of the zone at `instant`: wall-clock-as-UTC minus the real instant. */
function zoneOffsetMs(instant: Date): number {
  const parts = zonedParts(instant);
  const wallAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  return wallAsUtc - instant.getTime();
}

export function laWallTimeToDate(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): Date {
  const guess = new Date(Date.UTC(year, month - 1, day, hour, minute));
  const first = zoneOffsetMs(guess);
  const instant = new Date(guess.getTime() - first);
  const second = zoneOffsetMs(instant);
  if (second !== first) return new Date(guess.getTime() - second);
  return instant;
}

/** Fourth Thursday in November. The website closes for Thanksgiving. */
export function thanksgivingDay(year: number): number {
  const weekday = zonedParts(laWallTimeToDate(year, 11, 1, 12, 0)).weekday;
  const index: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const dow = index[weekday] ?? 0;
  const firstThursday = dow <= 4 ? 1 + (4 - dow) : 1 + (11 - dow);
  return firstThursday + 21;
}

export function holidayName(year: number, month: number, day: number): string | null {
  if (month === 12 && day === 25) return "Christmas";
  if (month === 11 && day === thanksgivingDay(year)) return "Thanksgiving";
  return null;
}

export function isOpen(date = new Date()): boolean {
  const parts = zonedParts(date);
  if (holidayName(parts.year, parts.month, parts.day)) return false;
  const minutes = parts.hour * 60 + parts.minute;
  return minutes >= store.openHour * 60 && minutes < store.closeHour * 60;
}

function sameDay(a: ZonedParts, b: ZonedParts): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

function addDays(parts: ZonedParts, days: number): ZonedParts {
  const date = laWallTimeToDate(parts.year, parts.month, parts.day, 12, 0);
  return zonedParts(new Date(date.getTime() + days * 24 * 60 * 60 * 1000));
}

export function hoursLabel(date = new Date()): string {
  const parts = zonedParts(date);
  const holiday = holidayName(parts.year, parts.month, parts.day);
  if (holiday) return `Closed for ${holiday}`;
  if (isOpen(date)) return "Open today until 9:00 PM";
  const minutes = parts.hour * 60 + parts.minute;
  if (minutes < store.openHour * 60) return "Closed · opens today at 11:00 AM";
  const tomorrow = addDays(parts, 1);
  const tomorrowHoliday = holidayName(tomorrow.year, tomorrow.month, tomorrow.day);
  if (tomorrowHoliday) return `Closed · tomorrow is ${tomorrowHoliday}`;
  return "Closed · opens tomorrow at 11:00 AM";
}

export type PickupSlot = {
  iso: string;
  label: string;
};

export function upcomingSlots(now = new Date(), openDays = 2): PickupSlot[] {
  const slots: PickupSlot[] = [];
  const start = zonedParts(now);
  const earliest = now.getTime() + 20 * 60 * 1000;
  let foundDays = 0;

  for (let offset = 0; offset < 8 && foundDays < openDays; offset += 1) {
    const day = addDays(start, offset);
    if (holidayName(day.year, day.month, day.day)) continue;
    const daySlots: PickupSlot[] = [];
    for (let minutes = store.openHour * 60; minutes < store.closeHour * 60; minutes += 15) {
      const when = laWallTimeToDate(day.year, day.month, day.day, Math.floor(minutes / 60), minutes % 60);
      if (when.getTime() < earliest) continue;
      const dayLabel = sameDay(day, start) ? "Today" : offset === 1 ? "Tomorrow" : day.weekday;
      const timeLabel = new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE,
        hour: "numeric",
        minute: "2-digit",
      }).format(when);
      daySlots.push({ iso: when.toISOString(), label: `${dayLabel} · ${timeLabel}` });
    }
    if (daySlots.length === 0) continue;
    foundDays += 1;
    slots.push(...daySlots);
  }

  return slots;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
