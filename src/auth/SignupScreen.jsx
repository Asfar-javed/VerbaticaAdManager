import React, { useState, useRef } from "react";
import { Camera, Building2 } from "lucide-react";
import SignupImage from "../assets/login-image.png"; // reuse or replace bg
import { registerBusinessOwner, fileToBase64 } from "../services/authApi";

const SignupScreen = ({ onSubmit, onGotoLogin }) => {
  const [form, setForm] = useState({
    brandName: "",
    email: "",
    password: "",
    confirmPassword: "",
    description: "",
    brandLogo: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const logoInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      const logoUrl = URL.createObjectURL(file);
      setForm((prev) => ({ ...prev, brandLogo: logoUrl }));
      setLogoFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Convert logo file to base64
      let brandAvatarImage = null;
      if (logoFile) {
        brandAvatarImage = await fileToBase64(logoFile);
      }

      const response = await registerBusinessOwner({
        email: form.email,
        password: form.password,
        brandName: form.brandName,
        brandDescription: form.description,
        brandAvatarImage,
      });

      // Pass the business owner data to parent for OTP verification
      onSubmit?.(response.businessOwner);
    } catch (error) {
      console.error('Registration error:', error);
      
      // If it's a network error, offer a fallback option
      if (error.message.includes('Unable to connect to server') || 
          error.message.includes('Network error') ||
          error.message.includes('Failed to fetch')) {
        setError(`${error.message}\n\nFor testing purposes, you can continue without backend by clicking "Continue Anyway" below.`);
        
        // Add a fallback button
        setTimeout(() => {
          const fallbackButton = document.createElement('button');
          fallbackButton.textContent = 'Continue Anyway (Test Mode)';
          fallbackButton.className = 'mt-2 px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700';
          fallbackButton.onclick = () => {
            // Create a mock business owner for testing
            const mockBusinessOwner = {
              id: 'test-' + Date.now(),
              email: form.email,
              brandName: form.brandName,
              brandDescription: form.description,
              brandAvatarImage: brandAvatarImage,
              verified: false // Not verified yet, needs OTP
            };
            onSubmit?.(mockBusinessOwner);
          };
          
          const errorDiv = document.querySelector('.text-red-400');
          if (errorDiv) {
            errorDiv.appendChild(fallbackButton);
          }
        }, 100);
      } else {
        setError(error.message || "Registration failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-[#0f1419] text-white flex items-center justify-start relative p-4"
      style={{
        backgroundImage: `url(${SignupImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Floating Portrait Card */}
      <div
        className="relative w-full max-w-lg px-6 sm:px-8 py-8 sm:py-10 
             bg-[#141821]/90 backdrop-blur-md rounded-2xl
             shadow-[0_0_25px_rgba(48,149,217,0.7),0_0_60px_rgba(48,149,217,0.6)]
             flex flex-col justify-between
             my-8 sm:my-12
             ml-8 lg:ml-20"
      >
        {/* Branding / Title */}
        <div>
          <h1
            className="text-2xl sm:text-4xl font-bold 
                       bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] 
                       bg-clip-text text-transparent whitespace-nowrap drop-shadow-md"
          >
            Create Account
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 mt-3 sm:mt-4 leading-relaxed max-w-lg">
            Sign up to create your brand account, manage campaigns, and access
            the full Ads Manager dashboard.
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 mt-6 sm:mt-8 flex-1">
          {/* Brand Logo Upload */}
          <div className="flex justify-center mb-4 sm:mb-6">
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#3095d9]/50 shadow-lg overflow-hidden bg-[#1a1a1a] flex items-center justify-center">
                {form.brandLogo ? (
                  <img
                    src={form.brandLogo}
                    alt="Brand Logo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Building2 size={24} className="text-gray-500 sm:w-8 sm:h-8" />
                )}
              </div>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white opacity-0 hover:opacity-100 transition"
              >
                <Camera size={16} className="sm:w-5 sm:h-5" />
              </button>
              <input
                type="file"
                ref={logoInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm mb-1">Brand Name</label>
            <input
              name="brandName"
              value={form.brandName}
              onChange={handleChange}
              required
              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner
                         placeholder-gray-500 text-sm sm:text-base"
              placeholder="Enter your brand name"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm mb-1">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={3}
              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner
                         placeholder-gray-500 text-sm sm:text-base"
              placeholder="Tell us about your brand"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner
                         placeholder-gray-500"
              placeholder="Enter your email"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner
                         placeholder-gray-500 text-sm sm:text-base"
              placeholder="Enter your password"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner
                         placeholder-gray-500"
              placeholder="Confirm your password"
            />
          </div>

          {error && (
            <div className="text-red-400 text-xs sm:text-sm mb-3 sm:mb-4 p-2.5 sm:p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <button
              type="button"
              onClick={onGotoLogin}
              className="text-[#3095d9] hover:underline"
            >
              Already have an account?
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 sm:px-6 py-2 bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] 
                         rounded-lg font-semibold shadow-lg hover:shadow-xl 
                         hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed
                         flex items-center gap-2 text-sm sm:text-base"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Account...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupScreen;
