import React, { useState } from "react";
import LoginImage from "../assets/login-image.png"; // import image
import { loginBusinessOwner } from "../services/authApi";

const LoginScreen = ({ onSubmit, onForgot, onGotoSignup }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await loginBusinessOwner(email, password);
      onSubmit?.(response.businessOwner);
    } catch (error) {
      console.error('Login error:', error);
      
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
              email: email,
              brandName: 'Test Brand',
              brandDescription: 'Test brand for development',
              brandAvatarImage: null,
              verified: true
            };
            onSubmit?.(mockBusinessOwner);
          };
          
          const errorDiv = document.querySelector('.text-red-400');
          if (errorDiv) {
            errorDiv.appendChild(fallbackButton);
          }
        }, 100);
      } else {
        // Display the specific backend error message
        setError(error.message || "Login failed. Please check your credentials.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#0f1419] text-white flex items-center justify-start relative p-4"
      style={{
        backgroundImage: `url(${LoginImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Floating Portrait Card */}
      <div
        className="relative w-full max-w-lg px-6 sm:px-10 py-8 sm:py-16 
             bg-[#141821]/90 backdrop-blur-md rounded-2xl
             shadow-[0_0_25px_rgba(48,149,217,0.7),0_0_60px_rgba(48,149,217,0.6)]
             min-h-[90vh] flex flex-col justify-between
             ml-8 lg:ml-20"
      >
        {/* Branding / Welcome */}
        <div>
          <h1
            className="text-2xl sm:text-4xl font-bold 
                       bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] 
                       bg-clip-text text-transparent whitespace-nowrap drop-shadow-md"
          >
            Welcome
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 mt-3 sm:mt-4 leading-relaxed max-w-lg">
            Log in to access your dashboard, manage campaigns, and track
            performance. Use your registered email for smooth access and
            successful login.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 mt-6 sm:mt-8 flex-1">
          <div>
            <label className="block text-xs sm:text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner 
                         placeholder-gray-500 text-sm sm:text-base"
              placeholder="Enter your email"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-[#0f1419]/70 border border-[#2a2a2a] rounded-lg 
                         focus:outline-none focus:ring-2 focus:ring-[#3095d9] shadow-inner 
                         placeholder-gray-500 text-sm sm:text-base"
              placeholder="Enter your password"
            />
          </div>
          {error && (
            <div className="text-red-400 text-xs sm:text-sm mb-3 sm:mb-4 p-2.5 sm:p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
              {error}
            </div>
          )}
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <button
              type="button"
              onClick={onForgot}
              className="text-[#3095d9] hover:underline"
            >
              Forgot Password?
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
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </div>
        </form>

        {/* Signup Option */}
        <div className="mt-4 sm:mt-6 text-xs sm:text-sm text-center">
          New here?{" "}
          <button
            onClick={onGotoSignup}
            className="text-[#3095d9] hover:underline"
          >
            Create an account
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
