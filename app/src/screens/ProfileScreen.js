import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { logout } from "../features/auth/authSlice";
import { clearCart } from "../features/cart/cartSlice";
import { authApi } from "../features/auth/authApi";
import { buyerApi } from "../features/buyer/buyerApi";
import { sellerApi } from "../features/seller/sellerApi";
import theme from "../utils/theme";

const ProfileScreen = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => {
          // Clear all caches
          dispatch(authApi.util.resetApiState());
          dispatch(buyerApi.util.resetApiState());
          dispatch(sellerApi.util.resetApiState());
          dispatch(clearCart());
          dispatch(logout());
        },
      },
    ]);
  };

  const profileOptions = [
    {
      id: 1,
      title: "Edit Profile",
      icon: "person-outline",
      onPress: () => {},
    },
    {
      id: 2,
      title: "Notifications",
      icon: "notifications-outline",
      onPress: () => {},
    },
    {
      id: 3,
      title: "Privacy Settings",
      icon: "shield-outline",
      onPress: () => {},
    },
    {
      id: 4,
      title: "Help & Support",
      icon: "help-circle-outline",
      onPress: () => {},
    },
    {
      id: 5,
      title: "About",
      icon: "information-circle-outline",
      onPress: () => {},
    },
  ];

  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={50} color={theme.colors.primary} />
        </View>
        <Text style={styles.name}>{user?.name || "User Name"}</Text>
        <Text style={styles.email}>{user?.email || "user@example.com"}</Text>
        <Text style={styles.userType}>
          {user?.role === "seller" ? "Seller Account" : "Buyer Account"}
        </Text>
      </View>

      <View style={styles.optionsContainer}>
        {profileOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.optionItem}
            onPress={option.onPress}
          >
            <View style={styles.optionLeft}>
              <Ionicons
                name={option.icon}
                size={24}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.optionText}>{option.title}</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={24}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={24} color={theme.colors.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    alignItems: "center",
    paddingVertical: 40,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  userType: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: "500",
  },
  optionsContainer: {
    marginTop: 20,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionText: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: 16,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    marginHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.error,
  },
  logoutText: {
    fontSize: 16,
    color: theme.colors.error,
    marginLeft: 8,
    fontWeight: "500",
  },
});

export default ProfileScreen;
