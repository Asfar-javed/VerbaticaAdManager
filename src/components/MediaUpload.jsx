import React, { useState, useRef } from "react";
import Cropper from "react-easy-crop";
import { getCroppedImg } from "../getCroppedImg";

const MediaUpload = ({ onMediaChange, onClearMedia, mediaPreview, mediaType, onVideoError }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const [originalImage, setOriginalImage] = useState(null);
  const [videoError, setVideoError] = useState("");
  const fileInputRef = useRef(null);

  const handleMediaUpload = (file) => {
    if (file) {
      const mediaType = file.type.startsWith("image/") ? "image" : "video";
      
      // Check video duration if it's a video
      if (mediaType === "video") {
        const video = document.createElement('video');
        video.preload = 'metadata';
        
        video.onloadedmetadata = () => {
          window.URL.revokeObjectURL(video.src);
          const duration = video.duration;
          
          if (duration > 30) {
            // Show error message in the upload area
            const errorMessage = "Video duration must be 30 seconds or less. Please select a shorter video.";
            setVideoError(errorMessage);
            onVideoError?.(errorMessage);
            return;
          }
          
          // Clear any previous error and process video if duration is valid
          setVideoError("");
          onVideoError?.("");
          processMediaFile(file, mediaType);
        };
        
        video.onerror = () => {
          window.URL.revokeObjectURL(video.src);
          const errorMessage = "Error loading video. Please try a different file.";
          setVideoError(errorMessage);
          onVideoError?.(errorMessage);
        };
        
        video.src = URL.createObjectURL(file);
      } else {
        // Clear any previous error for images
        setVideoError("");
        onVideoError?.("");
        processMediaFile(file, mediaType);
      }
    }
  };

  const processMediaFile = (file, mediaType) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target.result;
      
      // Store original image for cropping
      setOriginalImage(imageData);
      
      if (mediaType === "image") {
        // Show cropper for images
        setShowCropper(true);
        onMediaChange({
          file,
          preview: imageData,
          type: mediaType,
        });
      } else {
        // For videos, don't show cropper
        setShowCropper(false);
        onMediaChange({
          file,
          preview: imageData,
          type: mediaType,
        });
      }
      
      // Reset crop settings for new image
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
    };
    reader.readAsDataURL(file);
    
    // Reset file input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length) handleMediaUpload(files[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length) handleMediaUpload(files[0]);
  };

  const handleConfirmCrop = async () => {
    if (croppedAreaPixels && originalImage) {
      try {
        // Debug: Log crop coordinates
        
        const croppedImage = await getCroppedImg(originalImage, croppedAreaPixels);
        onMediaChange({
          file: null, // Keep original file reference
          preview: croppedImage,
          type: "image",
        });
        // Hide cropper after successful crop
        setShowCropper(false);
      } catch (error) {
        console.error("Error cropping image:", error);
        alert("Error cropping image. Please try again.");
      }
    } else {
      alert("Please select a crop area first.");
    }
  };

  const handleClearMediaInternal = () => {
    setShowCropper(false);
    setOriginalImage(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setVideoError("");
    onVideoError?.("");
    onClearMedia();
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <label className="block text-sm font-medium">Media</label>
        {mediaPreview && (
          <button
            type="button"
            onClick={handleClearMediaInternal}
            className="text-red-400 hover:text-red-300 text-sm font-medium"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          isDragOver
            ? "border-[#3095d9] bg-[#3095d9]/10 scale-[1.02]"
            : "border-[#2a2a2a] hover:border-[#3095d9] hover:bg-[#3095d9]/5"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center">
          <svg
            className="w-16 h-16 mx-auto text-gray-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          <h3 className="text-lg font-medium mb-2">Upload Media</h3>
          <p className="text-gray-400 mb-4">
            Drag and drop file here, or
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-2 bg-[#3095d9] text-white rounded-lg hover:bg-[#2580c7] transition font-medium"
          >
            Browse Files
          </button>
          <p className="text-sm text-gray-500 mt-3">
            Supports one image or one video up to 10MB. Videos must be 30 seconds or less. 16:9 crop for images.
          </p>
        </div>
      </div>

      {/* Video Error Message */}
      {videoError && (
        <div className="mt-4 p-3 bg-red-900/20 border border-red-500/50 rounded-lg">
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 text-red-400 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-red-400 text-sm">{videoError}</p>
          </div>
        </div>
      )}
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Image Cropper */}
      {mediaType === "image" && showCropper && originalImage && (
        <div className="mt-4">
          <div className="relative w-full h-[300px] bg-black rounded-lg overflow-hidden">
            <Cropper
              image={originalImage}
              crop={crop}
              zoom={zoom}
              aspect={16/9} // 16:9 aspect ratio
              cropShape="rect" // Rectangular crop shape
              showGrid={true}
              onCropChange={setCrop}
              onZoomChange={setZoom}
          onCropComplete={(croppedArea, croppedAreaPixels) => {
            setCroppedAreaPixels(croppedAreaPixels);
          }}
            />
          </div>
          
          {/* Crop Controls */}
          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setCrop({ x: 0, y: 0 });
                setZoom(1);
              }}
              className="px-4 py-2 text-gray-300 border border-gray-600 rounded-lg hover:bg-gray-800 transition"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleConfirmCrop}
              className="px-6 py-2 bg-[#3095d9] text-white rounded-lg hover:bg-[#2580c7] transition font-medium"
            >
              Confirm Crop
            </button>
          </div>
        </div>
      )}

      {/* Image Preview (after cropping) */}
      {mediaType === "image" && mediaPreview && !showCropper && (
        <div className="mt-4">
          <div className="relative w-full bg-black rounded-lg overflow-hidden">
            <img
              src={mediaPreview}
              alt="Cropped preview"
              className="w-full h-auto max-h-[300px] object-cover"
            />
          </div>
          <div className="mt-2 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setShowCropper(true);
                setCrop({ x: 0, y: 0 });
                setZoom(1);
                setCroppedAreaPixels(null);
              }}
              className="px-4 py-2 text-[#3095d9] border border-[#3095d9] rounded-lg hover:bg-[#3095d9] hover:text-white transition"
            >
              Re-crop Image
            </button>
          </div>
        </div>
      )}

      {/* Video Preview */}
      {mediaType === "video" && mediaPreview && (
        <div className="mt-4">
          <div className="relative w-full bg-black rounded-lg overflow-hidden">
            <video
              src={mediaPreview}
              className="w-full h-auto max-h-[300px] object-cover"
              controls
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaUpload;
