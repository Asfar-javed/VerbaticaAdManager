// Payment API Configuration
const PAYMENT_API_CONFIG = {
  BASE_URL: import.meta.env.DEV
    ? "http://172.20.6.200:4000/api/ads" // Development - using same base as profile API
    : "https://your-production-api.com",
  ENDPOINTS: {
    CREATE_PAYMENT_INTENT: "/create-payment-intent",
    POST_AD_AFTER_CONFIRMATION: "/postAdAfterConfirmation",
  },
};

// Helper function to make API calls
const apiCall = async (endpoint, options = {}) => {
  const url = `${PAYMENT_API_CONFIG.BASE_URL}${endpoint}`;

  console.log("API Call:", {
    url,
    method: options.method || "GET",
    endpoint,
    baseUrl: PAYMENT_API_CONFIG.BASE_URL,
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

    console.log("API Response:", {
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
      console.error("API Error Details:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
        url,
      });
      throw new Error(formatErrorMessage(errorData));
    }

    const data = await response.json();
    console.log("API Success:", data);
    return data;
  } catch (error) {
    console.error("API Call Failed:", error);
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

// Test backend connectivity
export const testBackendConnection = async () => {
  try {
    const baseUrl = PAYMENT_API_CONFIG.BASE_URL;
    console.log("Testing backend connection to:", baseUrl);

    // Try a simple GET request to the base URL
    const response = await fetch(baseUrl, {
      method: "GET",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Backend test response:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      url: baseUrl,
    });

    return {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
    };
  } catch (error) {
    console.error("Backend connection test failed:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Test different backend endpoints
export const testBackendEndpoints = async () => {
  const endpoints = [
    "http://172.20.6.200:4000",
    "http://172.20.6.200:4000/api",
    "http://172.20.6.200:4000/api/businessOwner",
    "http://172.20.6.200:4000/api/create-payment-intent",
    "http://172.20.6.200:4000/api/postAdAfterConfirmation",
  ];

  console.log("Testing multiple backend endpoints...");

  for (const endpoint of endpoints) {
    try {
      console.log(`Testing: ${endpoint}`);
      const response = await fetch(endpoint, {
        method: "GET",
        mode: "cors",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log(`Response from ${endpoint}:`, {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
      });

      if (response.ok) {
        console.log(`✅ Working endpoint found: ${endpoint}`);
        return { success: true, workingEndpoint: endpoint };
      }
    } catch (error) {
      console.log(`❌ Failed to connect to ${endpoint}:`, error.message);
    }
  }

  console.log("❌ No working endpoints found");
  return { success: false, error: "No working endpoints found" };
};

// Test if backend server is running at all
export const testServerReachability = async () => {
  const serverUrl = "http://172.20.6.200:4000";

  console.log("🔍 Testing server reachability...");
  console.log("Server URL:", serverUrl);

  try {
    // Try to connect to the server with a timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

    const response = await fetch(serverUrl, {
      method: "GET",
      mode: "cors",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
      },
    });

    clearTimeout(timeoutId);

    console.log("Server reachability test:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      url: serverUrl,
    });

    if (response.status === 404) {
      console.log("✅ Server is running but route not found (404)");
      return {
        success: true,
        message: "Server is running but the route doesn't exist",
        status: 404,
      };
    } else if (response.ok) {
      console.log("✅ Server is running and responding");
      return {
        success: true,
        message: "Server is running and responding",
        status: response.status,
      };
    } else {
      console.log("⚠️ Server responded with error:", response.status);
      return {
        success: false,
        message: `Server responded with ${response.status}`,
        status: response.status,
      };
    }
  } catch (error) {
    if (error.name === "AbortError") {
      console.log("❌ Server connection timeout (5 seconds)");
      return {
        success: false,
        message: "Server connection timeout - backend may not be running",
        error: "timeout",
      };
    } else if (error.message.includes("fetch")) {
      console.log("❌ Network error - server not reachable");
      return {
        success: false,
        message: "Network error - server not reachable",
        error: "network",
      };
    } else {
      console.log("❌ Connection failed:", error.message);
      return {
        success: false,
        message: `Connection failed: ${error.message}`,
        error: error.message,
      };
    }
  }
};

// Test CORS and network connectivity
export const testNetworkConnectivity = async () => {
  console.log("🌐 Testing network connectivity...");

  // Test 1: Check if we can reach any external server
  try {
    const response = await fetch("https://httpbin.org/get", {
      method: "GET",
      mode: "cors",
    });
    console.log("✅ External connectivity works:", response.status);
  } catch (error) {
    console.log("❌ External connectivity failed:", error.message);
  }

  // Test 2: Check if the IP is reachable
  try {
    const response = await fetch("http://172.20.6.200:4000", {
      method: "GET",
      mode: "no-cors", // This bypasses CORS
    });
    console.log("✅ IP reachable (no-cors):", response.type);
  } catch (error) {
    console.log("❌ IP not reachable:", error.message);
  }

  // Test 3: Check CORS specifically
  try {
    const response = await fetch("http://172.20.6.200:4000", {
      method: "GET",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
      },
    });
    console.log("✅ CORS test result:", response.status);
  } catch (error) {
    console.log("❌ CORS test failed:", error.message);
    console.log("This suggests CORS is not configured on the backend");
  }
};

// Create payment intent
export const createPaymentIntent = async (amount) => {
  try {
    const response = await apiCall(
      PAYMENT_API_CONFIG.ENDPOINTS.CREATE_PAYMENT_INTENT,
      {
        method: "POST",
        body: JSON.stringify({ amount }),
      }
    );
    return { success: true, data: response };
  } catch (error) {
    console.warn("Backend not available, using test mode:", error.message);

    // Test mode fallback - simulate successful payment intent creation
    if (import.meta.env.DEV) {
      return {
        success: true,
        data: {
          clientSecret: "pi_test_fallback_client_secret_for_testing",
        },
      };
    }

    return { success: false, error: error.message };
  }
};

// Post ad after payment confirmation
export const postAdAfterConfirmation = async (adData) => {
  try {
    const response = await apiCall(
      PAYMENT_API_CONFIG.ENDPOINTS.POST_AD_AFTER_CONFIRMATION,
      {
        method: "POST",
        body: JSON.stringify(adData),
      }
    );
    return { success: true, data: response };
  } catch (error) {
    console.warn("Backend not available, using test mode:", error.message);

    // Test mode fallback - simulate successful ad posting
    if (import.meta.env.DEV) {
      const testAd = {
        id: `test_ad_${Date.now()}`,
        title: adData.title,
        description: adData.description,
        countries: adData.countries || ["US"],
        genders: adData.genders || ["all"],
        plan: adData.plan,
        imageLink: adData.image || null,
        videoLink: adData.video || null,
        redirectLink: adData.redirectLink,
        brandName: adData.brandName,
        brandProfileLink: adData.brandAvatarLink,
        totalImpressions: 0,
        totalClicks: 0,
        uploadTime: new Date().toISOString(),
        ownerId: adData.ownerId,
      };

      console.log("Test ad created (not persisted):", testAd);

      return {
        success: true,
        data: {
          ad: testAd,
        },
      };
    }

    return { success: false, error: error.message };
  }
};
