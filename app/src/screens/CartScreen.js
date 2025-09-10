import React, { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import {
  useGetCartQuery,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
  usePlaceOrderMutation,
} from "../features/buyer/buyerApi";
import {
  setCartItems,
  updateCartItemLocal,
  removeFromCartLocal,
  clearCart,
} from "../features/cart/cartSlice";
import { showErrorAlert, showSuccessAlert } from "../utils/errorHandler";
import theme from "../utils/theme";
import typography from "../utils/typography";

const CartScreen = ({ navigation }) => {
  const { userId } = useSelector((state) => state.auth);
  const {
    items: cartItems,
    itemsCount,
    totalPrice,
  } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const {
    data: cartData,
    isLoading,
    refetch,
    isError,
    error,
  } = useGetCartQuery(userId, {
    skip: !userId, // Skip the query if userId is not available
  });
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [placeOrder, { isLoading: isPlacingOrder }] = usePlaceOrderMutation();

  // Refetch cart data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch])
  );

  // Sync cart data with Redux store when API data changes
  useEffect(() => {
    if (cartData) {
      dispatch(setCartItems(cartData));
    }
  }, [cartData, dispatch]);

  const handleQuantityUpdate = async (cartItemId, newQuantity) => {
    try {
      await updateCartItem({
        id: cartItemId,
        buyer_id: userId,
        quantity: newQuantity,
      }).unwrap();

      // Update local cart state
      dispatch(updateCartItemLocal({ id: cartItemId, quantity: newQuantity }));
    } catch (error) {
      showErrorAlert(error, "Update Cart Failed");
    }
  };

  const handleRemoveItem = async (cartItemId) => {
    Alert.alert(
      "Remove Item",
      "Are you sure you want to remove this item from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeFromCart({
                id: cartItemId,
                buyer_id: userId,
              }).unwrap();

              // Update local cart state
              dispatch(removeFromCartLocal(cartItemId));
            } catch (error) {
              showErrorAlert(error, "Remove Item Failed");
            }
          },
        },
      ]
    );
  };

  const handleCheckout = async () => {
    if (!cartData?.cart_items?.length) {
      Alert.alert("Error", "Your cart is empty");
      return;
    }

    Alert.alert("Confirm Order", `Total amount: ₹${cartData.total_price}`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Place Order",
        onPress: async () => {
          try {
            await placeOrder({ buyer_id: userId }).unwrap();
            dispatch(clearCart()); // Clear cart after successful order
            showSuccessAlert("Order placed successfully!", "Success", () =>
              navigation.navigate("Orders")
            );
          } catch (error) {
            showErrorAlert(error, "Place Order Failed");
          }
        },
      },
    ]);
  };

  const renderCartItem = ({ item }) => (
    <View style={styles.cartItem}>
      <View style={styles.itemImageContainer}>
        {item.image_url ? (
          <Image
            source={{ uri: `http://localhost:3000${item.image_url}` }}
            style={styles.itemImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons
              name="book"
              size={24}
              color={theme.colors.textSecondary}
            />
          </View>
        )}
      </View>

      <View style={styles.itemDetails}>
        <Text style={styles.itemTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.itemSeller}>by {item.seller_name}</Text>
        <Text style={styles.itemPrice}>₹{item.price}</Text>
      </View>

      <View style={styles.quantityContainer}>
        <TouchableOpacity
          style={[
            styles.quantityButton,
            item.quantity === 1 && styles.quantityButtonDisabled,
          ]}
          onPress={() => handleQuantityUpdate(item.id, item.quantity - 1)}
          disabled={item.quantity === 1}
        >
          <Ionicons name="remove" size={16} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.quantityText}>{item.quantity}</Text>
        <TouchableOpacity
          style={[
            styles.quantityButton,
            item.quantity >= item.stock && styles.quantityButtonDisabled,
          ]}
          onPress={() => handleQuantityUpdate(item.id, item.quantity + 1)}
          disabled={item.quantity >= item.stock}
        >
          <Ionicons name="add" size={16} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemoveItem(item.id)}
      >
        <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading cart...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Cart</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={refetch}>
          <Ionicons name="refresh" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      {cartData?.cart_items?.length > 0 ? (
        <>
          <FlatList
            data={cartData.cart_items}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.cartList}
            showsVerticalScrollIndicator={false}
          />

          <View style={styles.footer}>
            <View style={styles.summaryContainer}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Items:</Text>
                <Text style={styles.summaryValue}>{cartData.items_count}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total Amount:</Text>
                <Text style={styles.totalValue}>₹{cartData.total_price}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.checkoutButton,
                isPlacingOrder && styles.checkoutButtonDisabled,
              ]}
              onPress={handleCheckout}
              disabled={isPlacingOrder}
            >
              {isPlacingOrder ? (
                <ActivityIndicator color={theme.colors.surface} size="small" />
              ) : (
                <>
                  <Ionicons
                    name="card"
                    size={20}
                    color={theme.colors.surface}
                  />
                  <Text style={styles.checkoutButtonText}>Checkout</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="cart-outline"
            size={64}
            color={theme.colors.textSecondary}
          />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Browse our collection and add books to your cart
          </Text>
          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate("Storefront")}
          >
            <Text style={styles.browseButtonText}>Browse Books</Text>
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
    alignItems: "center",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: theme.spacing.sm,
    marginRight: theme.spacing.sm,
  },
  headerTitle: {
    flex: 1,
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
  cartList: {
    padding: theme.spacing.md,
  },
  cartItem: {
    flexDirection: "row",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    alignItems: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemImageContainer: {
    width: 60,
    height: 80,
    borderRadius: theme.radius.sm,
    overflow: "hidden",
    marginRight: theme.spacing.md,
  },
  itemImage: {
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
  itemDetails: {
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  itemTitle: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  itemSeller: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  itemPrice: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.accent,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.muted,
    borderRadius: theme.radius.sm,
    marginRight: theme.spacing.sm,
  },
  quantityButton: {
    padding: theme.spacing.xs,
  },
  quantityButtonDisabled: {
    opacity: 0.3,
  },
  quantityText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    minWidth: 30,
    textAlign: "center",
  },
  removeButton: {
    padding: theme.spacing.sm,
  },
  footer: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  summaryContainer: {
    marginBottom: theme.spacing.md,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.xs,
  },
  summaryLabel: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
  },
  summaryValue: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
  },
  totalLabel: {
    fontSize: typography.sizes.h3,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
  },
  totalValue: {
    fontSize: typography.sizes.h3,
    fontFamily: typography.fonts.heading,
    color: theme.colors.accent,
  },
  checkoutButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.sm,
  },
  checkoutButtonDisabled: {
    opacity: 0.6,
  },
  checkoutButtonText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.surface,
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
  browseButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  browseButtonText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.surface,
  },
});

export default CartScreen;
