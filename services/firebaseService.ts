import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDlntM40E1StD87-CVBkODzydEFq-bjlFM",
  authDomain: "salikhabooth.firebaseapp.com",
  projectId: "salikhabooth",
  storageBucket: "salikhabooth.firebasestorage.app",
  messagingSenderId: "1004271996003",
  appId: "1:1004271996003:web:317d3fc98c70bb8a3cbc56",
  measurementId: "G-B089GB7ZHH"
};

// Initialize Firebase
let app;
let storage: any = null;

try {
  app = initializeApp(firebaseConfig);
  storage = getStorage(app);
} catch (error) {
  console.error("Firebase initialization error:", error);
}

export const uploadPhotoStrip = async (base64Image: string): Promise<string> => {
  if (!storage) {
    console.warn("Firebase storage not initialized due to previous errors. Using mock.");
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    return "https://picsum.photos/400/800"; 
  }

  try {
    const filename = `strips/strip_${Date.now()}.png`;
    const storageRef = ref(storage, filename);
    
    // Upload the base64 string
    await uploadString(storageRef, base64Image, 'data_url');
    
    // Get URL
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (error) {
    console.error("Upload failed:", error);
    throw error;
  }
};