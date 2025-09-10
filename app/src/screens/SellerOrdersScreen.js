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
import { showErrorAlert, showSuccessAlert } from "../utils/errorHandler";
import theme from "../utils/theme";

const SellerOrdersScreen = () => {
  const { user, userId } = useSelector((state) => state.auth);
  const {
    data: ordersData,
    isLoading,
    isSuccess,
    refetch,
  } = useGetSellerOrdersQuery(userId);
  const [updateOrderStatusMutation] = useUpdateOrderStatusMutation();

  const [orders, setOrders] = useState([]);

  useFocusEffect(
    useCallback(() => {
      // Refetch data when screen comes into focus
      refetch();

      if (isSuccess && ordersData) {
        console.log("Orders data:", ordersData);
        setOrders(ordersData?.orders || []);
      }
    }, [isSuccess, ordersData, refetch])
  );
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
      showSuccessAlert(`Order status updated to ${newStatus}`);
    } catch (error) {
      showErrorAlert(error, "Update Order Status Failed");
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "#FFA500"; // Orange
      case "shipped":
        return "#2196F3"; // Blue
      case "delivered":
        return "#4CAF50"; // Green
      case "cancelled":
        return "#F44336"; // Red
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusActions = (order) => {
    const actions = [];

    if (order.status === "Pending") {
      actions.push({
        title: "Mark as Shipped",
        onPress: () => updateOrderStatus(order.id, "Shipped"),
        color: theme.colors.info,
      });
      actions.push({
        title: "Cancel Order",
        onPress: () => updateOrderStatus(order.id, "Cancelled"),
        color: theme.colors.error,
      });
    } else if (order.status === "Shipped") {
      actions.push({
        title: "Mark as Delivered",
        onPress: () => updateOrderStatus(order.id, "Delivered"),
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
        <Text style={styles.orderNumber}>#ORD-{item.id}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.buyerInfo}>
        <Text style={styles.buyerName}>{item.buyer_name}</Text>
        <Text style={styles.buyerEmail}>{item.buyer_email}</Text>
      </View>

      <View style={styles.itemsContainer}>
        <View style={styles.orderItem}>
          <Text style={styles.bookTitle}>{item.book_title}</Text>
          <Text style={styles.itemDetails}>
            Qty: {item.quantity} × ₹{item.total_price / item.quantity}
          </Text>
        </View>
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.totalAmount}>Total: ₹{item.total_price}</Text>
        <Text style={styles.orderDate}>
          {new Date(item.order_date).toLocaleDateString()}
        </Text>
      </View>

      {item.shipping_address && (
        <View style={styles.shippingAddress}>
          <Text style={styles.addressTitle}>Shipping Address:</Text>
          <Text style={styles.addressText}>{item.shipping_address}</Text>
        </View>
      )}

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
          keyExtractor={(item) => item.id.toString()}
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 80,
    alignItems: "center",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
    color: theme.colors.surface,
    textAlign: "center",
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
