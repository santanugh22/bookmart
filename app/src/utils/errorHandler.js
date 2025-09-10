import { Alert } from "react-native";

export const handleApiError = (
  error,
  defaultMessage = "Something went wrong. Please try again."
) => {
  console.error("API Error:", error);

  let errorMessage = defaultMessage;

  if (error?.data?.error) {
    errorMessage = error.data.error;
  } else if (error?.data?.message) {
    errorMessage = error.data.message;
  } else if (error?.message) {
    errorMessage = error.message;
  } else if (typeof error === "string") {
    errorMessage = error;
  } else if (error?.status) {
    switch (error.status) {
      case 400:
        errorMessage = "Invalid request. Please check your input.";
        break;
      case 401:
        errorMessage = "Authentication failed. Please login again.";
        break;
      case 403:
        errorMessage = "You don't have permission to perform this action.";
        break;
      case 404:
        errorMessage = "Resource not found.";
        break;
      case 500:
        errorMessage = "Server error. Please try again later.";
        break;
      default:
        errorMessage = `Error ${error.status}: ${defaultMessage}`;
    }
  }

  return errorMessage;
};

export const showErrorAlert = (
  error,
  title = "Error",
  defaultMessage = "Something went wrong. Please try again."
) => {
  const errorMessage = handleApiError(error, defaultMessage);
  Alert.alert(title, errorMessage);
};

export const showSuccessAlert = (
  message,
  title = "Success",
  onPress = null
) => {
  Alert.alert(
    title,
    message,
    onPress ? [{ text: "OK", onPress }] : [{ text: "OK" }]
  );
};
