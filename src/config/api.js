// API Configuration
export const API_CONFIG = {
  // Check if we're in development mode
  BASE_URL: import.meta.env.DEV
    ? "http://172.20.6.200:4000/api/businessOwner" // Development
    : "https://your-actual-backend-url.com/api/businessOwner", // Production

  // Manual override (uncomment and set your URL):
  // BASE_URL: 'https://your-actual-backend-url.com/api/businessOwner',

  // API endpoints
  ENDPOINTS: {
    REGISTER: "/register",
    VERIFY_OTP: "/verifyOTP",
    RESEND_OTP: "/resendOTP",
    LOGIN: "/login",
    RESET_PASSWORD: "/resetPassword",
    VERIFY_RESET_OTP: "/resetPassword/verifyOTP",
    SET_NEW_PASSWORD: "/resetPassword/verifyOTP/newPassword",
    UPDATE_PROFILE: "/updateProfile",
  },
};

export default API_CONFIG;
