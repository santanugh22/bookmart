import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import theme from "../utils/theme";
import {
  useGetSellerBooksQuery,
  useDeleteBookMutation,
} from "../features/seller/sellerApi";
const SellerBooksScreen = ({ navigation }) => {
  const { userId } = useSelector((state) => state.auth);
  const {
    data: booksData,
    isLoading,
    refetch,
  } = useGetSellerBooksQuery(userId);
  const [deleteBookMutation] = useDeleteBookMutation();

  const books = booksData?.books || [];

  const onRefresh = () => {
    refetch();
  };

  const handleDeleteBook = (bookId, bookTitle) => {
    Alert.alert(
      "Delete Book",
      `Are you sure you want to delete "${bookTitle}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteBook(bookId),
        },
      ]
    );
  };

  const deleteBook = async (bookId) => {
    try {
      await deleteBookMutation({ id: bookId, seller_id: userId }).unwrap();
      Alert.alert("Success", "Book deleted successfully");
    } catch (error) {
      console.error("Error deleting book:", error);
      Alert.alert("Error", "Failed to delete book");
    }
  };

  const renderBookItem = ({ item }) => (
    <View style={styles.bookCard}>
      <View style={styles.bookInfo}>
        <View style={styles.imageContainer}>
          {item.image_url ? (
            <Image
              source={{ uri: `http://localhost:3000${item.image_url}` }}
              style={styles.bookImage}
            />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons
                name="book-outline"
                size={40}
                color={theme.colors.textSecondary}
              />
            </View>
          )}
        </View>

        <View style={styles.bookDetails}>
          <Text style={styles.bookTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.bookAuthor}>by {item.author}</Text>
          <Text style={styles.bookPrice}>₹{item.price}</Text>
          <Text style={styles.bookCondition}>{item.condition}</Text>

          <View style={styles.statsContainer}>
            <Text style={styles.statText}>Stock: {item.stock}</Text>
            <Text style={styles.statText}>Sold: {item.sold}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() =>
            navigation.navigate("AddBook", { book: item, mode: "edit" })
          }
        >
          <Ionicons
            name="create-outline"
            size={20}
            color={theme.colors.primary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteBook(item.id, item.title)}
        >
          <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Loading books...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Books</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("AddBook")}
        >
          <Ionicons name="add" size={24} color={theme.colors.surface} />
        </TouchableOpacity>
      </View>

      {books.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="book-outline"
            size={80}
            color={theme.colors.textSecondary}
          />
          <Text style={styles.emptyText}>No books added yet</Text>
          <TouchableOpacity
            style={styles.addFirstBookButton}
            onPress={() => navigation.navigate("AddBook")}
          >
            <Text style={styles.addFirstBookText}>Add Your First Book</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={books}
          renderItem={renderBookItem}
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  addButton: {
    backgroundColor: theme.colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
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
    marginBottom: 24,
  },
  addFirstBookButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addFirstBookText: {
    color: theme.colors.surface,
    fontSize: 16,
    fontWeight: "500",
  },
  listContainer: {
    padding: 16,
  },
  bookCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  bookInfo: {
    flexDirection: "row",
  },
  imageContainer: {
    marginRight: 16,
  },
  bookImage: {
    width: 80,
    height: 120,
    borderRadius: 8,
  },
  placeholderImage: {
    width: 80,
    height: 120,
    borderRadius: 8,
    backgroundColor: theme.colors.background,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  bookDetails: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  bookPrice: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.primary,
    marginBottom: 4,
  },
  bookCondition: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
    marginLeft: 8,
  },
  editButton: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  deleteButton: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.error,
  },
});

export default SellerBooksScreen;
