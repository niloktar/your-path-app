import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { SpiralMark } from "@/components/ui/SpiralMark";
import { colors, fonts, radii, shadows } from "@/theme";

function TabIconWrap({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      {children}
    </View>
  );
}

/**
 * Lacivert (Night Skies #000181) alt navigasyon menüsü —
 * Powdered Lime (#D0FFA4) aktif vurgulu yuvarlatılmış pill bar.
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomMargin = Math.max(insets.bottom, Platform.OS === "ios" ? 12 : 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarLabelPosition: "below-icon",
        tabBarActiveTintColor: colors.powderedLime,
        tabBarInactiveTintColor: "rgba(255, 255, 255, 0.72)",
        tabBarStyle: {
          backgroundColor: colors.navy,
          borderTopWidth: 0,
          marginHorizontal: 14,
          marginBottom: bottomMargin,
          marginTop: 6,
          borderRadius: radii.pill,
          height: 66,
          paddingTop: 6,
          paddingBottom: 8,
          paddingHorizontal: 8,
          ...shadows.floating,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.sansBold,
          fontSize: 10.5,
          letterSpacing: 0.1,
          marginTop: 2,
        },
        sceneStyle: {
          backgroundColor: colors.bgCanvas,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Ana Sayfa",
          tabBarIcon: ({ focused }) => (
            <TabIconWrap focused={focused}>
              <Ionicons
                name={focused ? "home" : "home-outline"}
                size={20}
                color={
                  focused ? colors.powderedLime : "rgba(255, 255, 255, 0.75)"
                }
              />
            </TabIconWrap>
          ),
        }}
      />

      <Tabs.Screen
        name="events"
        options={{
          title: "Etkinlikler",
          tabBarIcon: ({ focused }) => (
            <TabIconWrap focused={focused}>
              <Ionicons
                name={focused ? "calendar" : "calendar-outline"}
                size={20}
                color={
                  focused ? colors.powderedLime : "rgba(255, 255, 255, 0.75)"
                }
              />
            </TabIconWrap>
          ),
        }}
      />

      <Tabs.Screen
        name="tickets"
        options={{
          title: "Biletlerim",
          tabBarIcon: ({ focused }) => (
            <TabIconWrap focused={focused}>
              <Ionicons
                name={focused ? "ticket" : "ticket-outline"}
                size={20}
                color={
                  focused ? colors.powderedLime : "rgba(255, 255, 255, 0.75)"
                }
              />
            </TabIconWrap>
          ),
        }}
      />

      <Tabs.Screen
        name="journey"
        options={{
          title: "Yolculuğum",
          tabBarIcon: ({ focused }) => (
            <TabIconWrap focused={focused}>
              <SpiralMark
                size={20}
                color={
                  focused ? colors.powderedLime : "rgba(255, 255, 255, 0.78)"
                }
                accentColor={
                  focused ? colors.sunnySkies : "rgba(255, 255, 255, 0.78)"
                }
                strokeWidth={focused ? 2.5 : 2}
              />
            </TabIconWrap>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 44,
    height: 28,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapActive: {
    backgroundColor: "rgba(131, 231, 255, 0.2)",
  },
});
