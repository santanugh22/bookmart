import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import {
  useGetSellerOrdersQuery,
  useUpdateOrderStatusMutation,
} from "../features/seller/sellerApi";
import theme from "../utils/theme";

const SellerOrdersScreen = () => {
  const { user } = useSelector((state) => state.auth);
  const {
    data: ordersData,
    isLoading,
    refetch,
  } = useGetSellerOrdersQuery(user?.id);
  const [updateOrderStatusMutation] = useUpdateOrderStatusMutation();

  const orders = ordersData?.orders || [];

  const onRefresh = () => {
    refetch();
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatusMutation({
        order_id: orderId,
        status: newStatus,
        seller_id: userId,
      }).unwrap();
      Alert.alert("Success", `Order status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating order status:", error);
      Alert.alert("Error", "Failed to update order status");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return theme.colors.warning;
      case "shipped":
        return theme.colors.info;
      case "delivered":
        return theme.colors.success;
      case "cancelled":
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusActions = (order) => {
    const actions = [];

    if (order.status === "pending") {
      actions.push({
        title: "Mark as Shipped",
        onPress: () => updateOrderStatus(order._id, "shipped"),
        color: theme.colors.info,
      });
      actions.push({
        title: "Cancel Order",
        onPress: () => updateOrderStatus(order._id, "cancelled"),
        color: theme.colors.error,
      });
    } else if (order.status === "shipped") {
      actions.push({
        title: "Mark as Delivered",
        onPress: () => updateOrderStatus(order._id, "delivered"),
        color: theme.colors.success,
      });
    }

    return actions;
  };

  const showOrderActions = (order) => {
    const actions = getStatusActions(order);

    if (actions.length === 0) return;

    const actionButtons = actions.map((action) => ({
      text: action.title,
      onPress: action.onPress,
    }));

    actionButtons.push({
      text: "Cancel",
      style: "cancel",
    });

    Alert.alert("Update Order Status", "Choose an action:", actionButtons);
  };

  const renderOrderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => showOrderActions(item)}
    >
      <View style={styles.orderHeader}>
        <Text style={styles.orderNumber}>#{item.orderNumber}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.buyerInfo}>
        <Text style={styles.buyerName}>{item.buyer.name}</Text>
        <Text style={styles.buyerEmail}>{item.buyer.email}</Text>
      </View>

      <View style={styles.itemsContainer}>
        {item.items.map((orderItem, index) => (
          <View key={index} style={styles.orderItem}>
            <Text style={styles.bookTitle}>{orderItem.book.title}</Text>
            <Text style={styles.itemDetails}>
              Qty: {orderItem.quantity} × ₹{orderItem.book.price}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.totalAmount}>Total: ₹{item.totalAmount}</Text>
        <Text style={styles.orderDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.shippingAddress}>
        <Text style={styles.addressTitle}>Shipping Address:</Text>
        <Text style={styles.addressText}>
          {item.shippingAddress.street}, {item.shippingAddress.city},{" "}
          {item.shippingAddress.state} - {item.shippingAddress.pincode}
        </Text>
      </View>

      {getStatusActions(item).length > 0 && (
        <View style={styles.actionHint}>
          <Ionicons
            name="hand-left-outline"
            size={16}
            color={theme.colors.textSecondary}
          />
          <Text style={styles.actionHintText}>Tap to update status</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Loading orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order Management</Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="receipt-outline"
            size={80}
            color={theme.colors.textSecondary}
          />
          <Text style={styles.emptyText}>No orders yet</Text>
          <Text style={styles.emptySubtext}>
            Orders from buyers will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
            />
          }
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    color: theme.colors.textSecondary,
    marginTop: 16,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 8,
    textAlign: "center",
  },
  listContainer: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
    color: theme.colors.surface,
  },
  buyerInfo: {
    marginBottom: 12,
  },
  buyerName: {
    fontSize: 14,
    fontWeight: "500",
    color: theme.colors.text,
  },
  buyerEmail: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  itemsContainer: {
    marginBottom: 12,
  },
  orderItem: {
    marginBottom: 4,
  },
  bookTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: theme.colors.text,
  },
  itemDetails: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.primary,
  },
  orderDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  shippingAddress: {
    marginBottom: 12,
  },
  addressTitle: {
    fontSize: 12,
    fontWeight: "500",
    color: theme.colors.text,
    marginBottom: 2,
  },
  addressText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  actionHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  actionHintText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
});

export default SellerOrdersScreen;
