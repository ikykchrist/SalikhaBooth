import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

const StartScreen: React.FC = () => {
  const navigate = useNavigate();
  const resetSession = useStore((state) => state.resetSession);
  const adminTapCounter = useRef(0);
  const lastTapTime = useRef(0);

  // Reset session on mount to ensure fresh state
  React.useEffect(() => {
    resetSession();
  }, [resetSession]);

  const handleStart = () => {
    // Navigate to Layout Selection first
    navigate('/layout');
  };

  const handleAdminTap = () => {
    const now = Date.now();
    if (now - lastTapTime.current < 500) {
      adminTapCounter.current += 1;
    } else {
      adminTapCounter.current = 1;
    }
    lastTapTime.current = now;

    if (adminTapCounter.current === 3) {
      // Triple tap to open admin
      navigate('/admin');
    }
  };

  return (
    <motion.div
      className="h-screen w-full bg-pearl flex flex-col items-center justify-between py-20 relative overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.8 } }}
    >
      {/* Hidden Admin Trigger */}
      <div 
        className="absolute top-0 left-0 w-24 h-24 z-50"
        onClick={handleAdminTap}
      />

      <div className="z-10 text-center mt-10">
        <motion.h1 
          className="font-serif text-6xl md:text-8xl text-charcoal tracking-widest uppercase leading-tight"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 1 }}
        >
          Salikha<br/>Studio
        </motion.h1>
        <motion.p 
          className="font-sans text-charcoal/50 text-sm md:text-base tracking-[0.3em] uppercase mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          Premium Photobooth Experience
        </motion.p>
      </div>

      <motion.div
        className="relative group cursor-pointer"
        onClick={handleStart}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
          <motion.div 
          className="w-56 h-56 md:w-72 md:h-72 rounded-full border border-dark-red/20 flex items-center justify-center bg-white shadow-2xl relative z-10"
          animate={{ 
            boxShadow: ["0px 0px 0px 0px rgba(128,0,32,0.1)", "0px 0px 30px 10px rgba(128,0,32,0.2)", "0px 0px 0px 0px rgba(128,0,32,0.1)"] 
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="font-serif text-dark-red text-2xl tracking-widest uppercase">Start</span>
          </motion.div>
          
          {/* Decorative ring */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] border border-dark-red/10 rounded-full" />
      </motion.div>

      <div className="h-10">
        {/* Spacer for bottom balance */}
      </div>
    </motion.div>
  );
};

export default StartScreen;