import React from 'react';

const CampaignStats = ({ mediaType, mediaFiles, plan, geographyText, audienceText }) => {
  return (
    <div className="mt-6 bg-[#0f1419] rounded-xl p-4 border border-[#2a2a2a]">
      <h4 className="font-semibold mb-3 flex items-center gap-2">
        <svg className="w-4 h-4 text-[#1da1f2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Campaign Stats
      </h4>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-400">Media Type:</span>
          <span className="font-medium">{mediaType ? mediaType[0].toUpperCase()+mediaType.slice(1) : 'None'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Media Count:</span>
          <span className="font-medium">{mediaFiles?.length ? mediaFiles.length : (mediaType ? 1 : 0)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Plan:</span>
          <span className="font-medium">{plan || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Geography:</span>
          <span className="font-medium truncate max-w-[200px] text-right">{geographyText}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Audience:</span>
          <span className="font-medium">{audienceText}</span>
        </div>
      </div>
    </div>
  );
};

export default CampaignStats;


