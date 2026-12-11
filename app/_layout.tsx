import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import {
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from "@expo-google-fonts/fredoka";
import {
  Fraunces_700Bold,
  Fraunces_700Bold_Italic,
} from "@expo-google-fonts/fraunces";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { SpiralMark } from "@/components/ui/SpiralMark";
import { colors, fonts, spacing } from "@/theme";
import { hasSeenOnboarding } from "@/utils/onboardingStorage";

function AuthNavigationGate() {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!isAuthenticated && !inAuthGroup) {
      let active = true;
      hasSeenOnboarding().then((seen) => {
        if (!active) return;
        router.replace(seen ? "/(auth)/login" : "/(auth)/onboarding");
      });
      return () => {
        active = false;
      };
    } else if (isAuthenticated && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, isLoading, segments, router]);

  if (isLoading) {
    return (
      <View style={styles.splashContainer}>
        <SpiralMark size={56} color={colors.powderedLime} accentColor={colors.sunnySkies} />
        <Text style={styles.splashTitle}>Your Path</Text>
        <ActivityIndicator
          size="small"
          color={colors.powderedLime}
          style={styles.spinner}
        />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Fraunces_700Bold,
    Fraunces_700Bold_Italic,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.splashContainer}>
        <SpiralMark size={52} color={colors.purple} accentColor={colors.yellow} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <AuthNavigationGate />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  splashTitle: {
    marginTop: spacing.sm,
    fontFamily: fonts.displayBold,
    fontSize: 28,
    color: colors.powderedLime,
    letterSpacing: 0.4,
  },
  spinner: {
    marginTop: spacing.lg,
  },
});
