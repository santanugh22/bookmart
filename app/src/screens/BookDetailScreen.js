import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useAddToCartMutation } from "../features/buyer/buyerApi";
import { showErrorAlert, showSuccessAlert } from "../utils/errorHandler";
import theme from "../utils/theme";
import typography from "../utils/typography";

const BookDetailScreen = ({ navigation, route }) => {
  const { book } = route.params;
  const { userId } = useSelector((state) => state.auth);
  const [quantity, setQuantity] = useState(1);
  const [addToCart, { isLoading }] = useAddToCartMutation();

  const handleAddToCart = async () => {
    if (!userId) return;

    try {
      await addToCart({
        buyer_id: userId,
        book_id: book.id,
        quantity,
      }).unwrap();
      showSuccessAlert(`${quantity} book(s) added to cart!`);
    } catch (error) {
      showErrorAlert(error, "Add to Cart Failed");
    }
  };

  const incrementQuantity = () => {
    if (quantity < book.stock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Details</Text>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => navigation.navigate("Cart")}
        >
          <Ionicons
            name="cart-outline"
            size={24}
            color={theme.colors.primary}
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          {book.image_url ? (
            <Image
              source={{ uri: `http://localhost:3000${book.image_url}` }}
              style={styles.bookImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons
                name="book"
                size={64}
                color={theme.colors.textSecondary}
              />
            </View>
          )}
        </View>

        <View style={styles.bookDetails}>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.seller}>by {book.seller_name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{book.price}</Text>
            <View style={styles.stockBadge}>
              <Text style={styles.stockText}>
                {book.stock > 0 ? `${book.stock} in stock` : "Out of stock"}
              </Text>
            </View>
          </View>

          {book.description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionTitle}>Description</Text>
              <Text style={styles.description}>{book.description}</Text>
            </View>
          )}

          <View style={styles.sellerInfo}>
            <Text style={styles.sellerInfoTitle}>Seller Information</Text>
            <View style={styles.sellerRow}>
              <Ionicons
                name="storefront"
                size={20}
                color={theme.colors.primary}
              />
              <Text style={styles.sellerText}>{book.seller_name}</Text>
            </View>
            <View style={styles.sellerRow}>
              <Ionicons name="mail" size={20} color={theme.colors.primary} />
              <Text style={styles.sellerText}>{book.seller_email}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {book.stock > 0 && (
        <View style={styles.footer}>
          <View style={styles.quantityContainer}>
            <Text style={styles.quantityLabel}>Quantity:</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={[
                  styles.quantityButton,
                  quantity === 1 && styles.quantityButtonDisabled,
                ]}
                onPress={decrementQuantity}
                disabled={quantity === 1}
              >
                <Ionicons
                  name="remove"
                  size={20}
                  color={theme.colors.textPrimary}
                />
              </TouchableOpacity>
              <Text style={styles.quantityText}>{quantity}</Text>
              <TouchableOpacity
                style={[
                  styles.quantityButton,
                  quantity === book.stock && styles.quantityButtonDisabled,
                ]}
                onPress={incrementQuantity}
                disabled={quantity === book.stock}
              >
                <Ionicons
                  name="add"
                  size={20}
                  color={theme.colors.textPrimary}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.addToCartButton,
              isLoading && styles.addToCartButtonDisabled,
            ]}
            onPress={handleAddToCart}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={theme.colors.surface} size="small" />
            ) : (
              <>
                <Ionicons name="cart" size={20} color={theme.colors.surface} />
                <Text style={styles.addToCartText}>Add to Cart</Text>
              </>
            )}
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
    fontSize: typography.sizes.h3,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.primary,
  },
  cartButton: {
    padding: theme.spacing.sm,
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    width: "100%",
    height: 300,
    backgroundColor: theme.colors.muted,
  },
  bookImage: {
    width: "100%",
    height: "100%",
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.muted,
  },
  bookDetails: {
    padding: theme.spacing.md,
  },
  title: {
    fontSize: typography.sizes.h2,
    fontFamily: typography.fonts.heading,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  seller: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  price: {
    fontSize: typography.sizes.h2,
    fontFamily: typography.fonts.heading,
    color: theme.colors.accent,
  },
  stockBadge: {
    backgroundColor: theme.colors.accent,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.sm,
  },
  stockText: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.surface,
  },
  descriptionContainer: {
    marginBottom: theme.spacing.lg,
  },
  descriptionTitle: {
    fontSize: typography.sizes.h3,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  description: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    lineHeight: typography.lineHeights.body * typography.sizes.body,
  },
  sellerInfo: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  sellerInfoTitle: {
    fontSize: typography.sizes.h3,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  sellerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.xs,
  },
  sellerText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.sm,
  },
  footer: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  quantityContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  quantityLabel: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.muted,
    borderRadius: theme.radius.sm,
  },
  quantityButton: {
    padding: theme.spacing.sm,
  },
  quantityButtonDisabled: {
    opacity: 0.3,
  },
  quantityText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    minWidth: 40,
    textAlign: "center",
  },
  addToCartButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.sm,
  },
  addToCartButtonDisabled: {
    opacity: 0.6,
  },
  addToCartText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.surface,
  },
});

export default BookDetailScreen;
