import React, { useState, useRef, useEffect } from "react";
import CampaignForm from "./CampaignForm";
import AdCard from './AdCard.jsx';
import Profile from './user/Profile.jsx';
import Logo from "./assets/logo.png";
import { getAds, deleteAd } from "./services/adsApi.js";
import { getBusinessOwner } from "./utils/authStorage.js";

function Header({ onLogout, user, onUpdateUser }) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [launchedCampaigns, setLaunchedCampaigns] = useState([]);
    const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'campaign' | 'profile' | 'logout'
    const [campaignData, setCampaignData] = useState(null);
    const [isLoadingAds, setIsLoadingAds] = useState(false);
    const dropdownRef = useRef(null);

    // Load ads from database
    useEffect(() => {
        const loadAdsFromDatabase = async () => {
            setIsLoadingAds(true);
            try {
                const businessOwner = getBusinessOwner();
                if (businessOwner && businessOwner.id) {
                    const response = await getAds(businessOwner.id);
                    if (response.success && response.data.ads) {
                        // Convert database ads to campaign format
                        const campaigns = response.data.ads.map(ad => ({
                            title: ad.title,
                            description: ad.description,
                            countriesSelected: ad.countries || [],
                            audienceSelected: ad.genders || [],
                            plan: ad.plan,
                            webURL: ad.redirect_link,
                            mediaFiles: ad.image_url ? [{ type: 'image', url: ad.image_url }] : 
                                       ad.video_url ? [{ type: 'video', url: ad.video_url }] : [],
                            startedAt: new Date(ad.upload_date).getTime(),
                            status: 'Active',
                            metrics: { 
                                views: ad.total_impressions || 0, 
                                clicks: ad.total_clicks || 0 
                            },
                            paymentData: { duration: ad.plan },
                            adId: ad.ad_id,
                            brandName: ad.brand_name,
                            brandLogo: ad.brand_avatar_location
                        }));
                        setLaunchedCampaigns(campaigns);
                        console.log('Loaded ads from database:', campaigns);
                    }
                }
            } catch (error) {
                console.error('Failed to load ads from database:', error);
            } finally {
                setIsLoadingAds(false);
            }
        };

        loadAdsFromDatabase();
    }, []);


    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleReload = () => {
        window.location.reload();
    };

    const handleCreateCampaign = () => {
        setCurrentView('campaign');
        setCampaignData(null);
    };

    const handleBackToDashboard = () => {
        setCurrentView('dashboard');
        setCampaignData(null);
    };

    const handleLaunchComplete = async (campaign) => {
        setCurrentView('dashboard');
        setCampaignData(null);
        
        // Reload ads from database after successful campaign creation
        try {
            const businessOwner = getBusinessOwner();
            if (businessOwner && businessOwner.id) {
                const response = await getAds(businessOwner.id);
                if (response.success && response.data.ads) {
                    // Convert database ads to campaign format
                    const campaigns = response.data.ads.map(ad => ({
                        title: ad.title,
                        description: ad.description,
                        countriesSelected: ad.countries || [],
                        audienceSelected: ad.genders || [],
                        plan: ad.plan,
                        webURL: ad.redirect_link,
                        mediaFiles: ad.image_url ? [{ type: 'image', url: ad.image_url }] : 
                                   ad.video_url ? [{ type: 'video', url: ad.video_url }] : [],
                        startedAt: new Date(ad.upload_date).getTime(),
                        status: 'Active',
                        metrics: { 
                            views: ad.total_impressions || 0, 
                            clicks: ad.total_clicks || 0 
                        },
                        paymentData: { duration: ad.plan },
                        adId: ad.ad_id,
                        brandName: ad.brand_name,
                        brandLogo: ad.brand_avatar_location
                    }));
                    setLaunchedCampaigns(campaigns);
                    console.log('Reloaded ads from database after campaign creation:', campaigns);
                }
            }
        } catch (error) {
            console.error('Failed to reload ads from database:', error);
        }
    };

    const handleCampaignData = (data) => {
        setCampaignData(data);
    };

    const handleDeleteAd = async (adId) => {
        try {
            const response = await deleteAd(adId);
            if (response.success && response.data.isDeleted) {
                // Remove the ad from the local state
                setLaunchedCampaigns(prev => prev.filter(campaign => (campaign.adId || campaign.id) !== adId));
                console.log('Ad deleted successfully from backend');
            } else {
                console.error('Failed to delete ad from backend:', response.error);
                alert('Failed to delete ad. Please try again.');
            }
        } catch (error) {
            console.error('Error deleting ad:', error);
            alert('Error deleting ad. Please try again.');
        }
    };

    // Route-like rendering
    if (currentView === 'campaign') {
        return <CampaignForm 
            onComplete={handleLaunchComplete} 
            onBack={handleBackToDashboard}
            onCampaignData={handleCampaignData}
            campaignData={campaignData}
            user={user}
        />;
    }
    if (currentView === 'profile') {
        return <Profile 
            user={user} 
            onUpdateUser={onUpdateUser}
            onBack={handleBackToDashboard}
        />;
    }

    return (
        <>
        <header className="flex items-center justify-between px-3 sm:px-6 h-14 sm:h-16 bg-[#15202b] border-b border-[#38444d] text-white font-sans">
            {/* Left: Logo button */}
            <button
                onClick={handleReload}
                className="flex items-center gap-1 sm:gap-2 font-bold text-xl sm:text-2xl tracking-wide text-[#1da1f2] bg-transparent border-none outline-none cursor-pointer"
                style={{ padding: 0 }}
            >
                <span className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center overflow-hidden">
                    <img src={Logo} alt="Logo" className="w-full h-full object-contain" />
                </span>
                <span className="text-white text-lg sm:text-xl font-bold">ADS</span>
            </button>

            {/* Right: Create Campaign + Help + User Dropdown */}
            <div className="flex items-center gap-2 sm:gap-6">
                <button
                    onClick={handleCreateCampaign}
                    className="text-white bg-[#1da1f2] hover:bg-[#1991da] transition text-xs sm:text-base font-medium px-2 sm:px-4 py-1.5 sm:py-2 rounded font-semibold border-none outline-none cursor-pointer"
                >
                    <span className="hidden sm:inline">Create Campaign</span>
                    <span className="sm:hidden">Create</span>
                </button>
                <button className="text-white hover:text-[#1da1f2] transition text-xs sm:text-base font-medium bg-transparent border-none outline-none cursor-pointer hidden sm:block">
                    Help?
                </button>
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setDropdownOpen((open) => !open)}
                        className="flex items-center gap-1 sm:gap-2 text-white hover:text-[#1da1f2] transition text-xs sm:text-base font-medium bg-transparent border-none outline-none cursor-pointer"
                    >
                        <span className="hidden sm:inline">{user?.brandName || "brand"}</span>
                        <span className="sm:hidden">Menu</span>
                        <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                    {dropdownOpen && (
                        <div className="absolute right-0 mt-2 w-36 sm:w-44 bg-[#22303c] border border-[#38444d] rounded shadow-lg z-10">
                            <button 
                                onClick={() => { setCurrentView('profile'); setDropdownOpen(false); }} 
                                className="w-full text-left px-3 sm:px-4 py-2 text-white hover:bg-[#1a2733] transition text-sm">
                                Profile
                            </button>
                            <button 
                                onClick={() => { setCurrentView('logout'); setDropdownOpen(false); }} 
                                className="w-full text-left px-3 sm:px-4 py-2 text-white hover:bg-[#1a2733] transition text-sm">
                                Logout
                            </button>
                        </div>
                    )}
                </div>
                <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#1da1f2] overflow-hidden flex items-center justify-center text-white font-bold text-sm sm:text-base">
                    {user?.logo ? (
                        <img 
                            src={user.logo} 
                            alt="Brand Logo" 
                            className="w-full h-full object-cover" 
                        />
                    ) : (
                        <span className="text-sm sm:text-lg">
                            {user?.name ? user.name[0].toUpperCase() : "B"}
                        </span>
                    )}
                </div>
            </div>
        </header>

        <main className="p-3 sm:p-6 bg-[#0f1419] min-h-[calc(100vh-56px)] sm:min-h-[calc(100vh-64px)]">
            <div className="max-w-7xl mx-auto">
                {isLoadingAds ? (
                    <div className="text-center text-gray-400 py-8 sm:py-16">
                        <div className="inline-block animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-[#1da1f2]"></div>
                        <p className="mt-4 text-sm sm:text-base">Loading campaigns...</p>
                    </div>
                ) : launchedCampaigns.length === 0 ? (
                    <div className="text-center text-gray-400 py-8 sm:py-16 border border-dashed border-[#2a2a2a] rounded-xl mx-4 sm:mx-0">
                        <p className="text-sm sm:text-base px-4">No campaigns launched yet. Click "Create Campaign" to get started.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {launchedCampaigns.map((c, idx) => (
                            <AdCard key={c.adId || idx} campaign={c} user={user} onDelete={handleDeleteAd} />
                        ))}
                    </div>
                )}
            </div>
        </main>

        {/* Logout Modal */}
        {currentView === 'logout' && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50 transition-opacity duration-300 p-4">
                <div className="bg-[#141821] p-4 sm:p-8 rounded-2xl w-full max-w-sm shadow-[0_0_25px_rgba(37,117,252,0.4)] text-center transform transition-all duration-300 scale-95 hover:scale-100">
                    <h1 className="text-base sm:text-lg font-semibold mb-2 text-white">Logout</h1>
                    <p className="text-xs sm:text-sm text-gray-400 mb-6">Are you sure you want to logout?</p>
                    <div className="flex gap-3 sm:gap-4 justify-center">
                        <button 
                            onClick={() => { setCurrentView(null); onLogout?.(); setLaunchedCampaigns([]); }}
                            className="px-3 sm:px-4 py-2 bg-red-500 hover:bg-red-600 transition rounded-lg font-medium text-white text-sm sm:text-base">
                            Confirm
                        </button>
                        <button 
                            onClick={() => setCurrentView(null)}
                            className="px-3 sm:px-4 py-2 bg-gray-700 hover:bg-gray-600 transition rounded-lg font-medium text-white text-sm sm:text-base">
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        )}
        </>
    );
}

export default Header;
