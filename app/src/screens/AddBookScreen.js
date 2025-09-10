import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import {
  useAddBookMutation,
  useUpdateBookMutation,
} from "../features/seller/sellerApi";
import theme from "../utils/theme";
import typography from "../utils/typography";

const AddBookScreen = ({ navigation, route }) => {
  const { userId } = useSelector((state) => state.auth);
  const { book, mode } = route.params || {};
  const isEditMode = mode === "edit";

  const [title, setTitle] = useState(book?.title || "");
  const [description, setDescription] = useState(book?.description || "");
  const [price, setPrice] = useState(book?.price?.toString() || "");
  const [stock, setStock] = useState(book?.stock?.toString() || "");
  const [image, setImage] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(
    book?.image_url || null
  );
  const [addBook, { isLoading: isAdding }] = useAddBookMutation();
  const [updateBook, { isLoading: isUpdating }] = useUpdateBookMutation();

  const isLoading = isAdding || isUpdating;

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const showImagePicker = () => {
    Alert.alert("Select Image", "Choose how you want to add an image", [
      { text: "Camera", onPress: takePhoto },
      { text: "Gallery", onPress: pickImage },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !price.trim()) {
      Alert.alert("Error", "Title and price are required");
      return;
    }

    const priceValue = parseFloat(price);
    if (isNaN(priceValue) || priceValue <= 0) {
      Alert.alert("Error", "Please enter a valid price");
      return;
    }

    const stockValue = stock.trim() ? parseInt(stock) : 0;
    if (isNaN(stockValue) || stockValue < 0) {
      Alert.alert("Error", "Please enter a valid stock quantity");
      return;
    }

    try {
      const bookData = {
        seller_id: userId,
        title: title.trim(),
        description: description.trim(),
        price: priceValue,
        stock: stockValue,
      };

      // Add image if a new one is selected
      if (image) {
        const imageFile = {
          uri: image.uri,
          type: image.type || "image/jpeg",
          name: image.fileName || `book_${Date.now()}.jpg`,
        };
        bookData.image = imageFile;
      }

      if (isEditMode) {
        await updateBook({ id: book.id, ...bookData }).unwrap();
        Alert.alert("Success", "Book updated successfully!", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } else {
        await addBook(bookData).unwrap();
        Alert.alert("Success", "Book added successfully!", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error("Submit error:", error);
      Alert.alert(
        "Error",
        `Failed to ${isEditMode ? "update" : "add"} book. Please try again.`
      );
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
        <Text style={styles.headerTitle}>
          {isEditMode ? "Edit Book" : "Add New Book"}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Image Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Book Image</Text>
          <TouchableOpacity
            style={styles.imagePickerContainer}
            onPress={showImagePicker}
          >
            {image ? (
              <Image source={{ uri: image.uri }} style={styles.selectedImage} />
            ) : existingImageUrl ? (
              <Image
                source={{ uri: `http://localhost:3000${existingImageUrl}` }}
                style={styles.selectedImage}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons
                  name="camera"
                  size={32}
                  color={theme.colors.textSecondary}
                />
                <Text style={styles.imagePlaceholderText}>Add Photo</Text>
              </View>
            )}
          </TouchableOpacity>
          {(image || existingImageUrl) && (
            <TouchableOpacity
              style={styles.removeImageButton}
              onPress={() => {
                setImage(null);
                setExistingImageUrl(null);
              }}
            >
              <Text style={styles.removeImageText}>Remove Image</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Book Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Book Details</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter book title"
              value={title}
              onChangeText={setTitle}
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter book description"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Price (₹) *</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>

            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Stock Quantity</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                value={stock}
                onChangeText={setStock}
                keyboardType="numeric"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            isLoading && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={theme.colors.surface} size="small" />
          ) : (
            <>
              <Ionicons
                name={isEditMode ? "checkmark" : "add"}
                size={20}
                color={theme.colors.surface}
              />
              <Text style={styles.submitButtonText}>
                {isEditMode ? "Update Book" : "Add Book"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
    textAlign: "center",
  },
  placeholder: {
    width: 40, // Same width as back button for centering
  },
  content: {
    flex: 1,
  },
  section: {
    padding: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.h3,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  imagePickerContainer: {
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  selectedImage: {
    width: 200,
    height: 250,
    borderRadius: theme.radius.md,
    resizeMode: "cover",
  },
  imagePlaceholder: {
    width: 200,
    height: 250,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.muted,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: "dashed",
  },
  imagePlaceholderText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
  },
  removeImageButton: {
    alignSelf: "center",
    paddingVertical: theme.spacing.sm,
  },
  removeImageText: {
    fontSize: typography.sizes.small,
    fontFamily: typography.fonts.body,
    color: theme.colors.error,
  },
  inputContainer: {
    marginBottom: theme.spacing.md,
  },
  inputLabel: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.body,
    color: theme.colors.textPrimary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  textArea: {
    minHeight: 100,
    paddingTop: theme.spacing.sm,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  halfWidth: {
    flex: 1,
  },
  footer: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  submitButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.sm,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: typography.sizes.body,
    fontFamily: typography.fonts.bodyBold,
    color: theme.colors.surface,
  },
});

export default AddBookScreen;
