import React, { useMemo, useState, useRef, useEffect } from 'react';

const formatNumber = (n) => {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
};

const daysRemaining = (startMs, durationDays, currentTime = Date.now()) => {
  if (!startMs || !durationDays || durationDays <= 0) return null;
  const end = startMs + durationDays * 24 * 60 * 60 * 1000;
  const diff = end - currentTime;
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
};

const AdCard = ({ campaign, user, onDelete }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const menuRef = useRef(null);
  
  const startedAt = useMemo(() => campaign.startedAt || Date.now(), [campaign.startedAt]);
  const durationDays = Number(campaign.paymentData?.duration || campaign.duration || 0);
  const remaining = useMemo(() => daysRemaining(startedAt, durationDays, currentTime), [startedAt, durationDays, currentTime]);
  const impressions = campaign.metrics?.views ?? 0;
  const clicks = campaign.metrics?.clicks ?? 0;
  const status = campaign.status || (remaining && remaining > 0 ? 'Active' : 'Completed');
  const firstMedia = campaign.mediaFiles?.[0] || campaign.media;
  const audience = (campaign.audienceSelected?.length ?? 0) === 0 ? 'Both' : (campaign.audienceSelected[0] === 'male' ? 'Male' : 'Female');
  const countries = (campaign.countriesSelected?.length ?? 0) === 0 ? 'All countries' : campaign.countriesSelected.slice(0,3).join(', ') + ((campaign.countriesSelected?.length||0) > 3 ? ` +${campaign.countriesSelected.length-3}` : '');
  const showTimeline = useMemo(() => typeof remaining === 'number' && durationDays > 0 && remaining >= 0 && remaining <= durationDays, [remaining, durationDays]);
  const percentComplete = useMemo(() => {
    if (!showTimeline) return 0;
    const elapsed = durationDays - remaining;
    return Math.min(100, Math.max(0, Math.round((elapsed / durationDays) * 100)));
  }, [showTimeline, durationDays, remaining]);

  // Update time every minute to refresh remaining days and progress
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleWebsiteClick = () => {
    if (campaign.webURL) {
      window.open(campaign.webURL, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(campaign.adId || campaign.id);
    }
    setShowMenu(false);
  };

  return (
    <div 
      className="bg-gradient-to-br from-[#1a1a1a] to-[#0f1419] border border-[#2a2a2a] rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl hover:shadow-[0_20px_40px_rgba(48,149,217,0.2)] transition-all duration-300 group hover:scale-[1.02] hover:border-[#3095d9]/30"
    >
      {/* Header with Brand Logo and Status */}
      <div className="p-3 sm:p-4 flex items-center justify-between bg-gradient-to-r from-[#1a1a1a] to-[#0f1419] relative">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-[#3095d9] to-[#1e7bb8] rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
            {user?.logo ? (
              <img 
                src={user.logo} 
                alt="Brand Logo" 
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover"
              />
            ) : (
              <span className="text-white font-bold text-sm sm:text-lg">B</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-white font-bold text-sm sm:text-base truncate">{campaign.title || 'Untitled Campaign'}</div>
            <div className="text-xs text-gray-400 truncate">{countries} • {audience}</div>
          </div>
        </div>
        
        {/* Three dots menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-white/10"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>
          
          {showMenu && (
            <div className="absolute right-0 top-8 w-32 bg-[#22303c] border border-[#38444d] rounded-lg shadow-lg z-10">
              <button
                onClick={handleDelete}
                className="w-full text-left px-3 py-2 text-red-400 hover:bg-red-500/10 transition text-sm flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>
        
        <div className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-medium shadow-lg flex-shrink-0 ${
          status === 'Waiting for approval' 
            ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border border-yellow-500/30' 
            : status === 'Completed' 
            ? 'bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-300 border border-gray-500/30' 
            : 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-300 border border-green-500/30'
        }`}>
          <span className="hidden sm:inline">{status}</span>
          <span className="sm:hidden">{status === 'Active' ? 'Live' : status === 'Waiting for approval' ? 'Pending' : 'Done'}</span>
        </div>
      </div>

      {/* Media Content */}
      {firstMedia && (
        <div className="bg-black relative overflow-hidden" style={{ aspectRatio: "16/9" }}>
          {firstMedia.type === 'video' ? (
            <video 
              src={firstMedia.url || firstMedia.preview} 
              className="w-full h-full object-cover" 
              controls 
              style={{ 
                objectPosition: "center center",
                objectFit: "cover"
              }}
            />
          ) : (
            <img 
              src={firstMedia.url || firstMedia.preview} 
              alt="Campaign" 
              className="w-full h-full object-cover" 
              style={{ 
                objectPosition: "center center",
                objectFit: "cover"
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
        </div>
      )}

      {/* Progress Timeline */}
      {showTimeline && (
        <div className="px-3 sm:px-4 py-2 sm:py-3 bg-[#0f1419]">
          <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden border border-[#2a2a2a] shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] transition-all duration-500" 
              style={{ width: percentComplete + '%' }}
            ></div>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
            <span className="font-medium">{percentComplete}% complete</span>
            <span className="font-medium">{remaining} days remaining</span>
          </div>
        </div>
      )}

      {/* Metrics and Plan */}
      <div className="p-3 sm:p-4 bg-gradient-to-r from-[#0f1419] to-[#1a1a1a]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-[#3095d9]/20 to-[#1e7bb8]/20 rounded-lg flex items-center justify-center">
                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-[#3095d9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <div>
                <div className="text-white font-bold text-xs sm:text-sm">{formatNumber(impressions)}</div>
                <div className="text-xs text-gray-400">Impressions</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-[#1e7bb8]/20 to-[#3095d9]/20 rounded-lg flex items-center justify-center">
                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-[#1e7bb8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div>
                <div className="text-white font-bold text-xs sm:text-sm">{formatNumber(clicks)}</div>
                <div className="text-xs text-gray-400">Clicks</div>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-white font-bold text-xs sm:text-sm">{campaign.plan || 'Basic'}</div>
            <div className="text-xs text-gray-400">Plan</div>
          </div>
        </div>
      </div>

      {/* Website Link Button */}
      {campaign.webURL && (
        <div className="px-3 sm:px-4 pb-3 sm:pb-4">
          <button
            onClick={handleWebsiteClick}
            className="w-full bg-gradient-to-r from-[#3095d9] to-[#1e7bb8] hover:from-[#2580c7] hover:to-[#15639c] text-white font-semibold py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg hover:shadow-[#3095d9]/25 flex items-center justify-center gap-2 group text-sm sm:text-base"
          >
            <svg 
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth="2" 
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" 
              />
            </svg>
            <span className="hidden sm:inline">Click me to go to the website</span>
            <span className="sm:hidden">Visit Website</span>
            <svg 
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth="2" 
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" 
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default AdCard;


