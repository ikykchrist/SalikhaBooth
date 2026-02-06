import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { useStore } from '../store/useStore';
import { stitchPhotos, ditherImage } from '../utils/ImageProcessor';
import { printViaRawBT } from '../services/PrinterService';
// Switch to Cloudinary Service
import { uploadPhotoStrip } from '../services/cloudinaryService';

const ReviewScreen: React.FC = () => {
  const navigate = useNavigate();
  const { photos, overlays, layout, printerWidth, layoutConfig, isPrinting, setIsPrinting, isUploading, setIsUploading, qrUrl, setQrUrl } = useStore();
  
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);

  // Generate Stitched Preview on Mount
  useEffect(() => {
    if (photos.length === 0) {
        navigate('/');
        return;
    }

    const generatePreview = async () => {
      try {
        const stitched = await stitchPhotos({ 
          photos, 
          overlay: overlays[layout], 
          printerWidth, 
          layoutCount: layout,
          config: layoutConfig 
        });
        setPreviewSrc(stitched);
      } catch (e) {
        console.error("Stitching failed", e);
      }
    };

    generatePreview();
  }, [photos, overlays, layout, printerWidth, layoutConfig, navigate]);

  const handleReshoot = () => {
    navigate('/');
  };

  const handleNext = () => {
    navigate('/');
  };

  const handlePrint = async () => {
    if (!previewSrc || isPrinting) return;

    setIsPrinting(true);
    setIsUploading(true);

    try {
      // 1. Dithering & Printing (Local Hardware)
      const ditheredBase64 = await ditherImage(previewSrc);
      printViaRawBT(ditheredBase64);

      // 2. Uploading (Cloud)
      const downloadUrl = await uploadPhotoStrip(previewSrc);
      setQrUrl(downloadUrl);
      
    } catch (error) {
      console.error("Process failed:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsPrinting(false);
      setIsUploading(false);
    }
  };

  return (
    <motion.div
      className="h-screen w-full bg-pearl text-charcoal flex flex-col relative overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 1. Header (Fixed Top) */}
      <div className="w-full text-center py-4 md:py-6 bg-white border-b border-gray-100 z-20 shadow-sm shrink-0">
        <h1 className="font-serif text-2xl md:text-3xl text-dark-red tracking-wider uppercase">Salikha Studio</h1>
      </div>

      {/* 2. Preview Area (Flex Grow) */}
      <div className="flex-1 w-full flex items-center justify-center p-4 bg-gray-50 overflow-hidden relative">
        <div className="absolute inset-0 opacity-5 pattern-dots" /> {/* Optional background texture */}
        
        {previewSrc ? (
          <motion.img 
            src={previewSrc} 
            alt="Strip Preview" 
            className="max-h-full w-auto shadow-2xl border border-white"
            style={{ maxHeight: 'calc(100vh - 200px)' }} // Ensure space for header/footer
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
          />
        ) : (
          <div className="flex flex-col items-center gap-4">
             <div className="w-8 h-8 border-2 border-dark-red border-t-transparent rounded-full animate-spin" />
             <p className="font-sans text-xs tracking-widest text-charcoal/50">PROCESSING...</p>
          </div>
        )}
      </div>

      {/* 3. Footer Controls (Fixed Bottom) */}
      <div className="w-full bg-white border-t border-gray-100 p-4 md:p-6 z-30 shrink-0">
        <div className="max-w-xl mx-auto flex items-center gap-4">
          
          {/* Reshoot (Secondary) */}
          <button
            onClick={handleReshoot}
            disabled={isPrinting}
            className="flex-1 py-4 border border-gray-200 text-charcoal font-sans text-sm md:text-base font-medium tracking-widest uppercase hover:bg-gray-50 hover:text-dark-red transition-colors disabled:opacity-50 rounded"
          >
            Reshoot
          </button>

          {/* Print (Primary - Larger) */}
          <button
            onClick={handlePrint}
            disabled={isPrinting || isUploading}
            className="flex-[2] py-4 bg-dark-red text-white font-sans text-base md:text-lg font-semibold tracking-widest uppercase shadow-lg hover:bg-[#600015] disabled:opacity-50 transition-colors rounded"
          >
            {isPrinting ? "Printing..." : "Print"}
          </button>

        </div>
      </div>

      {/* Printing / QR Modal Overlay */}
      <AnimatePresence>
        {(isPrinting || qrUrl) && (
          <motion.div 
            className="absolute inset-0 bg-white/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {isUploading && !qrUrl ? (
              <div className="text-center space-y-6">
                 <div className="w-16 h-16 border-4 border-dark-red border-t-transparent rounded-full animate-spin mx-auto"/>
                 <h3 className="font-serif text-3xl text-dark-red">Printing...</h3>
                 <p className="font-sans text-charcoal/60">Please wait while we prepare your keepsake.</p>
              </div>
            ) : qrUrl ? (
              <motion.div 
                className="text-center space-y-6 flex flex-col items-center w-full max-w-md"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <h3 className="font-serif text-3xl text-dark-red">Your Digital Copy</h3>
                
                <div className="p-4 bg-white shadow-xl rounded-xl border border-gray-100 w-full flex justify-center">
                  <QRCodeSVG value={qrUrl} size={200} fgColor="#2D2D2D" />
                </div>
                
                <p className="font-sans text-xs tracking-wide text-gray-500">Scan to download your photo strip</p>
                
                <button 
                  onClick={handleNext}
                  className="w-full mt-4 px-8 py-4 bg-charcoal text-white font-sans text-sm tracking-widest uppercase hover:bg-black transition-colors rounded shadow-lg"
                >
                  Finish Session
                </button>
              </motion.div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};

export default ReviewScreen;