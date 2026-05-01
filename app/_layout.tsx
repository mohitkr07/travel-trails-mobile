import DimmingOverlay from "@/components/DimmingOverlay";
import GlobalLoader from "@/components/GlobalLoader";
import MyBottomSheet from "@/components/MyBottomSheet";
import { ToastProvider } from "@/components/ui/Toast";
import { MyDarkTheme, MyLightTheme } from "@/constants/Theme";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getProfileAsync } from "@/networking/profile";
import { setIsOnboardingComplete } from "@/redux/slices/authSlice";
import { persistor, store } from "@/redux/store";
import { ThemeProvider } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { enableScreens } from "react-native-screens";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

enableScreens();

const RootStack = () => {
  const colorScheme = useColorScheme();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isOnboardingComplete } = useAppSelector(
    (state) => state.auth,
  );

  // Fetch profile on auth to determine onboarding state
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getProfileAsync())
        .unwrap()
        .then((profile) => {
          // Backend returns onboardedAt when onboarding is complete
          const isOnboarded = !!profile?.onboardedAt;
          dispatch(setIsOnboardingComplete(isOnboarded));
        })
        .catch(() => {
          dispatch(setIsOnboardingComplete(false));
        });
    }
  }, [isAuthenticated, dispatch]);

  return (
    <ThemeProvider value={colorScheme === "dark" ? MyDarkTheme : MyLightTheme}>
      <ToastProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "fade",
            gestureEnabled: true,
          }}
        >
          {/* ── Unauthenticated: Welcome + Auth ── */}
          <Stack.Protected guard={!isAuthenticated}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
          </Stack.Protected>

          {/* ── Authenticated but not onboarded ── */}
          <Stack.Protected guard={isAuthenticated && !isOnboardingComplete}>
            <Stack.Screen name="(onboard)" />
          </Stack.Protected>

          {/* ── Fully authenticated ── */}
          <Stack.Protected guard={isAuthenticated && isOnboardingComplete}>
            <Stack.Screen name="(tabs)" />
          </Stack.Protected>

          {/* ── Standalone screens (accessible from any state) ── */}
          <Stack.Screen
            name="tour/[slug]"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="booking/[id]"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="booking/create"
            options={{ animation: "slide_from_bottom" }}
          />
          <Stack.Screen
            name="booking/[id]/confirmation"
            options={{ animation: "fade" }}
          />
          <Stack.Screen
            name="booking/[id]/review"
            options={{ animation: "slide_from_bottom" }}
          />
          <Stack.Screen
            name="profile/reviews"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="profile/enquiries"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="profile/settings"
            options={{ animation: "slide_from_right" }}
          />
        </Stack>
        <StatusBar style="auto" />
        <DimmingOverlay />
        <MyBottomSheet />
        <GlobalLoader />
      </ToastProvider>
    </ThemeProvider>
  );
};

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <RootStack />
          </PersistGate>
        </Provider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
