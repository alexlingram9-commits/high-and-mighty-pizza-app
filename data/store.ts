/**
 * SHOP INFO
 * ---------
 * Edit this file to change the address, hours, phone, tax rate, or delivery.
 * Checked against the restaurant's public pages on December 2, 2026.
 *
 * Address, phone, and daily hours are published. Do not replace them with guesses.
 * Sources:
 * - https://highandmightypizza.com/  (address and hours)
 * - https://order.highandmightypizza.com/order/high-and-mighty-pizza-joint-7661-monterey-rd
 *   (phone, and "Pickup Only")
 * - Gilroy combined sales tax 9.75%, CDTFA city table effective October 1, 2026:
 *   https://cdtfa.ca.gov/taxes-and-fees/rates.aspx
 */

export const store = {
  name: "High & Mighty Pizza Joint",
  shortName: "High & Mighty",
  city: "Gilroy",
  tagline: "Wood-fired pizza with smoked BBQ meats.",
  addressLine: "7661 Monterey Rd",
  cityLine: "Gilroy, CA 95020",
  phoneDisplay: "(408) 767-2234",
  phoneTel: "+14087672234",
  website: "https://highandmightypizza.com/",
  menuPage: "https://highandmightypizza.com/menu/",
  orderPage:
    "https://order.highandmightypizza.com/order/high-and-mighty-pizza-joint-7661-monterey-rd",
  mapUrl: "https://maps.google.com/?q=7661+Monterey+Rd,+Gilroy,+CA+95020",
  hoursSummary: "Monday–Sunday, 11am–9pm",
  hoursNote: "Closed Thanksgiving and Christmas.",
  /** Opening hour in America/Los_Angeles, 24-hour clock. */
  openHour: 11,
  /** Closing hour. 9pm means the shop is closed at 21:00. */
  closeHour: 21,
  timeZone: "America/Los_Angeles",
  /**
   * The public Toast page said "Pickup Only" on December 2, 2026.
   * Delivery is built into the app so the pickup/delivery step can be tried.
   * Set this to false if the shop does not deliver.
   */
  deliveryOffered: true,
  /**
   * NOT a published restaurant price. It is a sample so the total can show a
   * delivery line. Change it, or set deliveryOffered to false.
   */
  deliveryFeeCents: 399,
  deliveryFeeIsSample: true,
  /**
   * Gilroy combined rate used as an on-screen estimate. This is not tax advice,
   * and a real register may handle prepared food or delivery differently.
   */
  taxRate: 0.0975,
} as const;
