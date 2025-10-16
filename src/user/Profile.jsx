import React, { useRef, useState, useEffect } from "react";
import {
  Camera,
  Mail,
  Globe,
  FileText,
  Calendar,
  Image,
  Building2,
} from "lucide-react";
import {
  updateBusinessOwnerProfile,
  getBusinessOwner,
} from "../utils/authStorage";
import { updateProfile } from "../services/authApi";

const Profile = ({ user, onUpdateUser, onBack }) => {
  const coverInputRef = useRef(null);
  const profileInputRef = useRef(null);
  const [profileData, setProfileData] = useState({
    brand_name: user.brandName || "",
    email: user.email || "",
    joined_since: user.joined_since || "",
    brand_description: user.description || "",
    brand_avatar_location: user.logo || null,
    brand_cover_location: user.cover || null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [newCoverFile, setNewCoverFile] = useState(null);
  const [newAvatarFile, setNewAvatarFile] = useState(null);

  // Format timestamp from database to readable date
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";

    try {
      // Handle different timestamp formats
      let date;

      if (typeof timestamp === "string") {
        // If it's already a formatted string, return as is
        if (timestamp.includes("-") && timestamp.includes("T")) {
          // ISO string format
          date = new Date(timestamp);
        } else if (timestamp.includes("/")) {
          // Already formatted date string
          return timestamp;
        } else {
          // Try parsing as number (Unix timestamp)
          date = new Date(parseInt(timestamp));
        }
      } else if (typeof timestamp === "number") {
        // Unix timestamp in seconds or milliseconds
        date = new Date(
          timestamp > 1000000000000 ? timestamp : timestamp * 1000
        );
      } else {
        // Try to create date object directly
        date = new Date(timestamp);
      }

      // Check if date is valid
      if (isNaN(date.getTime())) {
        return "Invalid Date";
      }

      // Format as readable date
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (error) {
      return "Invalid Date";
    }
  };

  // Load profile data from localStorage on component mount
  useEffect(() => {
    const storedData = getBusinessOwner();
    if (storedData) {
      setProfileData({
        brand_name: storedData.brand_name || "",
        email: storedData.email || "",
        joined_since: storedData.joined_since || "",
        brand_description: storedData.brand_description || "",
        brand_avatar_location: storedData.brand_avatar_location || null,
        brand_cover_location: storedData.brand_cover_location || null,
      });
    }
  }, []);

  const handleCoverUpload = (e) => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      setNewCoverFile(file);
      const coverUrl = URL.createObjectURL(file);
      setProfileData((prev) => ({ ...prev, brand_cover_location: coverUrl }));
      onUpdateUser({ ...user, cover: coverUrl });
    }
  };

  const handleProfileUpload = (e) => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      setNewAvatarFile(file);
      const logoUrl = URL.createObjectURL(file);
      setProfileData((prev) => ({ ...prev, brand_avatar_location: logoUrl }));
      onUpdateUser({ ...user, avatar: logoUrl });
    }
  };

  const handleInputChange = (field, value) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  // Helper function to convert file to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Get current business owner data
      const currentData = getBusinessOwner();
      if (!currentData || !currentData.id) {
        setError("User data not found. Please log in again.");
        return;
      }

      // Prepare API data
      const apiData = {
        businessOwnerId: currentData.id,
        brandName: profileData.brand_name,
        brandDescription: profileData.brand_description,
        brandCoverImage: null,
        brandAvatarImage: null,
        oldCoverUrl: currentData.brand_cover_location || null,
        oldProfileUrl: currentData.brand_avatar_location || null,
      };

      // Convert new images to base64 if they exist
      if (newCoverFile) {
        apiData.brandCoverImage = await fileToBase64(newCoverFile);
      }
      if (newAvatarFile) {
        apiData.brandAvatarImage = await fileToBase64(newAvatarFile);
      }

      // Call backend API
      const response = await updateProfile(apiData);

      if (response.businessOwner) {
        // Update localStorage with new data
        const updatedOwner = {
          ...currentData,
          brand_name:
            response.businessOwner.brand_name || profileData.brand_name,
          brand_description:
            response.businessOwner.brand_description ||
            profileData.brand_description,
          brand_cover_location:
            response.businessOwner.brand_cover_location ||
            profileData.brand_cover_location,
          brand_avatar_location:
            response.businessOwner.brand_avatar_location ||
            profileData.brand_avatar_location,
        };

        updateBusinessOwnerProfile(updatedOwner);

        // Update parent component
        onUpdateUser({
          ...user,
          brandName: updatedOwner.brand_name,
          email: updatedOwner.email,
          joined_since: updatedOwner.joined_since,
          description: updatedOwner.brand_description,
          logo: updatedOwner.brand_avatar_location,
          cover: updatedOwner.brand_cover_location,
        });

        // Clear new file states
        setNewCoverFile(null);
        setNewAvatarFile(null);

        alert("Profile updated successfully!");
      } else {
        setError("Failed to update profile. Please try again.");
      }
    } catch (error) {
      const errorMessage =
        error.message || "Failed to update profile. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1419] text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-3 sm:px-6 h-14 sm:h-16 bg-[#0f1419] border-b border-[#2a2a2a]">
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={onBack}
            className="text-white hover:text-[#3095d9] transition p-1.5 sm:p-2 rounded-lg hover:bg-[#1a1a1a]"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6"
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
          <h1 className="text-lg sm:text-xl font-bold">Profile</h1>
        </div>
      </div>

      <div className="w-full flex flex-col items-center font-sans py-4 sm:py-6">
        {/* Cover Photo */}
        <div className="relative w-full h-48 sm:h-70 bg-gradient-to-r from-[#3095d9]/40 to-[#1e7bb8]/40 rounded-b-2xl overflow-hidden shadow-lg">
          {user.cover ? (
            <img
              src={user.cover}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm sm:text-lg">
              Upload a Cover Photo
            </div>
          )}
          <button
            onClick={() => coverInputRef.current.click()}
            className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 bg-black/60 p-1.5 sm:p-2 rounded-full hover:bg-black/80 transition"
          >
            <Image size={16} className="sm:w-5 sm:h-5" />
          </button>
          <input
            type="file"
            ref={coverInputRef}
            accept="image/*"
            className="hidden"
            onChange={handleCoverUpload}
          />
        </div>

        {/* Profile Picture (Network Diagram) */}
        <div className="relative -mt-12 sm:-mt-16">
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-[#0f1419] shadow-lg overflow-hidden bg-[#1a1a1a] flex items-center justify-center">
            {profileData.brand_avatar_location ? (
              <img
                src={profileData.brand_avatar_location}
                alt="Profile Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                {/* Network Diagram SVG */}
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 100 100"
                  className="text-[#3095d9] sm:w-15 sm:h-15"
                  fill="currentColor"
                >
                  {/* Central Node */}
                  <circle cx="50" cy="50" r="8" fill="#3095d9" />

                  {/* Connected Nodes */}
                  <circle cx="25" cy="25" r="5" fill="#1e7bb8" />
                  <circle cx="75" cy="25" r="5" fill="#1e7bb8" />
                  <circle cx="25" cy="75" r="5" fill="#1e7bb8" />
                  <circle cx="75" cy="75" r="5" fill="#1e7bb8" />

                  {/* Connection Lines */}
                  <line
                    x1="50"
                    y1="50"
                    x2="25"
                    y2="25"
                    stroke="#3095d9"
                    strokeWidth="2"
                  />
                  <line
                    x1="50"
                    y1="50"
                    x2="75"
                    y2="25"
                    stroke="#3095d9"
                    strokeWidth="2"
                  />
                  <line
                    x1="50"
                    y1="50"
                    x2="25"
                    y2="75"
                    stroke="#3095d9"
                    strokeWidth="2"
                  />
                  <line
                    x1="50"
                    y1="50"
                    x2="75"
                    y2="75"
                    stroke="#3095d9"
                    strokeWidth="2"
                  />

                  {/* Additional Network Nodes */}
                  <circle cx="50" cy="15" r="3" fill="#3095d9" />
                  <circle cx="15" cy="50" r="3" fill="#3095d9" />
                  <circle cx="85" cy="50" r="3" fill="#3095d9" />
                  <circle cx="50" cy="85" r="3" fill="#3095d9" />

                  {/* Additional Connections */}
                  <line
                    x1="50"
                    y1="50"
                    x2="50"
                    y2="15"
                    stroke="#3095d9"
                    strokeWidth="1"
                  />
                  <line
                    x1="50"
                    y1="50"
                    x2="15"
                    y2="50"
                    stroke="#3095d9"
                    strokeWidth="1"
                  />
                  <line
                    x1="50"
                    y1="50"
                    x2="85"
                    y2="50"
                    stroke="#3095d9"
                    strokeWidth="1"
                  />
                  <line
                    x1="50"
                    y1="50"
                    x2="50"
                    y2="85"
                    stroke="#3095d9"
                    strokeWidth="1"
                  />
                </svg>
              </div>
            )}
          </div>
          <button
            onClick={() => profileInputRef.current.click()}
            className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white opacity-0 hover:opacity-100 transition"
          >
            <Camera size={20} className="sm:w-7 sm:h-7" />
          </button>
          <input
            type="file"
            ref={profileInputRef}
            accept="image/*"
            className="hidden"
            onChange={handleProfileUpload}
          />
        </div>

        {/* Profile Form */}
        <div className="mt-6 sm:mt-8 w-full max-w-2xl bg-[#141821] p-4 sm:p-8 rounded-2xl shadow-[0_0_25px_rgba(48,149,217,0.4)] mx-4 sm:mx-0">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 border-b border-gray-700 pb-2">
            Brand Profile
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 mb-4 sm:mb-6">All fields are required</p>

          {error && (
            <div className="text-red-400 text-xs sm:text-sm mb-3 sm:mb-4 p-2.5 sm:p-3 bg-red-900/20 border border-red-500/30 rounded-lg flex items-start gap-2">
              <svg
                className="w-4 h-4 mt-0.5 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="flex-1">{error}</span>
            </div>
          )}

          <div className="space-y-4 sm:space-y-5">
            {/* Brand Name */}
            <div className="flex items-center border border-gray-700 rounded-lg p-2.5 sm:p-3 bg-[#0f1419] focus-within:ring-2 focus-within:ring-[#3095d9] transition">
              <Building2 className="text-gray-400 mr-2 sm:mr-3" size={18} />
              <input
                type="text"
                placeholder="Brand Name"
                value={profileData.brand_name || ""}
                onChange={(e) =>
                  handleInputChange("brand_name", e.target.value)
                }
                required
                className="w-full bg-transparent outline-none text-gray-200 text-sm sm:text-base"
              />
            </div>

            {/* Email */}
            <div className="flex items-center border border-gray-700 rounded-lg p-2.5 sm:p-3 bg-[#0f1419] focus-within:ring-2 focus-within:ring-[#3095d9] transition">
              <Mail className="text-gray-400 mr-2 sm:mr-3" size={18} />
              <input
                type="email"
                placeholder="Brand Email"
                value={profileData.email || ""}
                onChange={(e) => handleInputChange("email", e.target.value)}
                required
                className="w-full bg-transparent outline-none text-gray-200 text-sm sm:text-base"
              />
            </div>

            {/* Joined Since */}
            <div className="flex items-center border border-gray-700 rounded-lg p-3 bg-[#0f1419] focus-within:ring-2 focus-within:ring-[#1da1f2] transition">
              <Calendar className="text-gray-400 mr-3" size={20} />
              <input
                type="text"
                placeholder="Joined Since"
                value={
                  profileData.joined_since
                    ? formatTimestamp(profileData.joined_since)
                    : ""
                }
                readOnly
                className="w-full bg-transparent outline-none text-gray-200 cursor-not-allowed"
              />
            </div>

            {/* Description */}
            <div className="flex items-start border border-gray-700 rounded-lg p-2.5 sm:p-3 bg-[#0f1419] focus-within:ring-2 focus-within:ring-[#1da1f2] transition">
              <FileText className="text-gray-400 mr-2 sm:mr-3 mt-1" size={18} />
              <textarea
                placeholder="Brand Description"
                value={profileData.brand_description || ""}
                onChange={(e) =>
                  handleInputChange("brand_description", e.target.value)
                }
                required
                className="w-full bg-transparent outline-none resize-none text-gray-200 text-sm sm:text-base"
                rows={4}
              />
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveProfile}
            disabled={isLoading}
            className="mt-6 sm:mt-8 w-full bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] text-white py-2.5 sm:py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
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
                Updating Profile...
              </>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
