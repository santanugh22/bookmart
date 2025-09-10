import { Platform } from "react-native";
import { useState, useEffect } from "react";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";

import { Provider, useSelector } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { Ionicons } from "@expo/vector-icons";
import CartTabIcon from "./src/components/CartTabIcon";
import { store, persistor } from "./src/store/store";

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

// Import screens
import AuthScreen from "./src/screens/AuthScreen";
import StorefrontScreen from "./src/screens/StorefrontScreen";
import BookDetailScreen from "./src/screens/BookDetailScreen";
import CartScreen from "./src/screens/CartScreen";
import OrdersScreen from "./src/screens/OrdersScreen";
import SellerDashboardScreen from "./src/screens/SellerDashboardScreen";
import AddBookScreen from "./src/screens/AddBookScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import SellerBooksScreen from "./src/screens/SellerBooksScreen";
import SellerOrdersScreen from "./src/screens/SellerOrdersScreen";

// Import theme
import theme from "./src/utils/theme";

SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Buyer Tab Navigator
const BuyerTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        if (route.name === "Storefront") {
          iconName = focused ? "home" : "home-outline";
        } else if (route.name === "Cart") {
          iconName = focused ? "cart" : "cart-outline";
        } else if (route.name === "Orders") {
          iconName = focused ? "receipt" : "receipt-outline";
        } else if (route.name === "Profile") {
          iconName = focused ? "person" : "person-outline";
        }
        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.textSecondary,
      tabBarStyle: {
        backgroundColor: theme.colors.surface,
        borderTopColor: theme.colors.border,
        paddingBottom: Platform.OS === "ios" ? 20 : 10,
        height: Platform.OS === "ios" ? 85 : 65,
      },
      headerShown: false,
    })}
  >
    <Tab.Screen name="Storefront" component={StorefrontScreen} />
    <Tab.Screen name="Cart" component={CartScreen} />
    <Tab.Screen name="Orders" component={OrdersScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

// Seller Tab Navigator
const SellerTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        if (route.name === "Dashboard") {
          iconName = focused ? "grid" : "grid-outline";
        } else if (route.name === "Books") {
          iconName = focused ? "library" : "library-outline";
        } else if (route.name === "Orders") {
          iconName = focused ? "receipt" : "receipt-outline";
        } else if (route.name === "Profile") {
          iconName = focused ? "person" : "person-outline";
        }
        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.textSecondary,
      tabBarStyle: {
        backgroundColor: theme.colors.surface,
        borderTopColor: theme.colors.border,
        paddingBottom: Platform.OS === "ios" ? 20 : 10,
        height: Platform.OS === "ios" ? 85 : 65,
      },
      headerShown: false,
    })}
  >
    <Tab.Screen name="Dashboard" component={SellerDashboardScreen} />
    <Tab.Screen name="Books" component={SellerBooksScreen} />
    <Tab.Screen name="Orders" component={SellerOrdersScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

// Main App Navigator
const AppNavigator = () => {
  const { isAuthenticated, userType } = useSelector((state) => state.auth);

  const [loaded, error] = useFonts({
    "Inter-Regular": require("./assets/fonts/InterRegular.ttf"),
    "Inter-SemiBold": require("./assets/fonts/InterSemiBold.ttf"),
    "Merriweather-SemiBold": require("./assets/fonts/MerriweatherSemiBold.ttf"),
    "Merriweather-Regular": require("./assets/fonts/MerriweatherRegular.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : userType === "buyer" ? (
          <>
            <Stack.Screen name="BuyerTabs" component={BuyerTabs} />
            <Stack.Screen
              name="BookDetail"
              component={BookDetailScreen}
              options={{ headerShown: false }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="SellerTabs" component={SellerTabs} />
            <Stack.Screen
              name="AddBook"
              component={AddBookScreen}
              options={{ headerShown: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <StatusBar style="auto" />
        <AppNavigator />
      </PersistGate>
    </Provider>
  );
}
