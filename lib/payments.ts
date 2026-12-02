/**
 * PAYMENTS
 * --------
 * Checkout calls `paymentProvider.charge` and nothing else.
 *
 * This file is the mock. It checks that the card fields look filled in, then
 * pretends the payment worked. It does not contact a bank. It does not store
 * the card number. The order only keeps the last 4 digits.
 *
 * To use Stripe or Square later:
 * 1. Create the charge on YOUR server, never inside this app. Secret keys in
 *    the app can be copied out of the install.
 * 2. Write a function with the same inputs and outputs as `chargeMock`.
 * 3. Change `paymentProvider` at the bottom of this file to that function.
 */

export type CardInput = {
  name: string;
  number: string;
  exp: string;
  cvc: string;
};

export type PaymentRequest = {
  amountCents: number;
  currency: "usd";
  card: CardInput;
  orderNumber: string;
};

export type PaymentResult =
  | { ok: true; provider: "mock"; transactionId: string; last4: string }
  | { ok: false; provider: "mock"; message: string };

export const MOCK_PAYMENT_NOTICE =
  "Demo payment. No card is charged, and the number is not saved or sent to a bank.";

/** Any 16-digit number works except this one, which shows the decline message. */
export const DEMO_DECLINE_CARD = "4000000000000002";
export const DEMO_SUCCESS_CARD = "4242424242424242";

export async function chargeMock(request: PaymentRequest): Promise<PaymentResult> {
  await new Promise((resolve) => setTimeout(resolve, 600));

  const digits = request.card.number.replace(/\D/g, "");
  const cvc = request.card.cvc.replace(/\D/g, "");
  const name = request.card.name.trim();
  const exp = /^(\d{2})\s*\/\s*(\d{2})$/.exec(request.card.exp.trim());

  if (name.length < 2) {
    return { ok: false, provider: "mock", message: "Enter the name on the card." };
  }
  if (digits.length !== 16) {
    return {
      ok: false,
      provider: "mock",
      message: "Enter a 16-digit demo card. Try 4242 4242 4242 4242.",
    };
  }
  if (!exp) {
    return { ok: false, provider: "mock", message: "Enter an expiration like 12/28." };
  }
  const month = Number(exp[1]);
  const year = 2000 + Number(exp[2]);
  if (month < 1 || month > 12) {
    return { ok: false, provider: "mock", message: "That expiration month is not valid." };
  }
  const expires = new Date(year, month, 1);
  if (expires.getTime() <= Date.now()) {
    return { ok: false, provider: "mock", message: "That demo card is expired. Use a future date." };
  }
  if (cvc.length < 3 || cvc.length > 4) {
    return { ok: false, provider: "mock", message: "Enter a 3-digit demo CVC." };
  }
  if (digits === DEMO_DECLINE_CARD) {
    return {
      ok: false,
      provider: "mock",
      message: "This demo card was declined. Nothing was charged. Try 4242 4242 4242 4242.",
    };
  }
  if (request.amountCents < 0) {
    return { ok: false, provider: "mock", message: "The total looks wrong. Go back to the cart." };
  }

  return {
    ok: true,
    provider: "mock",
    transactionId: `demo_${request.orderNumber.toLowerCase()}_${Date.now().toString(36)}`,
    last4: digits.slice(-4),
  };
}

/**
 * The active provider. Swap `chargeMock` for a server-backed Stripe or Square
 * function when you are ready. Keep the same PaymentRequest / PaymentResult shape.
 */
export const paymentProvider = {
  id: "mock" as const,
  displayName: "Demo card",
  charge: chargeMock,
};
