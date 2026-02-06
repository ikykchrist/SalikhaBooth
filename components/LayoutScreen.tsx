import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { LayoutType } from '../types';

const LayoutScreen: React.FC = () => {
  const navigate = useNavigate();
  const setLayout = useStore((state) => state.setLayout);

  const handleSelect = (layout: LayoutType) => {
    setLayout(layout);
    navigate('/capture');
  };

  const layouts = [
    { id: 1, label: 'Single Shot', count: 1 },
    { id: 2, label: 'Double Feature', count: 2 },
    { id: 3, label: 'Triple Strip', count: 3 },
  ];

  return (
    <motion.div
      className="h-screen w-full bg-pearl flex flex-col relative overflow-hidden p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="text-center mt-8 mb-8 z-10">
        <h2 className="font-serif text-4xl text-charcoal mb-2">Select Layout</h2>
        <p className="font-sans text-charcoal/60 uppercase tracking-widest text-xs">Tap to choose</p>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center gap-6 z-10 w-full max-w-md mx-auto">
        {layouts.map((item) => (
          <motion.button
            key={item.id}
            onClick={() => handleSelect(item.id as LayoutType)}
            whileTap={{ scale: 0.98 }}
            className="group w-full bg-white border border-gray-200 shadow-sm p-4 flex items-center justify-between rounded-lg hover:border-dark-red transition-all"
          >
            <div className="text-left pl-4">
               <span className="block font-serif text-2xl text-charcoal group-hover:text-dark-red transition-colors">
                  {item.label}
               </span>
               <span className="text-xs font-sans text-gray-400 uppercase tracking-wider">
                  {item.count} Photo{item.count > 1 ? 's' : ''}
               </span>
            </div>

            {/* Visual Representation (Mini) */}
            <div className="h-20 w-12 bg-gray-50 border border-gray-100 flex flex-col gap-1 p-1 justify-center">
              {Array.from({ length: item.count }).map((_, idx) => (
                <div 
                  key={idx} 
                  className="w-full bg-gray-200 flex-1 border border-dashed border-gray-300"
                />
              ))}
            </div>
          </motion.button>
        ))}
      </div>
      
      {/* Back Button */}
      <div className="pb-8 text-center">
        <button 
          onClick={() => navigate('/')}
          className="px-6 py-3 text-charcoal/40 hover:text-dark-red font-sans text-xs tracking-widest uppercase border border-transparent hover:border-dark-red/10 rounded"
        >
          Cancel
        </button>
      </div>

    </motion.div>
  );
};

export default LayoutScreen;