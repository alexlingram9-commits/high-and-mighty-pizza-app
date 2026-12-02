import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { useApp } from "@/context/AppState";
import { POINTS_PER_DOLLAR, REWARDS_PROGRAM_NAME } from "@/data/rewards";
import { colors, radius } from "@/theme";

export default function AuthScreen() {
  const { signIn, signUp } = useApp();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    const result =
      mode === "signup" ? await signUp(name, email, password) : await signIn(email, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    if (router.canGoBack()) router.back();
    else router.navigate("/(tabs)/rewards");
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView testID="auth-screen" contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <AppText variant="eyebrow">{REWARDS_PROGRAM_NAME}</AppText>
        <AppText variant="title">{mode === "signup" ? "Create your account" : "Welcome back"}</AppText>
        <AppText variant="muted">
          This login lives only on your phone. It is not the restaurant's real club, which their website still lists
          as coming soon. Earn {POINTS_PER_DOLLAR} points per $1 of food.
        </AppText>

        <View style={styles.switcher}>
          <Pressable accessibilityRole="button" onPress={() => setMode("signup")} style={[styles.mode, mode === "signup" && styles.modeOn]}>
            <AppText variant="small" style={{ color: mode === "signup" ? colors.white : colors.ink, fontFamily: "Outfit_700Bold" }}>
              Sign up
            </AppText>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => setMode("signin")} style={[styles.mode, mode === "signin" && styles.modeOn]}>
            <AppText variant="small" style={{ color: mode === "signin" ? colors.white : colors.ink, fontFamily: "Outfit_700Bold" }}>
              Sign in
            </AppText>
          </Pressable>
        </View>

        {mode === "signup" ? (
          <Field label="Name" value={name} onChangeText={setName} autoComplete="name" />
        ) : null}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
        />
        {error ? (
          <View style={styles.error}>
            <AppText variant="small" style={{ color: colors.danger }}>
              {error}
            </AppText>
          </View>
        ) : null}
        <Button
          label={mode === "signup" ? "Create account" : "Sign in"}
          loading={busy}
          onPress={submit}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  page: { padding: 20, gap: 14, paddingBottom: 40 },
  switcher: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 4,
  },
  mode: { flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  modeOn: { backgroundColor: colors.ink },
  error: { backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: 12 },
});
