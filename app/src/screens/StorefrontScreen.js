import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  StatusBar,
  FlatList,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import {
  useGetAllBooksQuery,
  useAddToCartMutation,
} from "../features/buyer/buyerApi";
import { addToCartLocal } from "../features/cart/cartSlice";
import { showErrorAlert, showSuccessAlert } from "../utils/errorHandler";
import theme from "../utils/theme";
import typography from "../utils/typography";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const TikTokStorefrontScreen = ({ navigation }) => {
  const { userId } = useSelector((state) => state.auth);
  const { itemsCount } = useSelector((state) => state.cart);
  const [books, setBooks] = useState([]);
  const dispatch = useDispatch();
  const { data, isLoading, refetch } = useGetAllBooksQuery({
    page: 1,
    limit: 100,
  });

  useEffect(() => {
    if (data) {
      // Handle the new data
      console.log("Fetched books:", data.books);
      setBooks(data.books || []);
    }
  }, [data]);

  // Refetch books when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const [addToCart] = useAddToCartMutation();
  const flatListRef = useRef();

  const handleAddToCart = async (book) => {
    if (!userId) return;

    try {
      await addToCart({
        buyer_id: userId,
        book_id: book.id,
        quantity: 1,
      }).unwrap();

      dispatch(
        addToCartLocal({
          id: Date.now(),
          book_id: book.id,
          title: book.title,
          price: book.price,
          image_url: book.image_url,
          seller_name: book.seller_name,
          stock: book.stock,
          quantity: 1,
        })
      );

      showSuccessAlert("Book added to cart!");
    } catch (error) {
      showErrorAlert(error, "Add to Cart Failed");
    }
  };

  const renderCartBadge = () => {
    if (itemsCount === 0) return null;

    return (
      <View style={styles.cartBadge}>
        <Text style={styles.cartBadgeText}>
          {itemsCount >= 9 ? "9+" : itemsCount}
        </Text>
      </View>
    );
  };

  const renderBookItem = ({ item: book, index }) => (
    <View style={styles.bookScreen}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Book Image Background */}
      <View style={styles.imageBackground}>
        {book.image_url ? (
          <Image
            source={{
              uri: `http://localhost:3000${book.image_url}`,
            }}
            style={styles.fullScreenImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderFullImage}>
            <Ionicons name="book" size={80} color={theme.colors.surface} />
          </View>
        )}

        {/* Gradient Overlay */}
        <View style={styles.gradientOverlay} />
      </View>

      {/* Floating Content */}
      <View style={styles.floatingContent}>
        {/* Top Bar - Empty for now since we have fixed cart button */}
        <View style={styles.topBar}>
          <View style={styles.placeholder} />
          <View style={styles.placeholder} />
        </View>

        {/* Book Details */}
        <View style={styles.bookDetails}>
          <Text style={styles.bookTitle}>{book.title}</Text>
          <Text style={styles.bookAuthor}>by {book.seller_name}</Text>
          <Text style={styles.bookPrice}>₹{book.price}</Text>

          {book.description && (
            <Text style={styles.bookDescription} numberOfLines={3}>
              {book.description}
            </Text>
          )}

          <View style={styles.bookStats}>
            <View style={styles.statItem}>
              <Ionicons name="cube" size={16} color={theme.colors.surface} />
              <Text style={styles.statText}>Stock: {book.stock}</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons - Positioned above tab bar */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={styles.addToCartButtonLarge}
            onPress={() => handleAddToCart(book)}
          >
            <Ionicons name="cart" size={20} color={theme.colors.surface} />
            <Text style={styles.addToCartTextLarge}>Add to Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.detailsButton}
            onPress={() => navigation.navigate("BookDetail", { book })}
          >
            <Ionicons
              name="information-circle"
              size={20}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Page Indicator */}
        <View style={styles.pageIndicator}>
          <Text style={styles.pageText}>
            {index + 1} / {books.length}
          </Text>
        </View>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={theme.colors.primary}
        />
        <Text style={styles.loadingText}>Loading amazing books...</Text>
      </View>
    );
  }

  if (books.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={theme.colors.background}
        />
        <Ionicons
          name="book-outline"
          size={80}
          color={theme.colors.textSecondary}
        />
        <Text style={styles.emptyText}>No books available</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={refetch}>
          <Text style={styles.refreshText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={books}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id.toString()}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToAlignment="start"
        snapToInterval={SCREEN_HEIGHT}
        decelerationRate="fast"
      />

      {/* Fixed Cart Button */}
      <TouchableOpacity
        style={styles.fixedCartButton}
        onPress={() => navigation.navigate("Cart")}
      >
        <Ionicons name="cart" size={24} color={theme.colors.surface} />
        {renderCartBadge()}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  bookScreen: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  imageBackground: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  fullScreenImage: {
    width: "100%",
    height: "100%",
  },
  placeholderFullImage: {
    width: "100%",
    height: "100%",
    backgroundColor: theme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  gradientOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  floatingContent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "space-between",
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 120, // Extra padding to avoid tab bar
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 10,
  },
  placeholder: {
    width: 44,
    height: 44,
  },
  cartButton: {
    padding: 10,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 25,
    position: "relative",
  },
  cartBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: theme.colors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadgeText: {
    color: theme.colors.surface,
    fontSize: 12,
    fontWeight: "bold",
  },
  bookDetails: {
    flex: 1,
    justifyContent: "flex-end",
    paddingBottom: 20,
  },
  bookTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: theme.colors.surface,
    marginBottom: 8,
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bookAuthor: {
    fontSize: 18,
    color: theme.colors.surface,
    marginBottom: 8,
    opacity: 0.9,
  },
  bookPrice: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.secondary,
    marginBottom: 12,
  },
  bookDescription: {
    fontSize: 16,
    color: theme.colors.surface,
    lineHeight: 22,
    marginBottom: 16,
    opacity: 0.9,
  },
  bookStats: {
    flexDirection: "row",
    marginBottom: 20,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 10,
  },
  statText: {
    color: theme.colors.surface,
    fontSize: 14,
    marginLeft: 6,
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 0, // Remove bottom margin
  },
  addToCartButtonLarge: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  addToCartTextLarge: {
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 8,
  },
  detailsButton: {
    padding: 16,
    backgroundColor: theme.colors.surface,
    borderRadius: 25,
  },
  swipeIndicators: {
    position: "absolute",
    right: 20,
    top: "50%",
    alignItems: "center",
    transform: [{ translateY: -50 }],
  },
  swipeButton: {
    padding: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 20,
    marginVertical: 5,
  },
  endMessage: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginVertical: 5,
  },
  endMessageText: {
    color: theme.colors.surface,
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 4,
  },
  pageIndicator: {
    position: "absolute",
    left: 20,
    top: "50%",
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    transform: [{ translateY: -50 }],
  },
  pageText: {
    color: theme.colors.surface,
    fontSize: 14,
    fontWeight: "500",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.primary,
  },
  loadingText: {
    color: theme.colors.surface,
    fontSize: 18,
    marginTop: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.background,
  },
  emptyText: {
    fontSize: 18,
    color: theme.colors.textSecondary,
    marginTop: 16,
  },
  refreshButton: {
    marginTop: 20,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  refreshText: {
    color: theme.colors.surface,
    fontSize: 16,
    fontWeight: "500",
  },
  fixedCartButton: {
    position: "absolute",
    top: 60,
    right: 20,
    padding: 12,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 25,
    zIndex: 1000,
  },
});

export default TikTokStorefrontScreen;
