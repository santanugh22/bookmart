import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  RefreshControl,
  Alert,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import {
  useGetAllBooksQuery,
  useAddToCartMutation,
} from "../features/buyer/buyerApi";
import theme from "../utils/theme";
import typography from "../utils/typography";

const StorefrontScreen = ({ navigation }) => {
  const [page, setPage] = useState(1);
  const { userId } = useSelector((state) => state.auth);
  const { data, isLoading, refetch, isFetching } = useGetAllBooksQuery({
    page,
    limit: 10,
  });
  const [addToCart] = useAddToCartMutation();

  const handleAddToCart = async (bookId) => {
    if (!userId) return;

    try {
      await addToCart({
        buyer_id: userId,
        book_id: bookId,
        quantity: 1,
      }).unwrap();
      Alert.alert("Success", "Book added to cart!");
    } catch (error) {
      Alert.alert("Error", "Failed to add book to cart");
    }
  };

  const handleBookPress = (book) => {
    navigation.navigate("BookDetail", { book });
  };

  const loadMore = () => {
    if (data?.pagination?.hasMore && !isFetching) {
      setPage((prev) => prev + 1);
    }
  };

  const renderBookCard = ({ item: book }) => (
    <TouchableOpacity
      style={styles.bookCard}
      onPress={() => handleBookPress(book)}
    >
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
              size={32}
              color={theme.colors.textSecondary}
            />
          </View>
        )}
      </View>

      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>
          {book.title}
        </Text>
        <Text style={styles.sellerName} numberOfLines={1}>
          by {book.seller_name}
        </Text>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>₹{book.price}</Text>
          <Text style={styles.stock}>Stock: {book.stock}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.addToCartButton}
        onPress={() => handleAddToCart(book.id)}
      >
        <Ionicons name="cart" size={16} color={theme.colors.surface} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Discover Books</Text>
          <Text style={styles.headerSubtitle}>Find your next great read</Text>
        </View>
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

      <FlatList
        data={data?.books || []}
        renderItem={renderBookCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              setPage(1);
              refetch();
            }}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          !isLoading && (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="book-outline"
                size={64}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.emptyText}>No books available</Text>
              <TouchableOpacity style={styles.retryButton} onPress={refetch}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )
        }
      />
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
  headerSubtitle: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
  },
  cartButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.muted,
  },
  listContainer: {
    padding: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  bookCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    margin: theme.spacing.xs,
    overflow: "hidden",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: "relative",
  },
  imageContainer: {
    width: "100%",
    height: 180,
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
  bookInfo: {
    padding: theme.spacing.sm,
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
  priceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.accent,
  },
  stock: {
    fontSize: typography.sizes.tiny,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
  },
  addToCartButton: {
    position: "absolute",
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.radius.sm,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: theme.colors.secondary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: theme.spacing.xl * 2,
  },
  emptyText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.sm,
  },
  retryButtonText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.surface,
  },
});

export default StorefrontScreen;
