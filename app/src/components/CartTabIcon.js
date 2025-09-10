import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import theme from "../utils/theme";

const CartTabIcon = ({ focused, color, size }) => {
  const { itemsCount } = useSelector((state) => state.cart);

  return (
    <View style={styles.container}>
      <Ionicons
        name={focused ? "cart" : "cart-outline"}
        size={size}
        color={color}
      />
      {itemsCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {itemsCount >= 9 ? "9+" : itemsCount}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: theme.colors.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: theme.colors.surface,
  },
  badgeText: {
    color: theme.colors.surface,
    fontSize: 10,
    fontWeight: "bold",
  },
});

export default CartTabIcon;
