import React from "react";
import { Image, Text, View, StyleSheet, Platform } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { AppProvider, useApp } from "./src/context/AppContext";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import HomeScreen from "./src/screens/HomeScreen";
import CheckInScreen from "./src/screens/CheckInScreen";
import ReliefScreen from "./src/screens/ReliefScreen";
import WellnessScreen from "./src/screens/WellnessScreen";
import CareScreen from "./src/screens/CareScreen";
import { colors } from "./src/theme";

const Tab = createBottomTabNavigator();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.cream,
    card: colors.cream,
    primary: colors.primary,
  },
};

const icon =
  (name) =>
  ({ color, size }) => <Ionicons name={name} color={color} size={size} />;

function BrandHeader() {
  return (
    <View style={styles.brandRow}>
      <Image
        source={require("./assets/logo-mark.png")}
        style={styles.logoMark}
        resizeMode="contain"
        accessibilityLabel="Her Cycle logo"
      />
      <Text style={styles.brandText}>Her Cycle</Text>
    </View>
  );
}

function RootNavigator() {
  const { data } = useApp();

  if (!data.profile.onboarded) {
    return <OnboardingScreen />;
  }

  return (
    <NavigationContainer theme={theme}>
      <Tab.Navigator
        screenOptions={{
          headerTitle: () => <BrandHeader />,
          headerStyle: { backgroundColor: colors.cream },
          headerShadowVisible: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.mutedPlum,
          tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.blush },
          tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ tabBarIcon: icon("home-outline") }}
        />
        <Tab.Screen
          name="Check-in"
          component={CheckInScreen}
          options={{ tabBarIcon: icon("heart-outline") }}
        />
        <Tab.Screen
          name="Relief"
          component={ReliefScreen}
          options={{ tabBarIcon: icon("fitness-outline") }}
        />
        <Tab.Screen
          name="Wellness"
          component={WellnessScreen}
          options={{ tabBarIcon: icon("nutrition-outline") }}
        />
        <Tab.Screen
          name="Care"
          component={CareScreen}
          options={{ tabBarIcon: icon("scale-outline") }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor={colors.cream} />
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoMark: {
    width: 30,
    height: 30,
    marginRight: 8,
    borderRadius: 6,
  },
  brandText: {
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    fontSize: 21,
    color: colors.plum,
  },
});
