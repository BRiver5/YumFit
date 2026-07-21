import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { BottomTabs } from "./BottomTabs";
import { AddFoodScreen } from "../screens/AddFoodScreen";
import { NewPresetScreen } from "../screens/NewPresetScreen";

export type RootStackParamList = {
  Tabs: undefined;
  AddFood: undefined;
  NewPreset: { presetId?: number } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={BottomTabs} />
        <Stack.Group screenOptions={{ presentation: "modal" }}>
          <Stack.Screen name="AddFood" component={AddFoodScreen} />
          <Stack.Screen name="NewPreset" component={NewPresetScreen} />
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
