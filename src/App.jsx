
import React, { useState, useEffect } from 'react'
import Header from './Header.jsx'
import './App.css'
import LoginScreen from './auth/LoginScreen.jsx'
import SignupScreen from './auth/SignupScreen.jsx'
import ForgotPasswordScreen from './auth/ForgotPasswordScreen.jsx'
import OTPVerificationScreen from './auth/OTPVerificationScreen.jsx'
import { getAuthStatus, saveBusinessOwner, updateVerificationStatus, clearBusinessOwner } from './utils/authStorage'

function App() {
  const [isAuthed, setIsAuthed] = useState(false)
  const [authView, setAuthView] = useState('login') // 'login' | 'signup' | 'forgot' | 'otp'
  const [user, setUser] = useState({ brandName:'Your Brand', email:'', description:'', logo:null })
  const [pendingVerification, setPendingVerification] = useState(null) // { email, ownerId, userData }
  const [isLoading, setIsLoading] = useState(true) // For initial auth check

  // Check authentication status on app load
  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const authStatus = getAuthStatus();
        
        if (authStatus.exists) {
          if (authStatus.verified) {
            // User exists and is verified - go to home screen
            setUser(prev => ({
              ...prev,
              brandName: authStatus.data.brand_name || 'Your Brand',
              email: authStatus.data.email || '',
              description: authStatus.data.brand_description || '',
              logo: authStatus.data.brand_avatar_location || null,
              cover: authStatus.data.brand_cover_location || null,
              joined_since: authStatus.data.joined_since || null,
              id: authStatus.data.id,
              verified: true
            }));
            setIsAuthed(true);
            setAuthView('login'); // Reset to default
          } else {
            // User exists but not verified - go to OTP screen
            setPendingVerification({
              email: authStatus.data.email,
              ownerId: authStatus.data.id,
              userData: authStatus.data
            });
            setAuthView('otp');
          }
        } else {
          // No user exists - go to login screen
          setAuthView('login');
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        setAuthView('login');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const handleLogin = (businessOwner) => {
    // Save to localStorage
    saveBusinessOwner(businessOwner);
    
    setUser(prev => ({ 
      ...prev, 
      brandName: businessOwner.brand_name || businessOwner.brandName, 
      email: businessOwner.email, 
      description: businessOwner.brand_description || businessOwner.brandDescription,
      logo: businessOwner.brand_avatar_location || businessOwner.brandAvatarImage,
      cover: businessOwner.brand_cover_location || businessOwner.brandCoverImage,
      joined_since: businessOwner.joined_since || businessOwner.joinedSince,
      id: businessOwner.id,
      verified: businessOwner.isVerified || businessOwner.verified
    }))
    setIsAuthed(true)
  }

  const handleSignup = (businessOwner) => {
    // Save to localStorage (unverified)
    saveBusinessOwner(businessOwner);
    
    // Store user data and move to OTP verification
    setPendingVerification({
      email: businessOwner.email,
      ownerId: businessOwner.id,
      userData: businessOwner
    })
    setAuthView('otp')
  }

  const handleOTPVerify = (verifiedBusinessOwner) => {
    // Save the verified business owner data to localStorage
    saveBusinessOwner(verifiedBusinessOwner);
    
    setUser(prev => ({ 
      ...prev, 
      brandName: verifiedBusinessOwner.brand_name || verifiedBusinessOwner.brandName, 
      email: verifiedBusinessOwner.email, 
      description: verifiedBusinessOwner.brand_description || verifiedBusinessOwner.brandDescription,
      logo: verifiedBusinessOwner.brand_avatar_location || verifiedBusinessOwner.brandAvatarImage,
      cover: verifiedBusinessOwner.brand_cover_location || verifiedBusinessOwner.brandCoverImage,
      joined_since: verifiedBusinessOwner.joined_since || verifiedBusinessOwner.joinedSince,
      id: verifiedBusinessOwner.id,
      verified: verifiedBusinessOwner.isVerified || verifiedBusinessOwner.verified
    }))
    setPendingVerification(null)
    setIsAuthed(true)
  }

  const handleOTPBack = () => {
    setPendingVerification(null)
    setAuthView('signup')
  }

  const handleForgotPassword = (payload) => {
    // Handle password reset (in real app, this would call backend)
    alert('Password reset successful! Please log in with your new password.');
    setAuthView('login');
  }

  const handleLogout = () => {
    // Clear localStorage
    clearBusinessOwner();
    
    setIsAuthed(false)
    setAuthView('login')
  }

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f1419] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#1da1f2] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthed) {
    if (authView === 'login') {
      return (
        <>
          <LoginScreen
            onSubmit={handleLogin}
            onForgot={() => setAuthView('forgot')}
            onGotoSignup={() => setAuthView('signup')}
          />
        </>
      )
    } else if (authView === 'signup') {
      return (
        <>
          <SignupScreen
            onSubmit={handleSignup}
            onGotoLogin={() => setAuthView('login')}
          />
        </>
      )
    } else if (authView === 'otp') {
      return (
        <>
          <OTPVerificationScreen
            onBack={handleOTPBack}
            onVerify={handleOTPVerify}
            userData={pendingVerification?.userData}
            email={pendingVerification?.email}
            ownerId={pendingVerification?.ownerId}
          />
        </>
      )
    } else if (authView === 'forgot') {
      return (
        <>
          <ForgotPasswordScreen
            onSubmit={handleForgotPassword}
            onBack={() => setAuthView('login')}
          />
        </>
      )
    }
  }

  return <Header onLogout={handleLogout} user={user} onUpdateUser={setUser} />
}

export default App
