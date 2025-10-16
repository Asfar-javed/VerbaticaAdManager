// Ads API Configuration
const ADS_API_CONFIG = {
  BASE_URL: import.meta.env.DEV
    ? "http://172.20.6.200:4000/api/ads"
    : "https://your-production-api.com/api",
  ENDPOINTS: {
    GET_ADS: "/getAds",
    DELETE_AD: "/deleteAd",
  },
};

// Helper function to make API calls
const apiCall = async (endpoint, options = {}) => {
  const url = `${ADS_API_CONFIG.BASE_URL}${endpoint}`;

  console.log("Ads API Call:", {
    url,
    method: options.method || "GET",
    endpoint,
    baseUrl: ADS_API_CONFIG.BASE_URL,
  });

  const defaultOptions = {
    headers: {
      "Content-Type": "application/json",
    },
    mode: "cors",
  };

  const config = { ...defaultOptions, ...options };

  try {
    const response = await fetch(url, config);

    console.log("Ads API Response:", {
      url,
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (parseError) {
        console.error("Failed to parse error response:", parseError);
        errorData = {
          error: `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
          statusText: response.statusText,
        };
      }
      console.error("Ads API Error Details:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
        url,
      });
      throw new Error(formatErrorMessage(errorData));
    }

    const data = await response.json();
    console.log("Ads API Success:", data);
    return data;
  } catch (error) {
    console.error("Ads API Call Failed:", error);
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      throw new Error(
        "Network error: Unable to connect to the server. Please check your internet connection."
      );
    }
    throw error;
  }
};

// Helper function to format error messages
const formatErrorMessage = (errorData) => {
  console.log("Error Data Structure:", errorData);

  // Handle different error response formats
  if (typeof errorData === "string") return errorData;

  if (errorData.error) return errorData.error;
  if (errorData.message) return errorData.message;
  if (errorData.details) return errorData.details;
  if (errorData.msg) return errorData.msg;
  if (errorData.description) return errorData.description;

  // Handle array of errors
  if (Array.isArray(errorData.errors)) return errorData.errors.join(", ");

  // Handle validation errors object
  if (
    errorData.validationErrors &&
    typeof errorData.validationErrors === "object"
  ) {
    return Object.values(errorData.validationErrors).flat().join(", ");
  }

  // Handle nested error objects
  if (errorData.data && errorData.data.error) return errorData.data.error;
  if (errorData.data && errorData.data.message) return errorData.data.message;

  // If it's an object, try to stringify it for debugging
  if (typeof errorData === "object") {
    return `Server Error: ${JSON.stringify(errorData)}`;
  }

  return "An unexpected error occurred";
};

// Get ads from database
export const getAds = async (brandOwnerId) => {
  try {
    const response = await apiCall(
      `${ADS_API_CONFIG.ENDPOINTS.GET_ADS}?brandOwnerId=${brandOwnerId}`,
      {
        method: "GET",
      }
    );

    return { success: true, data: response };
  } catch (error) {
    console.warn("Backend not available, using test mode:", error.message);

    // Test mode fallback - return empty array
    if (import.meta.env.DEV) {
      return {
        success: true,
        data: {
          ads: [],
        },
      };
    }

    return { success: false, error: error.message };
  }
};

// Delete ad from database
export const deleteAd = async (adId) => {
  try {
    const response = await apiCall(ADS_API_CONFIG.ENDPOINTS.DELETE_AD, {
      method: "DELETE",
      body: JSON.stringify({ adId }),
    });
    return { success: true, data: response };
  } catch (error) {
    console.warn("Backend not available, using test mode:", error.message);

    // Test mode fallback - simulate successful deletion
    if (import.meta.env.DEV) {
      return {
        success: true,
        data: {
          isDeleted: true,
        },
      };
    }

    return { success: false, error: error.message };
  }
};
