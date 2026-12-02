import { Text, type TextProps, type TextStyle } from "react-native";

import { colors } from "@/theme";

const variants = {
  display: {
    fontFamily: "Fraunces_700Bold",
    fontSize: 34,
    lineHeight: 38,
    color: colors.ink,
  },
  title: {
    fontFamily: "Fraunces_700Bold",
    fontSize: 28,
    lineHeight: 32,
    color: colors.ink,
  },
  heading: {
    fontFamily: "Outfit_700Bold",
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  body: {
    fontFamily: "Outfit_500Medium",
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  small: {
    fontFamily: "Outfit_500Medium",
    fontSize: 14,
    lineHeight: 20,
    color: colors.ink,
  },
  muted: {
    fontFamily: "Outfit_500Medium",
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  eyebrow: {
    fontFamily: "Outfit_700Bold",
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.2,
    color: colors.tomato,
  },
  price: {
    fontFamily: "Outfit_700Bold",
    fontSize: 16,
    lineHeight: 20,
    color: colors.ink,
  },
} satisfies Record<string, TextStyle>;

type Variant = keyof typeof variants;

export function AppText({
  variant = "body",
  style,
  ...props
}: TextProps & { variant?: Variant }) {
  return <Text style={[variants[variant], style]} {...props} />;
}
