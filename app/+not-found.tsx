import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { EditorialButton } from "@/components/ui/EditorialButton";
import { SpiralMark } from "@/components/ui/SpiralMark";
import { colors, spacing, typography } from "@/theme";

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <SpiralMark size={48} />
      <Text style={styles.title}>Aradığın sayfa bulunamadı</Text>
      <Text style={styles.subtitle}>
        Yolculuğuna kaldığın yerden devam etmek için ana ekrana dönebilirsin.
      </Text>
      <EditorialButton
        label="Ana Sayfaya Dön"
        onPress={() => router.replace("/")}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgCanvas,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  title: {
    ...typography.h1,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
    textAlign: "center",
  },
  subtitle: {
    ...typography.body,
    textAlign: "center",
    marginBottom: spacing.xl,
    maxWidth: 320,
  },
  button: {
    minWidth: 200,
  },
});
