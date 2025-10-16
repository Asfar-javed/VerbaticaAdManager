import { Heading4 } from "lucide-react";
import React from "react";

const MobilePreviewPanel = ({
  title,
  description,
  mediaPreview,
  mediaType,
  cropPosition = 50,
  brandName = "Your Brand",
  brandLogo = null,
}) => {
  return (
    <div className="w-[360px] bg-[#141821] border-l border-[#2a2a2a] p-4 overflow-y-auto">
      <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
        <svg
          className="w-4 h-4 text-[#1da1f2]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
        Mobile Preview
      </h3>

      {/* Device frame */}
      <div className="mx-auto w-[300px] h-[560px] bg-[#0a0a0a] rounded-[2.2rem] p-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)] relative">
        {/* Side buttons */}
        <div className="absolute -left-1 top-16 w-1 h-12 bg-[#2a2a2a] rounded-r-full"></div>
        <div className="absolute -right-1 top-24 w-1 h-20 bg-[#2a2a2a] rounded-l-full"></div>

        <div className="bg-white rounded-[1.8rem] overflow-hidden relative h-full flex flex-col">
          {/* Notch */}
          <div className="absolute left-1/2 -translate-x-1/2 top-0 w-40 h-5 bg-[#0a0a0a] rounded-b-2xl z-10"></div>

          {/* Status bar */}
          <div className="bg-white px-5 pt-6 pb-2 flex items-center justify-between text-black text-xs font-semibold border-b border-gray-100">
            <div className="flex items-center gap-1">
              <div className="w-1 h-1 bg-black rounded-full"></div>
              <div className="w-1 h-1 bg-black rounded-full"></div>
              <div className="w-1 h-1 bg-black rounded-full"></div>
            </div>
            <div className="font-bold">9:41</div>
            <div className="flex items-center gap-1">
              <div className="w-6 h-3 border border-black rounded-sm">
                <div className="w-4 h-2 bg-black rounded-sm m-0.5"></div>
              </div>
            </div>
          </div>

          <div className="bg-white flex-1 flex flex-col">
            <div className="flex items-center gap-3 p-3 border-b border-gray-100">
              <div className="w-9 h-9 bg-[#1da1f2] rounded-full flex items-center justify-center overflow-hidden">
                {brandLogo ? (
                  <img 
                    src={brandLogo} 
                    alt="Brand Logo" 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <span className="text-white font-bold text-xs">
                    {brandName ? brandName[0].toUpperCase() : "B"}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <div className="font-bold text-black text-sm">{brandName}</div>
              </div>
            </div>

            <div className="px-3 py-2">
              {title ? (
                <h4 className="font-bold text-black text-sm leading-tight">
                  {title}
                </h4>
              ) : (
                <h4 className="font-bold text-black text-sm leading-tight">
                  Your Ad Title
                </h4>
              )}
            </div>

            <div className="px-3 py-2 h-20 overflow-hidden">
              {description ? (
                <p className="text-black text-sm leading-relaxed break-words whitespace-pre-wrap">
                  {description.length > 85 ? (
                    <>
                      {description.slice(0, 85)}
                      <span className="text-blue-500 cursor-pointer ml-1">
                        see more...
                      </span>
                    </>
                  ) : (
                    description
                  )}
                </p>
              ) : (
                <p className="text-gray-500 text-sm italic">
                  Your ad Description.
                </p>
              )}
            </div>

            <div className="w-full bg-black">
              <div className="relative w-full" style={{ aspectRatio: "16/9" }}>
                {mediaPreview &&
                  (mediaType === "image" ? (
                    <img
                      src={mediaPreview}
                      alt="Preview"
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ 
                        objectPosition: "center center",
                        objectFit: "cover"
                      }}
                    />
                  ) : (
                    <video
                      src={mediaPreview}
                      className="absolute inset-0 w-full h-full object-cover"
                      controls
                    />
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobilePreviewPanel;
