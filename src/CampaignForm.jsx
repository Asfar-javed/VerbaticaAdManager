import React, { useState } from "react";
import PaymentScreen from "./PaymentScreen";
import MobilePreviewPanel from "./components/MobilePreviewPanel.jsx";
import CampaignStats from "./components/CampaignStats.jsx";
import MediaUpload from "./components/MediaUpload.jsx";

// Country list (ISO common names)
const COUNTRIES = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brazil",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Canada",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Colombia",
  "Comoros",
  "Congo (Congo-Brazzaville)",
  "Costa Rica",
  "Cote d’Ivoire",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czechia",
  "Democratic Republic of the Congo",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Finland",
  "France",
  "Gabon",
  "Gambia",
  "Georgia",
  "Germany",
  "Ghana",
  "Greece",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hungary",
  "Iceland",
  "India",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Italy",
  "Jamaica",
  "Japan",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Mexico",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "North Korea",
  "North Macedonia",
  "Norway",
  "Oman",
  "Pakistan",
  "Palau",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome and Principe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Africa",
  "South Korea",
  "South Sudan",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Sweden",
  "Switzerland",
  "Syria",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkey",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe",
];

// (Carousel removed)

const CampaignForm = ({ onComplete, onBack, onCampaignData, campaignData, user }) => {
  const [formData, setFormData] = useState({
    title: campaignData?.title || "",
    description: campaignData?.description || "",
    webURL: campaignData?.webURL || "",
    media: campaignData?.media || null,
    mediaPreview: campaignData?.mediaPreview || null,
    mediaType: campaignData?.mediaType || null,
    cropPosition: campaignData?.cropPosition || 50,
    plan: campaignData?.plan || "1 Week",
    charge: campaignData?.charge || 29.0,
    countriesSelected: campaignData?.countriesSelected || [], // empty means All countries
    audienceSelected: campaignData?.audienceSelected || [], // empty means Both
  });
  const [showPayment, setShowPayment] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [videoError, setVideoError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear validation error for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const [countrySearch, setCountrySearch] = useState("");
  const [countriesOpen, setCountriesOpen] = useState(false);

  const toggleCountry = (country) => {
    setFormData((prev) => {
      const exists = prev.countriesSelected.includes(country);
      const next = exists
        ? prev.countriesSelected.filter((c) => c !== country)
        : [...prev.countriesSelected, country];
      return { ...prev, countriesSelected: next };
    });
  };

  const clearCountries = () => {
    // empty array means All countries
    setFormData((prev) => ({ ...prev, countriesSelected: [] }));
  };

  const setAudience = (value) => {
    // '' (empty) means Both; store as []
    if (value === "both") {
      setFormData((prev) => ({ ...prev, audienceSelected: [] }));
    } else if (value === "male") {
      setFormData((prev) => ({ ...prev, audienceSelected: ["male"] }));
    } else if (value === "female") {
      setFormData((prev) => ({ ...prev, audienceSelected: ["female"] }));
    }
  };

  const handleMediaChange = (mediaData) => {
    setFormData((prev) => ({
      ...prev,
      media: mediaData.file ? { file: mediaData.file, preview: mediaData.preview, type: mediaData.type } : prev.media,
      mediaPreview: mediaData.preview,
      mediaType: mediaData.type,
      cropPosition: 50,
    }));
    
    // Clear media validation error when media is uploaded
    if (validationErrors.media) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.media;
        return newErrors;
      });
    }
  };

  const handleClearMedia = () => {
    setFormData((prev) => ({
      ...prev,
      media: null,
      mediaPreview: null,
      mediaType: null,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate all required fields
    const errors = {};
    
    if (!formData.title.trim()) {
      errors.title = "Campaign title is required";
    }
    
    if (!formData.webURL.trim()) {
      errors.webURL = "Website URL is required";
    }
    
    if (!formData.description.trim()) {
      errors.description = "Description is required";
    }
    
    if (!formData.mediaPreview) {
      errors.media = "Media upload is required";
    }
    
    // Check for video error
    if (videoError) {
      errors.video = videoError;
    }
    
    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      const errorMessages = Object.values(errors);
      alert("Please complete all required fields:\n\n" + errorMessages.join("\n"));
      return;
    }
    
    // Save campaign data before moving to payment
    if (onCampaignData) {
      onCampaignData(formData);
    }
    
    setShowPayment(true);
  };

  const handleBackToForm = () => {
    setShowPayment(false);
  };

  const handlePaymentComplete = (completeData) => {
    if (onComplete) {
      onComplete(completeData);
    }
  };

  if (showPayment) {
    return (
      <PaymentScreen
        campaignData={formData}
        onBack={handleBackToForm}
        onComplete={handlePaymentComplete}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1419] text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-6 h-16 bg-[#0f1419] border-b border-[#2a2a2a]">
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
          <h1 className="text-xl font-bold">Create Campaign</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] rounded-full shadow-sm"></div>
            <span className="text-sm text-gray-400">Step 1 of 2</span>
          </div>
          <button className="px-4 py-2 text-[#3095d9] border border-[#3095d9] rounded-lg hover:bg-[#3095d9] hover:text-white transition">
            Save as Draft
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] text-white rounded-lg hover:opacity-90 transition-all font-semibold shadow-lg hover:shadow-xl hover:shadow-[#3095d9]/25"
          >
            Continue to Payment
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)]">
        {/* Form Section */}
        <div className="flex-1 p-4 sm:p-8 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <div className="bg-[#141821]/90 backdrop-blur-md shadow-[0_0_25px_rgba(48,149,217,0.5),0_0_40px_rgba(48,149,217,0.3)] rounded-xl p-4 sm:p-8 mb-4 sm:mb-8 border border-[#2a2a2a]">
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
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                Campaign Details
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 mb-4 sm:mb-6">Fields marked with * are required</p>

              {/* Title Field */}
              <div className="mb-6 sm:mb-8">
                <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  maxLength={50}
                  onChange={handleInputChange}
                  placeholder="Enter campaign title..."
                  required
                  className={`w-full px-3 sm:px-4 py-3 sm:py-4 bg-[#0f1419]/80 backdrop-blur-sm border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition-all text-sm sm:text-base shadow-inner ${
                    validationErrors.title 
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500' 
                      : 'border-[#2a2a2a] focus:border-[#3095d9] focus:ring-[#3095d9]'
                  }`}
                />
                {validationErrors.title && (
                  <p className="mt-2 text-xs sm:text-sm text-red-400">{validationErrors.title}</p>
                )}
              </div>

              {/* Website link Field */}
              <div className="mb-6 sm:mb-8">
                <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">
                  Website Link *
                </label>
                <input
                  type="text"
                  name="webURL"
                  value={formData.webURL}
                  onChange={handleInputChange}
                  placeholder="Enter your website URL..."
                  required
                  className={`w-full px-3 sm:px-4 py-3 sm:py-4 bg-[#0f1419]/80 backdrop-blur-sm border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition-all text-sm sm:text-base shadow-inner ${
                    validationErrors.webURL 
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500' 
                      : 'border-[#2a2a2a] focus:border-[#3095d9] focus:ring-[#3095d9]'
                  }`}
                />
                {validationErrors.webURL && (
                  <p className="mt-2 text-xs sm:text-sm text-red-400">{validationErrors.webURL}</p>
                )}
              </div>

              {/* Description Field */}
              <div className="mb-6 sm:mb-8">
                <label className="block text-xs sm:text-sm font-medium mb-2 sm:mb-3">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your campaign..."
                  rows={4}
                  maxLength={200}
                  required
                  className={`w-full px-3 sm:px-4 py-3 sm:py-4 bg-[#0f1419]/80 backdrop-blur-sm border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 resize-none transition-all text-sm sm:text-base shadow-inner ${
                    validationErrors.description 
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500' 
                      : 'border-[#2a2a2a] focus:border-[#3095d9] focus:ring-[#3095d9]'
                  }`}
                />
                <div className="text-right text-xs sm:text-sm text-gray-500 mt-2">
                  {formData.description.length}/200
                </div>
                {validationErrors.description && (
                  <p className="mt-2 text-xs sm:text-sm text-red-400">{validationErrors.description}</p>
                )}
              </div>

              {/* Media Upload */}
              <div className="mb-6 sm:mb-8">
                <MediaUpload
                  onMediaChange={handleMediaChange}
                  onClearMedia={handleClearMedia}
                  mediaPreview={formData.mediaPreview}
                  mediaType={formData.mediaType}
                  onVideoError={setVideoError}
                />
                {validationErrors.media && (
                  <p className="mt-2 text-xs sm:text-sm text-red-400">{validationErrors.media}</p>
                )}
              </div>

              {/* Plans */}
              <div className="mt-6 sm:mt-8">
                <label className="block text-xs sm:text-sm font-semibold mb-2 sm:mb-3">
                  Select Plan
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { name: "1 Week", charge: 29.0 },
                    { name: "2 Weeks", charge: 49.0 },
                    { name: "4 Weeks", charge: 89.0 },
                  ].map((p) => {
                    const active = formData.plan === p.name;
                    return (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            plan: p.name,
                            charge: p.charge,
                          }))
                        }
                        className={`text-left px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border transition ${
                          active
                            ? "bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] border-transparent text-white shadow-lg"
                            : "bg-transparent border-[#2a2a2a] text-gray-300 hover:bg-white/5 hover:border-[#3095d9]/30"
                        }`}
                      >
                        <div className="font-semibold text-sm sm:text-base">{p.name}</div>
                        <div className="text-xs sm:text-sm opacity-80">
                          ${p.charge.toFixed(2)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Geographic Settings */}
              <div className="mt-6 sm:mt-8">
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <label className="block text-xs sm:text-sm font-semibold">
                    Geographic targeting
                  </label>
                  <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
                    <span className="text-gray-400">
                      {formData.countriesSelected.length === 0
                        ? "All countries"
                        : `${formData.countriesSelected.length} selected`}
                    </span>
                    <button
                      type="button"
                      onClick={clearCountries}
                      className="text-[#3095d9] hover:underline"
                    >
                      Select All
                    </button>
                  </div>
                </div>

                <div className="bg-[#0f1419] border border-[#2a2a2a] rounded-lg">
                  <div className="p-3 sm:p-4 border-b border-[#2a2a2a] flex items-center gap-2 sm:gap-3">
                    <svg
                      className="w-5 h-5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z"
                      />
                    </svg>
                    <input
                      type="text"
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      placeholder="Search countries..."
                      className="flex-1 bg-transparent outline-none text-white placeholder-gray-500 text-sm sm:text-base"
                    />
                    <button
                      type="button"
                      onClick={() => setCountriesOpen((o) => !o)}
                      className="text-xs sm:text-sm text-gray-400 hover:text-white"
                    >
                      {countriesOpen ? "Hide" : "Show"} list
                    </button>
                  </div>

                  {countriesOpen && (
                    <div className="max-h-48 sm:max-h-56 overflow-y-auto p-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                        {COUNTRIES.filter((c) =>
                          c.toLowerCase().includes(countrySearch.toLowerCase())
                        ).map((country) => {
                          const active =
                            formData.countriesSelected.includes(country);
                          return (
                            <button
                              key={country}
                              type="button"
                              onClick={() => toggleCountry(country)}
                              className={`text-left px-2 sm:px-3 py-1.5 sm:py-2 rounded-md transition border ${
                                active
                                  ? "bg-[#3095d9]/15 border-[#3095d9] text-white"
                                  : "border-transparent hover:bg-white/5 text-gray-300"
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 sm:gap-2">
                                <span
                                  className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                                    active ? "bg-[#3095d9]" : "bg-gray-500"
                                  }`}
                                ></span>
                                <span className="text-xs sm:text-sm">{country}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Leave empty to target all countries.
                </p>
              </div>

              {/* Target Audience */}
              <div className="mt-6 sm:mt-8">
                <label className="block text-xs sm:text-sm font-semibold mb-2 sm:mb-3">
                  Target audience
                </label>
                <div className="flex items-center gap-2 sm:gap-3">
                  {["both", "male", "female"].map((option) => {
                    const label =
                      option.charAt(0).toUpperCase() + option.slice(1);
                    const isActive =
                      (option === "both" &&
                        formData.audienceSelected.length === 0) ||
                      formData.audienceSelected.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setAudience(option)}
                        className={`px-3 sm:px-4 py-2 rounded-lg border transition text-sm sm:text-base ${
                          isActive
                            ? "bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] border-transparent text-white shadow-lg"
                            : "bg-transparent border-[#2a2a2a] text-gray-300 hover:bg-white/5 hover:border-[#3095d9]/30"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Leave as Both (default) if you do not wish to limit gender.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Section */}
        <div className="w-full lg:w-[420px] bg-[#0f1419]/95 backdrop-blur-md border-t lg:border-t-0 lg:border-l border-[#2a2a2a] p-4 overflow-y-auto shadow-lg">
          <MobilePreviewPanel
            title={formData.title}
            description={formData.description}
            mediaPreview={formData.mediaPreview}
            mediaType={formData.mediaType}
            cropPosition={formData.cropPosition}
            brandName={user?.brandName || "Your Brand"}
            brandLogo={user?.logo || null}
          />
          <CampaignStats
            mediaType={formData.mediaType}
            mediaFiles={formData.media ? [formData.media] : []}
            plan={`${formData.plan} • $${formData.charge.toFixed(2)}`}
            geographyText={
              formData.countriesSelected.length === 0
                ? "All countries"
                : formData.countriesSelected.slice(0, 3).join(", ") +
                  (formData.countriesSelected.length > 3
                    ? ` +${formData.countriesSelected.length - 3}`
                    : "")
            }
            audienceText={
              formData.audienceSelected.length === 0
                ? "Both"
                : formData.audienceSelected[0] === "male"
                ? "Male"
                : "Female"
            }
          />
        </div>
      </div>
    </div>
  );
};

export default CampaignForm;
