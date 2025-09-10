import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  ActivityIndicator,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useGetBuyerOrdersQuery } from "../features/buyer/buyerApi";
import theme from "../utils/theme";
import typography from "../utils/typography";

const OrdersScreen = ({ navigation }) => {
  const { userId } = useSelector((state) => state.auth);
  const {
    data: ordersData,
    isLoading,
    refetch,
  } = useGetBuyerOrdersQuery(userId);

  // Refetch orders when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch])
  );

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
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

  const getStatusIcon = (status) => {
    switch (status) {
      case "Pending":
        return "hourglass-outline";
      case "Shipped":
        return "car-outline";
      case "Delivered":
        return "checkmark-circle-outline";
      case "Cancelled":
        return "close-circle-outline";
      default:
        return "help-circle-outline";
    }
  };

  const renderOrder = ({ item: order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderId}>Order #{order.id}</Text>
          <Text style={styles.orderDate}>
            {new Date(order.order_date).toLocaleDateString()}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(order.status) },
          ]}
        >
          <Ionicons
            name={getStatusIcon(order.status)}
            size={16}
            color={theme.colors.surface}
          />
          <Text style={styles.statusText}>{order.status}</Text>
        </View>
      </View>

      <View style={styles.orderContent}>
        <View style={styles.bookInfo}>
          <View style={styles.imageContainer}>
            {order.book_image ? (
              <Image
                source={{ uri: `http://localhost:3000${order.book_image}` }}
                style={styles.bookImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.placeholderImage}>
                <Ionicons
                  name="book"
                  size={20}
                  color={theme.colors.textSecondary}
                />
              </View>
            )}
          </View>
          <View style={styles.bookDetails}>
            <Text style={styles.bookTitle} numberOfLines={2}>
              {order.book_title}
            </Text>
            <Text style={styles.sellerName}>by {order.seller_name}</Text>
            <View style={styles.orderMeta}>
              <Text style={styles.quantity}>Qty: {order.quantity}</Text>
              <Text style={styles.price}>₹{order.total_price}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={refetch}>
          <Ionicons name="refresh" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      {ordersData?.orders?.length > 0 ? (
        <FlatList
          data={ordersData.orders}
          renderItem={renderOrder}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.ordersList}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="receipt-outline"
            size={64}
            color={theme.colors.textSecondary}
          />
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>
            Start shopping to see your orders here
          </Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate("Storefront")}
          >
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: typography.sizes.h2,
    fontFamily: typography.fonts.heading,
    color: theme.colors.primary,
  },
  refreshButton: {
    padding: theme.spacing.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  ordersList: {
    padding: theme.spacing.md,
  },
  orderCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
    overflow: "hidden",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: theme.spacing.md,
    backgroundColor: theme.colors.muted,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
  },
  orderDate: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
    gap: theme.spacing.xs,
  },
  statusText: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.surface,
  },
  orderContent: {
    padding: theme.spacing.md,
  },
  bookInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  imageContainer: {
    width: 50,
    height: 70,
    borderRadius: theme.radius.sm,
    overflow: "hidden",
    marginRight: theme.spacing.md,
  },
  bookImage: {
    width: "100%",
    height: "100%",
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    backgroundColor: theme.colors.muted,
    justifyContent: "center",
    alignItems: "center",
  },
  bookDetails: {
    flex: 1,
  },
  bookTitle: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  sellerName: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  orderMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quantity: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
  },
  price: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.accent,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.sizes.h2,
    fontFamily: typography.fonts.heading,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  emptySubtitle: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginBottom: theme.spacing.xl,
  },
  shopButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  shopButtonText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.surface,
  },
});

export default OrdersScreen;
