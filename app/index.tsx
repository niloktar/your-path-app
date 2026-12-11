import React, { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { hasSeenOnboarding } from "@/utils/onboardingStorage";

export default function IndexScreen() {
  const { isAuthenticated } = useAuth();
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const [seenOnboarding, setSeenOnboarding] = useState(false);

  useEffect(() => {
    let active = true;
    hasSeenOnboarding().then((seen) => {
      if (!active) return;
      setSeenOnboarding(seen);
      setOnboardingChecked(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  if (!onboardingChecked) {
    return null;
  }

  return (
    <Redirect href={seenOnboarding ? "/(auth)/login" : "/(auth)/onboarding"} />
  );
}
