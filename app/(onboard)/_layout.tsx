import { Stack } from "expo-router";
import React from "react";

const OnboardLayout = () => {
  return (
    <Stack
      screenOptions={{ headerShown: false, animation: "slide_from_right" }}
    >
      <Stack.Screen name="profileForm" />
      <Stack.Screen name="preferredDestination" />
      <Stack.Screen name="tripSurvey" />
      <Stack.Screen name="profilePic" />
    </Stack>
  );
};

export default OnboardLayout;
