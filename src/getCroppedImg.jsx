// utils/getCroppedImg.js
export const getCroppedImg = (imageSrc, cropPixels) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      // Ensure we have valid crop dimensions
      const cropWidth = Math.round(cropPixels.width);
      const cropHeight = Math.round(cropPixels.height);
      const cropX = Math.round(cropPixels.x);
      const cropY = Math.round(cropPixels.y);

      // Set canvas size to exact crop dimensions
      canvas.width = cropWidth;
      canvas.height = cropHeight;

      // Enable image smoothing for better quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Draw the cropped portion of the image
      ctx.drawImage(
        image,
        cropX,
        cropY,
        cropWidth,
        cropHeight,
        0,
        0,
        cropWidth,
        cropHeight
      );

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("Canvas is empty"));
          return;
        }
        // Convert blob to base64 data URL
        const reader = new FileReader();
        reader.onload = () => {
          resolve(reader.result); // Returns data:image/jpeg;base64,/9j/4AAQ...
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      }, "image/jpeg", 0.95); // Higher quality
    };
    image.onerror = (error) => reject(error);
  });
};
