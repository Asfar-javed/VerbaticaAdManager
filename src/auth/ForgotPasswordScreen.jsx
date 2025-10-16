import React, { useState } from "react";
import { ArrowLeft, Mail, Key, CheckCircle } from "lucide-react";
import LoginImage from "../assets/login-image.png";
import {
  requestPasswordReset,
  verifyResetOTP,
  setNewPassword,
} from "../services/authApi";

const ForgotPasswordScreen = ({ onBack, onSubmit }) => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [form, setForm] = useState({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [resetToken, setResetToken] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!form.email) {
      setError("Please enter your email address");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await requestPasswordReset(form.email);
      setResetToken(response.token);
      setOtpSent(true);
      setStep(2);
    } catch (error) {
      // Display the specific backend error message
      const errorMessage = error.message || "Failed to send OTP. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await verifyResetOTP(form.email, resetToken, form.otp);
      setOtpVerified(true);
      setStep(3);
    } catch (error) {
      // Display the specific backend error message
      const errorMessage = error.message || "Invalid OTP. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!form.newPassword || !form.confirmPassword) {
      setError("Please fill in all password fields");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (form.newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await setNewPassword(form.email, resetToken, form.newPassword);
      alert("Password reset successful! Please log in with your new password.");
      onSubmit?.({ email: form.email, newPassword: form.newPassword });
    } catch (error) {
      // Display the specific backend error message
      const errorMessage = error.message || "Failed to reset password. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setIsLoading(true);
    setError("");

    try {
      await requestPasswordReset(form.email);
      alert("OTP resent to your email address");
    } catch (error) {
      // Display the specific backend error message
      const errorMessage = error.message || "Failed to resend OTP. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-[#0f1419] text-white flex items-center justify-start relative"
      style={{
        backgroundImage: `url(${LoginImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Floating Card */}
      <div
        className="relative w-full max-w-lg px-8 py-10 
                     bg-[#141821]/90 backdrop-blur-md rounded-2xl
                     shadow-[0_0_25px_rgba(48,149,217,0.7),0_0_60px_rgba(48,149,217,0.6)]
                     flex flex-col justify-between
                     ml-8 lg:ml-20 my-12"
      >
        {/* Header */}
        <div>
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-lg transition"
            >
              <ArrowLeft size={20} />
            </button>
            <h1
              className="text-4xl font-bold 
                           bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] 
                           bg-clip-text text-transparent"
            >
              {step === 1 && "Reset Password"}
              {step === 2 && "Verify OTP"}
              {step === 3 && "New Password"}
            </h1>
          </div>

          <p className="text-sm text-gray-300 leading-relaxed">
            {step === 1 &&
              "Enter your email address and we'll send you a verification code to reset your password."}
            {step === 2 &&
              "We've sent a 6-digit verification code to your email address. Please enter it below."}
            {step === 3 &&
              "Create a new password for your account. Make sure it's secure and memorable."}
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={
            step === 1
              ? handleSendOTP
              : step === 2
              ? handleVerifyOTP
              : handleResetPassword
          }
          className="space-y-6 mt-8 flex-1"
        >
          {/* Step 1: Email Input */}
          {step === 1 && (
            <div>
              <label className="block text-sm mb-1">Email Address</label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-4 py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg
                             focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner
                             placeholder-gray-500"
                  placeholder="Enter your email address"
                />
              </div>
            </div>
          )}

          {/* Step 2: OTP Input */}
          {step === 2 && (
            <div>
              <label className="block text-sm mb-1">Verification Code</label>
              <div className="relative">
                <Key
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  name="otp"
                  value={form.otp}
                  onChange={handleChange}
                  required
                  maxLength={5}
                  className="w-full pl-12 pr-4 py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg
                             focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner
                             placeholder-gray-500 text-center text-2xl tracking-widest"
                  placeholder="00000"
                />
              </div>
              <div className="mt-2 text-center">
                <button
                  type="button"
                  onClick={handleResendOTP}
                  className="text-[#3095d9] hover:underline text-sm"
                >
                  Didn't receive the code? Resend
                </button>
              </div>
            </div>
          )}

          {/* Step 3: New Password */}
          {step === 3 && (
            <>
              <div>
                <label className="block text-sm mb-1">New Password</label>
                <div className="relative">
                  <Key
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={20}
                  />
                  <input
                    type="password"
                    name="newPassword"
                    value={form.newPassword}
                    onChange={handleChange}
                    required
                    className="w-full pl-12 pr-4 py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg
                               focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner
                               placeholder-gray-500"
                    placeholder="Enter new password"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Key
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={20}
                  />
                  <input
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                    className="w-full pl-12 pr-4 py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg
                               focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner
                               placeholder-gray-500"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
            </>
          )}

          {/* Progress Indicator */}
          <div className="flex justify-center space-x-2">
            {[1, 2, 3].map((stepNumber) => (
              <div
                key={stepNumber}
                className={`w-3 h-3 rounded-full transition ${
                  step >= stepNumber
                    ? "bg-gradient-to-r from-[#3095d9] to-[#1e7bb8]"
                    : "bg-gray-600"
                }`}
              />
            ))}
          </div>

          {error && (
            <div className="text-red-400 text-sm mb-4 p-3 bg-red-900/20 border border-red-500/30 rounded-lg flex items-start gap-2">
              <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="flex-1">{error}</span>
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center justify-between text-sm">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="text-[#3095d9] hover:underline"
              >
                ← Back
              </button>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] 
                         rounded-lg font-semibold shadow-lg hover:shadow-xl 
                         hover:opacity-90 transition ml-auto disabled:opacity-50 disabled:cursor-not-allowed
                         flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin w-4 h-4"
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
                  {step === 1 && "Sending..."}
                  {step === 2 && "Verifying..."}
                  {step === 3 && "Resetting..."}
                </>
              ) : (
                <>
                  {step === 1 && "Send OTP"}
                  {step === 2 && "Verify OTP"}
                  {step === 3 && "Reset Password"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPasswordScreen;
