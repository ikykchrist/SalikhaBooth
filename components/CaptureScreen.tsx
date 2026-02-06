import React, { useState, useEffect, useCallback, useRef } from 'react';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

const CaptureScreen: React.FC = () => {
  const navigate = useNavigate();
  const webcamRef = useRef<Webcam>(null);
  
  // Get layout and specific overlay from store
  const { photos, addPhoto, countdownDuration, layout, overlays } = useStore();
  const activeOverlay = overlays[layout];
  
  // timeLeft: null = waiting to start, >0 = counting down, 0 = capture
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);

  // 1. Navigation Check: If layout limit reached, go to review
  useEffect(() => {
    if (photos.length >= layout) {
      const t = setTimeout(() => navigate('/review'), 800);
      return () => clearTimeout(t);
    }
  }, [photos, layout, navigate]);

  // 2. Capture Action
  const handleCapture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setIsFlashing(true);
        addPhoto(imageSrc);
        // Turn off flash shortly after
        setTimeout(() => setIsFlashing(false), 150);
      }
    }
    // Reset timer to null to trigger the cycle for the next photo
    setTimeLeft(null);
  }, [addPhoto]);

  // 3. Cycle Starter
  useEffect(() => {
    if (photos.length < layout && timeLeft === null) {
      const delay = setTimeout(() => {
        setTimeLeft(countdownDuration);
      }, 1000);
      return () => clearTimeout(delay);
    }
  }, [photos.length, layout, timeLeft, countdownDuration]);

  // 4. Countdown Ticker
  useEffect(() => {
    if (timeLeft !== null) {
      if (timeLeft > 0) {
        const timerId = setTimeout(() => {
          setTimeLeft(prev => (prev !== null ? prev - 1 : null));
        }, 1000);
        return () => clearTimeout(timerId);
      } else {
        handleCapture();
      }
    }
  }, [timeLeft, handleCapture]);

  return (
    <motion.div
      className="h-screen w-full bg-black relative overflow-hidden flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 
         Camera Feed 
         We force the webcam to fill the screen, but we will obscure parts of it
         to show the user the 4:3 Landscape crop that will actually appear on the strip.
      */}
      <Webcam
        ref={webcamRef}
        audio={false}
        mirrored={true}
        screenshotFormat="image/jpeg"
        videoConstraints={{
          facingMode: "user",
          width: 1280,
          height: 720, // Request landscape
        }}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* 
        The Mask / Crop Guide 
        This is a dark overlay with a "hole" in the center.
        The aspect-ratio is 4/3.
      */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {/* Top Dark Bar */}
        <div className="absolute top-0 left-0 right-0 bg-black/60 h-[calc(50%-37.5vw*0.75)]" />
        {/* Bottom Dark Bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 h-[calc(50%-37.5vw*0.75)]" />
        
        {/* Side Bars (for very wide screens) - usually mobile is narrow so these might be 0 */}
        <div className="absolute top-0 bottom-0 left-0 bg-black/60 w-[12.5%]" />
        <div className="absolute top-0 bottom-0 right-0 bg-black/60 w-[12.5%]" />
        
        {/* 
          The Center "Clear" Window 
          This visually represents the 4:3 area.
          Calculation: On a mobile screen (portrait), the width is constrained.
          Let's use a centered container approach for cleaner CSS.
        */}
      </div>

      {/* 
        Alternative Mask Implementation using a centralized box
        This sits ON TOP of the previous dark bars to ensure the center is clean 
        and borders are distinct.
      */}
      <div className="relative z-20 w-[90vw] aspect-[4/3] border-2 border-white/50 shadow-[0_0_0_100vh_rgba(0,0,0,0.6)]">
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-white"/>
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-white"/>
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-white"/>
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-white"/>
      </div>


      {/* Overlay Image (If exists, show it lightly over the crop area) */}
      {/* Note: Overlay is for the full strip, but sometimes people want a live frame. 
          For a strip layout, showing the static overlay over the camera is confusing 
          because the overlay is vertical (tall) and camera is horizontal (wide). 
          We hide it here unless specifically requested. */}
      
      {/* Photo Count Indicators */}
      <div className="absolute top-8 left-0 right-0 z-30 flex justify-center gap-3">
        {Array.from({ length: layout }).map((_, i) => {
          const idx = i + 1;
          const isTaken = photos.length >= idx;
          const isCurrent = photos.length + 1 === idx;
          return (
            <div 
              key={idx}
              className={`
                w-4 h-4 rounded-full border-2 border-white transition-all duration-300
                ${isTaken ? 'bg-dark-red border-dark-red' : isCurrent ? 'bg-white animate-pulse' : 'bg-transparent/30'}
              `}
            />
          );
        })}
      </div>

      {/* Text Instructions */}
      <div className="absolute bottom-20 z-30 text-center w-full">
         <p className="font-serif text-white/80 tracking-widest text-lg drop-shadow-md">
            {timeLeft === null ? "Get Ready..." : "Pose!"}
         </p>
      </div>

      {/* Countdown Overlay */}
      <AnimatePresence>
        {timeLeft !== null && timeLeft > 0 && (
          <motion.div
            key={timeLeft}
            className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="font-serif text-[10rem] text-white drop-shadow-2xl">
              {timeLeft}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flash Effect */}
      {isFlashing && (
        <div className="absolute inset-0 bg-white z-50" />
      )}
    </motion.div>
  );
};

export default CaptureScreen;