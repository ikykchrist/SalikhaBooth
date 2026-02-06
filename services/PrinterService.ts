/**
 * Triggers the RawBT Android Service via Intent URI scheme.
 * This does not use standard Web APIs but relies on the RawBT app installed on the device.
 */
export const printViaRawBT = (base64String: string) => {
  try {
    // 1. Strip the header
    const cleanBase64 = base64String.replace(/^data:image\/(png|jpg|jpeg);base64,/, "");
    
    // 2. Construct the Intent URL
    // rawbt:base64,DATA
    const intentUrl = `rawbt:base64,${cleanBase64}`;

    // 3. Create a hidden anchor and click it
    const link = document.createElement('a');
    link.href = intentUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    
    // 4. Cleanup
    setTimeout(() => {
      document.body.removeChild(link);
    }, 1000);

  } catch (error) {
    console.error("Failed to trigger print intent:", error);
  }
};