const MAX_IMAGE_WIDTH = 1280;
const JPEG_QUALITY = 0.75;

export default function compressImage(imageFile) {
  if (!imageFile || !imageFile.type || !imageFile.type.startsWith('image/')) {
    return Promise.reject(new Error('A valid image file is required'));
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(imageFile);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        if (!image.naturalWidth || !image.naturalHeight) {
          reject(new Error('Image has invalid dimensions'));
          return;
        }

        const scale = Math.min(1, MAX_IMAGE_WIDTH / image.naturalWidth);
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Unable to prepare image compression'));
          return;
        }

        context.fillStyle = '#fff';
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Unable to compress image'));
            return;
          }

          const baseName = imageFile.name.replace(/\.[^.]+$/, '') || 'complaint-photo';
          resolve(new File([blob], `${baseName}.jpg`, {
            type: 'image/jpeg',
            lastModified: imageFile.lastModified
          }));
        }, 'image/jpeg', JPEG_QUALITY);
      } catch (error) {
        reject(error);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Unable to read image file'));
    };
    image.src = objectUrl;
  });
}
