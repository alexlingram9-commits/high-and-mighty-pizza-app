# High & Mighty Pizza Joint

A phone app for ordering from [High & Mighty Pizza Joint](https://highandmightypizza.com/) in Gilroy, California. One codebase runs on iPhone and Android. It is a demo you can click through end to end. Payments, accounts, and the rewards club are pretend, on purpose, so you can learn the flow before any real money or servers are involved.

## Is the menu real?

**The food, the prices on the menu, the address, the phone number, and the hours are real public information.** They were copied on December 2, 2026 from:

- The live ordering page: [order.highandmightypizza.com](https://order.highandmightypizza.com/order/high-and-mighty-pizza-joint-7661-monterey-rd)
- The website menu: [highandmightypizza.com/menu](https://highandmightypizza.com/menu/)
- The homepage (deals and hours): [highandmightypizza.com](https://highandmightypizza.com/)

When those pages disagreed, the live ordering page won, and the item screen says so. Example: the website lists Land of Plenty at $24 and the ordering page listed $25.

**A few things are samples, and the app says so:**

- Most extra topping prices were not published. BBQ chicken is +$4 and two cheeses are +$2 because those prices were on the ordering page. Everything else marked **est.** is a guess. Change it in `data/menu.ts`.
- Half and Half is on their menu, but no price was published, so the app will not sell it until you type a price.
- The delivery fee ($3.99) is a sample. Their ordering page said **Pickup Only**.
- Sales tax (9.75%) is Gilroy's combined rate from the California tax agency as of October 1, 2026. The total calls it an estimate.
- The Cowboy Pizza Club on their website is "coming soon." The points in this app are a demo, not their official club.
- Nine pizzas use the photos added in `assets/menu/`. Everything else is still a colored placeholder. The app colors (cream, red, gold, teal, and near-black) come from the website's theme.

Shop facts used in the app, all from those public pages:

- 7661 Monterey Rd, Gilroy, CA 95020
- (408) 767-2234
- Monday–Sunday, 11am–9pm, closed Thanksgiving and Christmas

## Run it on your phone with Expo Go

You do not need a Mac, Xcode, or Android Studio for this. Expo Go is a free app that runs this project while your computer and your phone are on the same Wi-Fi.

1. Install [Node.js](https://nodejs.org/) (the current LTS version is fine). To check, open a terminal and run `node -v`. You should see a version number.
2. Install **Expo Go** on your phone from the App Store (iPhone) or Google Play (Android). Update it if you already have it. This project uses Expo SDK 58, so an old Expo Go will refuse to open it.
3. In a terminal, go to this folder and install the packages:

   ```bash
   npm install
   ```

4. Start the app:

   ```bash
   npx expo start
   ```

5. A QR code shows up in the terminal.
   - **iPhone:** open the Camera app and point it at the QR code, then tap the banner to open Expo Go.
   - **Android:** open Expo Go and use the **Scan QR code** button inside it.
6. The phone and the computer have to be on the same Wi-Fi. If the phone cannot connect, stop the server (Ctrl+C) and start it again with `npx expo start --tunnel`. Tunnel is slower, but it works across networks.

Leave that terminal running. When you save a file, the phone reloads.

To try it in a browser instead of a phone:

```bash
npx expo start --web
```

## What you can do in the app

Bottom tabs: **Home**, **Menu**, **Order**, **Rewards**, **Account**.

- Browse the menu by category, search, and open an item.
- Pick a size, crust, and toppings. The price updates as you tap.
- Add it to the order, change the quantity, and choose pickup or delivery.
- Choose ASAP (only while the shop is open) or a later time. Times use Gilroy's clock, Pacific Time.
- Check out with the **demo card**. Nothing is charged. `4242 4242 4242 4242` succeeds. `4000 0000 0000 0002` shows a decline. Any future expiration and any 3-digit CVC work.
- After you pay, the order screen moves from **Received** to **Preparing** to **Ready** on a short timer so you can see it. A real kitchen would send those updates from a server. Close the app and open the order again: the step is remembered from the time you placed it.
- Create an account on the Account tab. It stays on the phone only. Sign in before you pay if you want points.
- You earn **10 points per $1** of food, before tax and delivery. The Rewards tab shows your balance, a bar toward the next reward, free food, and cash back. Cash back is **$1 off per 1,000 points**, and the biggest reward is **$20 off for 20,000 points**. One cash-back reward per order. There is also a points history.
- Redeeming a reward puts that item in the cart for free and holds the points until you place the order. Removing it gives the points back.
- Hearts save favorites. Past orders have a **Reorder** button, priced from today's menu.
- Home and Account show the address, hours, and buttons for call, map, and the website.

Your cart, account, points, favorites, and orders are saved on the device with AsyncStorage. Delete the app (or clear the website data, if you are in a browser) to wipe them.

## Change a price without touching the screens

Open `data/menu.ts`. Prices are in **cents** so that $20 is written as `2000`. That avoids penny bugs.

```ts
{
  id: "pepperoni",
  name: "Pepperoni",
  description: "Pepperoni.",
  priceCents: 2000,
}
```

Change `priceCents`, save, and the menu, cart math, and rewards price all update. Topping prices live once, near the top of that file, in `EXTRA_TOPPINGS`. Edit them there and every pizza picks up the change.

- Set `priceSource` to `"published"` once you have confirmed a real price, so the screen stops saying "est."
- Half and Half has `orderable: false`. Set a `priceCents` and change that to `true` when you know the price.
- Shop phone, hours, tax, and the delivery switch are in `data/store.ts`. Set `deliveryOffered` to `false` if the shop does not deliver.
- Point values are in `data/rewards.ts`.

## Real payments (Stripe or Square)

The checkout screen never talks to a bank. It calls one function, `chargeMock`, in `lib/payments.ts`. The screen only knows that function's inputs (amount and card fields) and outputs (success with the last 4 digits, or a message).

To take real cards later:

1. **Do not put a secret key in this app.** Anyone who installs the app can pull the key out of it.
2. Make a small server you control. The app sends the order to that server. The server creates the charge with Stripe or Square and sends back "paid" or "declined."
3. Write a new function with the same inputs and outputs as `chargeMock`, and change `paymentProvider` at the bottom of `lib/payments.ts` to use it.
4. Use the card company's official tools (Stripe PaymentSheet, or Square's mobile SDK) so card numbers go to them and not through your code.
5. You will also need a business bank account, their approval, and a privacy policy that says you take payments.

Until that exists, leave the yellow **MOCK PAYMENT** box on the checkout screen.

## A real backend

Right now every account and order lives only on that one phone. The shop cannot see the order. A backend is the shared place both the app and the restaurant use. You would want it to store:

- The menu, so a price change does not require an app update
- Accounts and passwords (hashed, on the server, not in the app)
- Orders, and a status the kitchen can set to received, preparing, or ready
- Points, so they are not trapped on one phone
- Push notifications when the order is ready

Common starting points are [Supabase](https://supabase.com/) or [Firebase](https://firebase.google.com/). The app already keeps the menu, the cart math, and the payment call in their own files, so you can replace the saved-on-the-phone pieces without rewriting the screens.

The order tracker in `lib/orders.ts` is the piece you would replace with "ask the server what the status is."

## App Store and Google Play

Expo Go is only for building and testing. Customers do not install Expo Go. You ship a real app with [EAS](https://docs.expo.dev/eas/), Expo's build service. You do not need a Mac for the cloud build.

Roughly:

1. Create an [Apple Developer](https://developer.apple.com/programs/) account (about $99 a year) and a [Google Play Console](https://play.google.com/console) account (a one-time fee, about $25).
2. Install the EAS tool: `npm install -g eas-cli`, then `eas login`.
3. From this folder run `eas build:configure`, then `eas build --platform ios` and `eas build --platform android`. The bundle ids already in `app.json` are `com.highandmighty.pizza`. Change them if you want a different id, and do it before the first store upload. You cannot change an id later without creating a new listing.
4. Apple and Google both want a privacy policy URL, app icons, screenshots, and a description. Say that payments are not live until they are.
5. `eas submit` sends the build to App Store Connect and Play Console. Apple reviews every new app. The first review often takes a few days. Google reviews too.
6. After it is approved, you can ship small JavaScript fixes with `eas update` without a full store review. Native changes (new Expo SDK, new permissions) still need a new build.

The icon and splash in `assets/images/` are a simple pizza mark made for this app. Swap in the restaurant's own logo before you submit if they have one.

## Project map

| Path | What it is |
| --- | --- |
| `app/` | Screens. The tabs are Home, Menu, Order, Rewards, and Account. |
| `data/menu.ts` | The menu. Edit prices here. |
| `data/store.ts` | Address, hours, tax, delivery switch. |
| `data/rewards.ts` | Points per dollar and the rewards list. |
| `lib/payments.ts` | The mock card charge, and where a real provider plugs in. |
| `context/AppState.tsx` | Cart, account, points, and saving to the phone. |
| `components/` | Buttons, cards, and other shared pieces of the screens. |

## Check that it still typechecks

```bash
npx tsc --noEmit
npx tsx --test lib/logic.test.ts
```

The tests cover menu prices, topping math, tax, Gilroy's open hours, and the demo order timer.
