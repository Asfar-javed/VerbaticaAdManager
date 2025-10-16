import React from 'react';

const SummaryPreview = ({ paymentData, campaignData }) => {
  const geo = (campaignData.countriesSelected?.length ?? 0) === 0 ? 'All countries' : campaignData.countriesSelected.slice(0,3).join(', ') + ((campaignData.countriesSelected?.length||0) > 3 ? ` +${campaignData.countriesSelected.length-3}` : '');
  const aud = (campaignData.audienceSelected?.length ?? 0) === 0 ? 'Both' : (campaignData.audienceSelected[0] === 'male' ? 'Male' : 'Female');

  return (
    <div className="w-96 bg-[#0f1419] border-l border-[#2a2a2a] p-6">
      <h3 className="text-lg font-semibold mb-6">Order Summary</h3>
      <div className="space-y-4">
        <div className="flex justify-between">
          <span className="text-gray-400">Plan</span>
          <span className="font-medium">{campaignData?.plan || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Geography</span>
          <span className="font-medium truncate max-w-[160px] text-right">{geo}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Audience</span>
          <span className="font-medium">{aud}</span>
        </div>
        {campaignData?.charge && (
          <div className="flex justify-between">
            <span className="text-gray-400">Charge</span>
            <span className="font-medium">${campaignData.charge.toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryPreview;


