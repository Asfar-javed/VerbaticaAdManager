// Local storage utilities for business owner authentication

const STORAGE_KEYS = {
  BUSINESS_OWNER: 'businessOwner',
  AUTH_TOKEN: 'authToken',
  IS_VERIFIED: 'isVerified'
};

// Save business owner data to localStorage
export const saveBusinessOwner = (businessOwner) => {
  try {
    const ownerData = {
      id: businessOwner.id,
      brand_name: businessOwner.brand_name || businessOwner.brandName,
      brand_description: businessOwner.brand_description || businessOwner.brandDescription,
      brand_avatar_location: businessOwner.brand_avatar_location || businessOwner.brandAvatarImage,
      brand_cover_location: businessOwner.brand_cover_location || businessOwner.brandCoverImage,
      joined_since: businessOwner.joined_since || businessOwner.joinedSince || businessOwner.created_at || businessOwner.createdAt,
      email: businessOwner.email,
      password: businessOwner.password,
      isVerified: businessOwner.isVerified || businessOwner.verified || false,
      timestamp: Date.now()
    };
    
    localStorage.setItem(STORAGE_KEYS.BUSINESS_OWNER, JSON.stringify(ownerData));
    localStorage.setItem(STORAGE_KEYS.IS_VERIFIED, JSON.stringify(ownerData.isVerified));
  } catch (error) {
    console.error('Error saving business owner:', error);
  }
};

// Get business owner data from localStorage
export const getBusinessOwner = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.BUSINESS_OWNER);
    if (!stored) return null;
    
    const data = JSON.parse(stored);
    
    // Check if data is expired (30 days)
    const now = Date.now();
    const storedTime = data.timestamp || 0;
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    
    if (now - storedTime > thirtyDays) {
      localStorage.removeItem(STORAGE_KEYS.BUSINESS_OWNER);
      localStorage.removeItem(STORAGE_KEYS.IS_VERIFIED);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error getting business owner:', error);
    return null;
  }
};

// Get authentication status
export const getAuthStatus = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.BUSINESS_OWNER);
    if (!stored) return { exists: false, verified: false, data: null };
    
    const data = JSON.parse(stored);
    
    // Check if data is expired (30 days)
    const now = Date.now();
    const storedTime = data.timestamp || 0;
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    
    if (now - storedTime > thirtyDays) {
      localStorage.removeItem(STORAGE_KEYS.BUSINESS_OWNER);
      localStorage.removeItem(STORAGE_KEYS.IS_VERIFIED);
      return { exists: false, verified: false, data: null };
    }
    
    const isVerified = data.isVerified || false;
    return { exists: true, verified: isVerified, data };
  } catch (error) {
    console.error('Error getting auth status:', error);
    return { exists: false, verified: false, data: null };
  }
};

// Update verification status
export const updateVerificationStatus = (status) => {
  try {
    localStorage.setItem(STORAGE_KEYS.IS_VERIFIED, JSON.stringify(status));
    
    // Also update in business owner data
    const stored = localStorage.getItem(STORAGE_KEYS.BUSINESS_OWNER);
    if (stored) {
      const data = JSON.parse(stored);
      data.isVerified = status;
      localStorage.setItem(STORAGE_KEYS.BUSINESS_OWNER, JSON.stringify(data));
    }
  } catch (error) {
    console.error('Error updating verification status:', error);
  }
};

// Update business owner profile data
export const updateBusinessOwnerProfile = (profileData) => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.BUSINESS_OWNER);
    if (stored) {
      const data = JSON.parse(stored);
      const updatedData = { ...data, ...profileData };
      localStorage.setItem(STORAGE_KEYS.BUSINESS_OWNER, JSON.stringify(updatedData));
    }
  } catch (error) {
    console.error('Error updating business owner profile:', error);
  }
};

// Clear all business owner data
export const clearBusinessOwner = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.BUSINESS_OWNER);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.IS_VERIFIED);
  } catch (error) {
    console.error('Error clearing business owner:', error);
  }
};



