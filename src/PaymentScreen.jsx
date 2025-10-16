import React, { useState, useMemo } from "react";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import SummaryPreview from "./components/SummaryPreview.jsx";
import {
  createPaymentIntent,
  postAdAfterConfirmation,
} from "./services/paymentApi.js";
import { getBusinessOwner } from "./utils/authStorage.js";

const STRIPE_PUBLISHABLE_KEY =
  "pk_test_51SDq3dJiSKeOv9ivu0kggUlfQe4lL0uXDzisjbEAJvVZYPTQzmmMsNsJcWedGICVkoom4erU9QWjoddhDv9vrAQV00x9jutBtB";
const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

const CardSection = ({ onCardChange }) => {
  const options = useMemo(
    () => ({
      style: {
        base: {
          color: "#fff",
          fontFamily:
            "system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica Neue, Arial",
          fontSize: "16px",
          "::placeholder": { color: "#9CA3AF" },
        },
        invalid: { color: "#ef4444" },
      },
      hidePostalCode: true,
      disabled: false,
    }),
    []
  );

  return (
    <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-[#0f1419]/80 backdrop-blur-sm border border-[#2a2a2a] rounded-lg shadow-inner">
      <CardElement options={options} onChange={onCardChange} />
    </div>
  );
};

const PaymentInner = ({ campaignData, onBack, onComplete }) => {
  const [paymentData, setPaymentData] = useState({
    budget: campaignData.budget || "",
    duration: campaignData.duration || "",
    paymentMethod: "card",
    cardholderName: "",
    billingAddress: "",
    city: "",
    zipCode: "",
    country: "US",
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [cardComplete, setCardComplete] = useState(false);
  const [cardError, setCardError] = useState("");
  const [error, setError] = useState("");
  const stripe = useStripe();
  const elements = useElements();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setError("");
    setCardError("");

    try {
      // Calculate amount based on plan
      const amount = calculateAmount(campaignData.plan);
      console.log("here");

      if (paymentData.paymentMethod !== "card") {
        // For non-card methods, simulate success and post ad
        await postAdToBackend();
        return;
      }

      if (!stripe || !elements) {
        setError("Stripe is not ready. Please try again.");
        setIsProcessing(false);
        return;
      }
      console.log("Stripe and Elements are ready");
      // Step 1: Create payment intent
      const paymentIntentResponse = await createPaymentIntent(amount);
      if (!paymentIntentResponse.success) {
        setError(
          paymentIntentResponse.error || "Failed to create payment intent"
        );
        setIsProcessing(false);
        return;
      }

      const { clientSecret } = paymentIntentResponse.data;

      // Step 2: Confirm payment with Stripe
      const card = elements.getElement(CardElement);
      if (!card) {
        setError("Payment form not ready.");
        setIsProcessing(false);
        return;
      }

      // Check if we're in test mode (fallback client secret)
      if (clientSecret === "pi_test_fallback_client_secret_for_testing") {
        console.log("Test mode: Simulating successful payment");
        // Simulate successful payment in test mode
        await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate processing time
        await postAdToBackend();
        return;
      }

      const { error: stripeError, paymentIntent } =
        await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: card,
            billing_details: {
              name: paymentData.cardholderName || "Unknown",
              address: {
                line1: paymentData.billingAddress || undefined,
                postal_code: paymentData.zipCode || undefined,
                city: paymentData.city || undefined,
                country: paymentData.country || undefined,
              },
            },
          },
        });

      if (stripeError) {
        setError(stripeError.message || "Payment failed");
        setIsProcessing(false);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        // Step 3: Post ad to backend after successful payment
        await postAdToBackend();
      } else {
        setError("Payment was not successful");
        setIsProcessing(false);
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred");
      setIsProcessing(false);
    }
  };

  const calculateAmount = (plan) => {
    const planPrices = {
      basic: 1000, // $10.00 in cents
      premium: 2500, // $25.00 in cents
      enterprise: 5000, // $50.00 in cents
    };
    return planPrices[plan] || 1000;
  };

  const postAdToBackend = async () => {
    try {
      const businessOwner = getBusinessOwner();
      if (!businessOwner) {
        setError("Business owner not found. Please log in again.");
        setIsProcessing(false);
        return;
      }

      // Convert plan to days (integer)
      const getPlanDays = (plan) => {
        if (typeof plan === "number") return plan;
        if (typeof plan === "string") {
          const planLower = plan.toLowerCase();
          if (planLower.includes("1 week") || planLower.includes("1week"))
            return 7;
          if (planLower.includes("2 week") || planLower.includes("2week"))
            return 14;
          if (planLower.includes("4 week") || planLower.includes("4week"))
            return 28;
        }
        return 7; // Default to 7 days
      };

      // Prepare ad data
      const adData = {
        title: campaignData.title,
        description: campaignData.description,
        countries: campaignData.countriesSelected || [],
        genders: campaignData.audienceSelected || [],
        plan: getPlanDays(campaignData.plan),
        redirectLink: campaignData.webURL,
        ownerId: businessOwner.id,
        brandName: businessOwner.brand_name,
        brandAvatarLink: businessOwner.brand_avatar_location,
      };

      // Add media (image or video) - use cropped image for images, original file for videos
      if (campaignData.mediaPreview && campaignData.mediaType) {
        if (campaignData.mediaType === "image") {
          // For images, use the cropped image from mediaPreview (already base64 data URL)
          adData.image = campaignData.mediaPreview;
        } else if (campaignData.mediaType === "video" && campaignData.media && campaignData.media.file) {
          // For videos, convert the original file to base64
          const fileToBase64 = (file) => {
            return new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.readAsDataURL(file);
              reader.onload = () => resolve(reader.result);
              reader.onerror = (error) => reject(error);
            });
          };

          try {
            const base64Data = await fileToBase64(campaignData.media.file);
            adData.video = base64Data;
          } catch (error) {
            console.error("Error converting video to base64:", error);
          }
        }
      }

      // Call postAdAfterConfirmation API
      const response = await postAdAfterConfirmation(adData);
      if (!response.success) {
        setError(response.error || "Failed to post ad");
        setIsProcessing(false);
        return;
      }

      // Success - complete the flow with the ad data from backend
      const backendAdData = response.data.ad;
      onComplete({
        ...campaignData,
        paymentData,
        paymentResult: {
          method: paymentData.paymentMethod,
          ok: true,
          adId: backendAdData.id,
        },
        // Add the ad data from backend response
        ad: {
          ad_id: backendAdData.id,
          title: backendAdData.title,
          description: backendAdData.description,
          countries: backendAdData.countries,
          genders: backendAdData.genders,
          upload_date: backendAdData.uploadTime,
          plan: backendAdData.plan,
          image_url: backendAdData.imageLink,
          video_url: backendAdData.videoLink,
          redirect_link: backendAdData.redirectLink,
          total_impressions: backendAdData.totalImpressions,
          total_clicks: backendAdData.totalClicks,
          brand_name: backendAdData.brandName,
          brand_avatar_location: backendAdData.brandProfileLink,
        },
      });
    } catch (err) {
      setError(err.message || "Failed to post ad");
      setIsProcessing(false);
    }
  };

  const formatCardNumber = (value) => {
    return value
      .replace(/\s/g, "")
      .replace(/(.{4})/g, "$1 ")
      .trim();
  };

  const formatExpiryDate = (value) => {
    return value
      .replace(/\D/g, "")
      .replace(/(.{2})/, "$1/")
      .substring(0, 5);
  };

  return (
    <div className="min-h-screen bg-[#0f1419] text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-6 h-16 bg-[#0f1419]/95 backdrop-blur-md border-b border-[#2a2a2a] shadow-lg">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="text-white hover:text-[#3095d9] transition p-2 rounded-lg hover:bg-[#1a1a1a]/80 backdrop-blur-sm"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <h1 className="text-xl font-bold">Payment & Launch</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] rounded-full shadow-sm"></div>
          <span className="text-sm text-gray-400">Step 2 of 2</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)]">
        {/* Payment Form */}
        <div className="flex-1 p-4 sm:p-8 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            {/* Error Display */}
            {error && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-900/20 border border-red-500/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-red-400 text-xs sm:text-sm">{error}</p>
                </div>
              </div>
            )}

            {/* Payment Form */}
            <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
              <p className="text-xs sm:text-sm text-gray-400 mb-4 sm:mb-6">
                Fields marked with * are required
              </p>

              {/* Payment Method */}
              <div className="bg-[#141821]/90 backdrop-blur-md shadow-[0_0_25px_rgba(48,149,217,0.5),0_0_40px_rgba(48,149,217,0.3)] rounded-xl p-4 sm:p-8 mb-6 sm:mb-8 border border-[#2a2a2a]">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 text-transparent bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] bg-clip-text"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                    />
                  </svg>
                  Payment Method
                </h2>

                <div className="mb-4 sm:mb-6">
                  <div className="flex gap-3 sm:gap-4">
                    <label className="flex items-center gap-2 sm:gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="card"
                        checked={paymentData.paymentMethod === "card"}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-[#3095d9] bg-[#0f1419] border-[#2a2a2a] focus:ring-[#3095d9] focus:ring-2"
                      />
                      <span className="flex items-center gap-1.5 sm:gap-2">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                          />
                        </svg>
                        <span className="text-sm sm:text-base">Credit Card</span>
                      </span>
                    </label>
                    <label className="flex items-center gap-2 sm:gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="paypal"
                        checked={paymentData.paymentMethod === "paypal"}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-[#3095d9] bg-[#0f1419] border-[#2a2a2a] focus:ring-[#3095d9] focus:ring-2"
                      />
                      <span className="flex items-center gap-1.5 sm:gap-2">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.543-.676c-.78-.78-2.04-.78-2.82 0-.78.78-.78 2.04 0 2.82.78.78 2.04.78 2.82 0 .78-.78.78-2.04 0-2.82z" />
                        </svg>
                        <span className="text-sm sm:text-base">PayPal</span>
                      </span>
                    </label>
                  </div>
                </div>

                {paymentData.paymentMethod === "card" && (
                  <div className="space-y-4 sm:space-y-6">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">
                        Cardholder Name *
                      </label>
                      <input
                        type="text"
                        name="cardholderName"
                        value={paymentData.cardholderName}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        required
                        className="w-full px-3 sm:px-4 py-3 sm:py-4 bg-[#0f1419]/80 backdrop-blur-sm border border-[#2a2a2a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#3095d9] focus:ring-2 focus:ring-[#3095d9] transition-all text-sm sm:text-base shadow-inner"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">
                        Card Details *
                      </label>
                      <CardSection
                        onCardChange={(e) => {
                          setCardComplete(e.complete);
                          setCardError(e.error?.message || "");
                        }}
                      />
                      {cardError && (
                        <p className="mt-2 text-xs sm:text-sm text-red-400">{cardError}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Billing Address */}
              <div className="bg-[#141821]/90 backdrop-blur-md shadow-[0_0_25px_rgba(48,149,217,0.5),0_0_40px_rgba(48,149,217,0.3)] rounded-xl p-4 sm:p-8 mb-6 sm:mb-8 border border-[#2a2a2a]">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 text-transparent bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] bg-clip-text"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  Billing Address
                </h2>
                <div className="space-y-4 sm:space-y-6">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">
                      Address *
                    </label>
                    <input
                      type="text"
                      name="billingAddress"
                      value={paymentData.billingAddress}
                      onChange={handleInputChange}
                      placeholder="123 Main Street"
                      required
                      className="w-full px-3 sm:px-4 py-3 sm:py-4 bg-[#0f1419]/80 backdrop-blur-sm border border-[#2a2a2a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#3095d9] focus:ring-2 focus:ring-[#3095d9] transition-all text-sm sm:text-base shadow-inner"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">
                        City *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={paymentData.city}
                        onChange={handleInputChange}
                        placeholder="New York"
                        required
                        className="w-full px-3 sm:px-4 py-3 sm:py-4 bg-[#0f1419]/80 backdrop-blur-sm border border-[#2a2a2a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#3095d9] focus:ring-2 focus:ring-[#3095d9] transition-all text-sm sm:text-base shadow-inner"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">
                        ZIP Code *
                      </label>
                      <input
                        type="text"
                        name="zipCode"
                        value={paymentData.zipCode}
                        onChange={handleInputChange}
                        placeholder="10001"
                        required
                        className="w-full px-3 sm:px-4 py-3 sm:py-4 bg-[#0f1419]/80 backdrop-blur-sm border border-[#2a2a2a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#3095d9] focus:ring-2 focus:ring-[#3095d9] transition-all text-sm sm:text-base shadow-inner"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">
                        Country *
                      </label>
                      <select
                        name="country"
                        value={paymentData.country}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-4 bg-[#0f1419]/80 backdrop-blur-sm border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#3095d9] focus:ring-2 focus:ring-[#3095d9] transition-all shadow-inner"
                      >
                        <option value="US">United States</option>
                        <option value="CA">Canada</option>
                        <option value="GB">United Kingdom</option>
                        <option value="AU">Australia</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-6 sm:px-8 py-2.5 sm:py-3 bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] text-white rounded-lg hover:opacity-90 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base shadow-lg hover:shadow-xl hover:shadow-[#3095d9]/25"
                >
                  {isProcessing ? (
                    <>
                      <svg
                        className="animate-spin w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      Launch Campaign
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-96 bg-[#0f1419]/95 backdrop-blur-md border-t lg:border-t-0 lg:border-l border-[#2a2a2a] p-4 overflow-y-auto shadow-lg">
          <SummaryPreview paymentData={paymentData} campaignData={campaignData} />
        </div>
      </div>
    </div>
  );
};

const PaymentScreen = (props) => {
  return (
    <Elements stripe={stripePromise}>
      <PaymentInner {...props} />
    </Elements>
  );
};

export default PaymentScreen;
