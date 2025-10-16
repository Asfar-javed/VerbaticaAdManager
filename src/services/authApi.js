// API service for authentication endpoints
import { API_CONFIG } from "../config/api";

const API_BASE_URL = API_CONFIG.BASE_URL;

// Helper function to convert file to base64
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

// Helper function to format error messages
const formatErrorMessage = (errorData, statusCode) => {
  // Check for common error message fields - prioritize 'error' field
  if (errorData.error) return errorData.error;
  if (errorData.message) return errorData.message;
  if (errorData.details) return errorData.details;
  if (errorData.msg) return errorData.msg;
  if (errorData.description) return errorData.description;

  // Check for validation errors
  if (errorData.errors && Array.isArray(errorData.errors)) {
    return errorData.errors.join(", ");
  }

  // Check for field-specific errors
  if (errorData.validationErrors) {
    const errors = Object.values(errorData.validationErrors);
    return errors.join(", ");
  }

  // Default to status-based message
  return `Request failed with status ${statusCode}`;
};

// API call wrapper with error handling
const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      mode: "cors", // Explicitly set CORS mode
      ...options,
    });

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = formatErrorMessage(errorData, response.status);
      } catch (e) {
        // If response is not JSON, use status text
        const responseText = await response.text();
        if (responseText) {
          errorMessage = responseText;
        } else {
          errorMessage = response.statusText || errorMessage;
        }
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("API call failed:", error);
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });

    // Provide more specific error messages
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      throw new Error(
        "Unable to connect to server. Please check if the backend is running on 172.20.6.200:4000 and CORS is configured."
      );
    }

    if (error.message.includes("Failed to fetch")) {
      throw new Error(
        "Network error. Please check:\n1. Backend is running on 172.20.6.200:4000\n2. CORS is configured\n3. Network connectivity"
      );
    }

    if (error.message.includes("CORS")) {
      throw new Error(
        "CORS error. Backend needs to allow your frontend origin (http://localhost:5174)"
      );
    }

    throw error;
  }
};

// 1. Register a Business Owner
export const registerBusinessOwner = async (userData) => {
  return apiCall("/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

// 2. Verify OTP
export const verifyOTP = async (email, ownerId, otp) => {
  return apiCall("/verifyOTP", {
    method: "POST",
    body: JSON.stringify({ email, ownerId, otp }),
  });
};

// 3. Resend OTP
export const resendOTP = async (email) => {
  return apiCall("/resendOTP", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
};

// 4. Login
export const loginBusinessOwner = async (email, password) => {
  return apiCall("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
};

// 5. Request Password Reset
export const requestPasswordReset = async (email) => {
  return apiCall("/resetPassword", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
};

// 6. Verify OTP for Password Reset
export const verifyResetOTP = async (email, token, otp) => {
  return apiCall("/resetPassword/verifyOTP", {
    method: "POST",
    body: JSON.stringify({ email, token, otp }),
  });
};

// 7. Set New Password
export const setNewPassword = async (email, userId, password) => {
  return apiCall("/resetPassword/verifyOTP/newPassword", {
    method: "PUT",
    body: JSON.stringify({ email, userId, password }),
  });
};

// 8. Update Profile
export const updateProfile = async (profileData) => {
  return apiCall("/updateProfile", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });
};
