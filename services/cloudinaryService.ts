/**
 * Uploads the base64 image to Cloudinary using an unsigned upload preset.
 * 
 * SETUP INSTRUCTIONS:
 * 1. Create a Cloudinary account (https://cloudinary.com/).
 * 2. Go to Settings > Upload > Upload presets.
 * 3. Click "Add upload preset".
 * 4. Set "Signing Mode" to "Unsigned".
 * 5. Copy your "Cloud name" (from Dashboard) and the "Upload preset name" and paste them below.
 */

const CLOUD_NAME: string = "dmu5nogug"; 
const UPLOAD_PRESET: string = "salikhastudio"; 

export const uploadPhotoStrip = async (base64Image: string): Promise<string> => {
  // Check against generic placeholders to ensure user has configured them.
  // If the values are the generic placeholders, we return a mock.
  if (CLOUD_NAME === "dmu5nogug" || UPLOAD_PRESET === "salikhastudio") {
    console.warn("Cloudinary credentials missing. Please configure services/cloudinaryService.ts. Returning mock URL.");
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2000));

  }

  const formData = new FormData();
  formData.append("file", base64Image);
  formData.append("upload_preset", UPLOAD_PRESET);
  
  // Optional: Organize into a folder
  formData.append("folder", "salikha-booth-strips");

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(`Upload failed: ${err.error?.message || response.statusText}`);
    }

    const data = await response.json();
    
    // Return the secure HTTPS URL for the QR code
    return data.secure_url;
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    throw error;
  }
};