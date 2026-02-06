import { StitchOptions, LayoutConfig } from '../types';

/**
 * Calculates the exact dimensions for the layout.
 * Useful for both the stitcher and the Admin UI (to show specs).
 */
export const getLayoutSpecs = (printerWidth: number, layoutCount: number, config: LayoutConfig) => {
  const { sideMargin, topPadding, bottomPadding, gap } = config;
  
  const STRIP_WIDTH = printerWidth;
  const PHOTO_WIDTH = STRIP_WIDTH - (sideMargin * 2);
  // Standard 4:3 Aspect Ratio for photos (Landscape orientation on the strip)
  const PHOTO_HEIGHT = Math.floor(PHOTO_WIDTH * 0.75); 

  const contentHeight = (layoutCount * PHOTO_HEIGHT) + ((layoutCount - 1) * gap);
  const STRIP_HEIGHT = topPadding + contentHeight + bottomPadding;

  // Calculate Y positions for each photo
  const photoPositions = [];
  for (let i = 0; i < layoutCount; i++) {
    photoPositions.push({
      x: sideMargin,
      y: topPadding + (i * (PHOTO_HEIGHT + gap)),
      w: PHOTO_WIDTH,
      h: PHOTO_HEIGHT
    });
  }

  return {
    width: STRIP_WIDTH,
    height: STRIP_HEIGHT,
    photoWidth: PHOTO_WIDTH,
    photoHeight: PHOTO_HEIGHT,
    positions: photoPositions
  };
};

/**
 * Stitches photos into a vertical strip based on layout count and printer width.
 */
export const stitchPhotos = async ({ photos, overlay, printerWidth, layoutCount, config }: StitchOptions): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (photos.length === 0) {
      reject("No photos to stitch");
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject("Could not get 2D context");
      return;
    }

    // Get calculated specs
    const specs = getLayoutSpecs(printerWidth, layoutCount, config);

    canvas.width = specs.width;
    canvas.height = specs.height;

    // 1. Fill Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, specs.width, specs.height);

    // Helper to load image
    const loadImage = (src: string): Promise<HTMLImageElement> => {
      return new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = rej;
        img.src = src;
      });
    };

    const process = async () => {
      try {
        // 2. Draw Photos
        for (let i = 0; i < Math.min(photos.length, layoutCount); i++) {
          const img = await loadImage(photos[i]);
          
          // Center Crop Logic to fit the Landscape Slot
          // The source image is likely from webcam (4:3 or 16:9)
          const imgAspect = img.width / img.height;
          const targetAspect = specs.photoWidth / specs.photoHeight;
          
          let sx, sy, sWidth, sHeight;
          
          if (imgAspect > targetAspect) {
             // Image is wider than target
             sHeight = img.height;
             sWidth = img.height * targetAspect;
             sx = (img.width - sWidth) / 2;
             sy = 0;
          } else {
             // Image is taller than target
             sWidth = img.width;
             sHeight = img.width / targetAspect;
             sx = 0;
             sy = (img.height - sHeight) / 2;
          }

          const pos = specs.positions[i];
          ctx.drawImage(img, sx, sy, sWidth, sHeight, pos.x, pos.y, pos.w, pos.h);
        }

        // 3. Draw Overlay (if exists)
        if (overlay) {
          const overlayImg = await loadImage(overlay);
          // Draw overlay stretched to fit strip (Admin should provide correct size/ratio)
          ctx.drawImage(overlayImg, 0, 0, specs.width, specs.height);
        } else {
            // Fallback branding if no overlay
            ctx.fillStyle = '#800020';
            ctx.font = `bold ${Math.floor(specs.width / 10)}px "Playfair Display"`;
            ctx.textAlign = 'center';
            // Draw title at bottom
            ctx.fillText("SALIKHA", specs.width / 2, specs.height - (config.bottomPadding / 2));
        }

        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        reject(err);
      }
    };

    process();
  });
};

/**
 * Applies Floyd-Steinberg Dithering to a canvas or image data for thermal printing.
 */
export const ditherImage = async (base64Color: string): Promise<string> => {
   return new Promise((resolve) => {
     const img = new Image();
     img.onload = () => {
       const canvas = document.createElement('canvas');
       const ctx = canvas.getContext('2d');
       if (!ctx) return;

       canvas.width = img.width;
       canvas.height = img.height;
       ctx.drawImage(img, 0, 0);

       const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
       const data = imageData.data;
       const width = imageData.width;

       for (let y = 0; y < canvas.height; y++) {
         for (let x = 0; x < width; x++) {
           const idx = (y * width + x) * 4;
           const oldR = data[idx];
           const oldG = data[idx + 1];
           const oldB = data[idx + 2];
           
           const gray = (oldR * 0.299) + (oldG * 0.587) + (oldB * 0.114);
           const newColor = gray < 128 ? 0 : 255;
           
           data[idx] = newColor;
           data[idx + 1] = newColor;
           data[idx + 2] = newColor;
           
           const error = gray - newColor;

           const distribute = (ex: number, ey: number, factor: number) => {
             if (ex >= 0 && ex < width && ey >= 0 && ey < canvas.height) {
               const eIdx = (ey * width + ex) * 4;
               const currentGray = (data[eIdx] * 0.299) + (data[eIdx + 1] * 0.587) + (data[eIdx + 2] * 0.114);
               const corrected = currentGray + error * factor;
               data[eIdx] = corrected;
               data[eIdx + 1] = corrected;
               data[eIdx + 2] = corrected;
             }
           };

           distribute(x + 1, y, 7 / 16);
           distribute(x - 1, y + 1, 3 / 16);
           distribute(x, y + 1, 5 / 16);
           distribute(x + 1, y + 1, 1 / 16);
         }
       }

       ctx.putImageData(imageData, 0, 0);
       resolve(canvas.toDataURL('image/png'));
     };
     img.src = base64Color;
   });
};