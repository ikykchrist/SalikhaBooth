import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { LayoutType } from '../types';
import { getLayoutSpecs } from '../utils/ImageProcessor';

const AdminPanel: React.FC = () => {
  const navigate = useNavigate();
  const { 
    overlays, 
    setOverlay, 
    countdownDuration, 
    setCountdownDuration, 
    printerWidth, 
    setPrinterWidth,
    layoutConfig,
    setLayoutConfig
  } = useStore();

  const [activeTab, setActiveTab] = useState<LayoutType>(3);

  // Calculate current specs to display to user
  const specs = useMemo(() => {
    return getLayoutSpecs(printerWidth, activeTab, layoutConfig);
  }, [printerWidth, activeTab, layoutConfig]);

  const handleFileChange = (layout: LayoutType, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOverlay(layout, reader.result as string);
        alert(`Overlay for ${layout}-Pic Layout Updated!`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfigChange = (key: keyof typeof layoutConfig, val: string) => {
    setLayoutConfig({ [key]: Number(val) });
  };

  return (
    <div className="min-h-screen bg-pearl p-8 pb-32">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="font-serif text-3xl text-dark-red">Admin Settings</h1>
          <button 
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-charcoal text-white font-sans text-sm rounded shadow hover:bg-black transition-colors"
          >
            Save & Exit
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* LEFT COLUMN: Controls */}
          <div className="bg-white p-6 shadow-md rounded space-y-8">
            <h3 className="font-serif text-xl border-b pb-2">Hardware & Timing</h3>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block font-sans font-bold text-charcoal text-sm">Printer Width</label>
                <select 
                  value={printerWidth}
                  onChange={(e) => setPrinterWidth(Number(e.target.value))}
                  className="w-full p-2 border border-gray-200 rounded font-sans bg-gray-50"
                >
                  <option value={384}>58mm (384px)</option>
                  <option value={576}>80mm (576px)</option>
                </select>
                <p className="text-xs text-gray-400">Standard thermal printer widths.</p>
              </div>

              <div className="space-y-1">
                <label className="block font-sans font-bold text-charcoal text-sm">Countdown Timer</label>
                <select 
                  value={countdownDuration}
                  onChange={(e) => setCountdownDuration(Number(e.target.value))}
                  className="w-full p-2 border border-gray-200 rounded font-sans bg-gray-50"
                >
                  <option value={3}>3 Seconds</option>
                  <option value={5}>5 Seconds</option>
                  <option value={10}>10 Seconds</option>
                </select>
              </div>
            </div>

            <h3 className="font-serif text-xl border-b pb-2 pt-4">Layout Spacing (Pixels)</h3>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Top Padding</label>
                    <input 
                      type="number" 
                      value={layoutConfig.topPadding}
                      onChange={(e) => handleConfigChange('topPadding', e.target.value)}
                      className="w-full p-2 border rounded"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Bottom Padding</label>
                    <input 
                      type="number" 
                      value={layoutConfig.bottomPadding}
                      onChange={(e) => handleConfigChange('bottomPadding', e.target.value)}
                      className="w-full p-2 border rounded"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Side Margin</label>
                    <input 
                      type="number" 
                      value={layoutConfig.sideMargin}
                      onChange={(e) => handleConfigChange('sideMargin', e.target.value)}
                      className="w-full p-2 border rounded"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Photo Gap</label>
                    <input 
                      type="number" 
                      value={layoutConfig.gap}
                      onChange={(e) => handleConfigChange('gap', e.target.value)}
                      className="w-full p-2 border rounded"
                    />
                </div>
            </div>

            <h3 className="font-serif text-xl border-b pb-2 pt-4">Overlay Upload</h3>
            <div className="flex space-x-2 mb-4">
              {[1, 2, 3].map((num) => (
                <button
                  key={num}
                  onClick={() => setActiveTab(num as LayoutType)}
                  className={`px-3 py-1 text-xs font-sans border rounded ${
                    activeTab === num 
                      ? 'bg-dark-red text-white border-dark-red' 
                      : 'bg-white text-charcoal border-gray-300'
                  }`}
                >
                  {num} Photo{num > 1 ? 's' : ''}
                </button>
              ))}
            </div>
            
            <div className="space-y-2">
              {overlays[activeTab] ? (
                 <div className="relative group w-full h-32 bg-gray-100 border rounded flex items-center justify-center overflow-hidden">
                    <img src={overlays[activeTab]!} alt="Current Overlay" className="h-full object-contain" />
                    <button 
                       onClick={() => setOverlay(activeTab, null)}
                       className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                    >
                      Remove
                    </button>
                 </div>
              ) : (
                <div className="w-full h-32 bg-gray-50 border border-dashed rounded flex flex-col items-center justify-center text-gray-400">
                  <span className="text-xs">No Overlay Uploaded</span>
                </div>
              )}
              
              <input 
                type="file" 
                accept="image/png"
                onChange={(e) => handleFileChange(activeTab, e)}
                className="block w-full text-xs text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded file:border-0
                  file:text-xs file:font-semibold
                  file:bg-dark-red file:text-white
                  hover:file:bg-opacity-90 cursor-pointer"
              />
              <p className="text-[10px] text-gray-500">Upload a transparent PNG matching the Dimensions on the right.</p>
            </div>
          </div>

          {/* RIGHT COLUMN: Design Specs (Blueprint) */}
          <div className="bg-charcoal text-pearl p-6 shadow-xl rounded font-mono text-sm space-y-6">
            <h3 className="font-serif text-xl text-white border-b border-gray-700 pb-2">Design Blueprint</h3>
            
            <div>
              <p className="text-gray-400 uppercase text-xs tracking-widest mb-1">Canvas Size (The Overlay)</p>
              <p className="text-2xl font-bold text-white">{specs.width}px <span className="text-gray-500">W</span> &times; {specs.height}px <span className="text-gray-500">H</span></p>
            </div>

            <div>
               <p className="text-gray-400 uppercase text-xs tracking-widest mb-1">Photo Slot Size (4:3)</p>
               <p className="text-lg font-bold text-white">{specs.photoWidth}px &times; {specs.photoHeight}px</p>
            </div>

            <div className="bg-gray-800 p-4 rounded border border-gray-700">
               <p className="text-gray-400 uppercase text-xs tracking-widest mb-2">Coordinates (Left, Top)</p>
               <ul className="space-y-1 text-xs">
                  {specs.positions.map((pos, idx) => (
                    <li key={idx} className="flex justify-between">
                       <span>Photo #{idx + 1}:</span>
                       <span className="text-green-400">x: {pos.x}, y: {pos.y}</span>
                    </li>
                  ))}
               </ul>
            </div>

            <div className="text-xs text-gray-400 pt-4 border-t border-gray-700">
              <p>Instructions for Designer:</p>
              <ul className="list-disc ml-4 space-y-1 mt-2">
                <li>Create a canvas of <strong>{specs.width}x{specs.height}</strong> pixels.</li>
                <li>Leave transparent holes at the coordinates listed above.</li>
                <li>Save as PNG with transparency.</li>
                <li>The printer prints black/white dithering, so use high contrast elements.</li>
              </ul>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminPanel;