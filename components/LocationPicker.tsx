import React, { useState, useEffect } from 'react';
import { X, MapPin, Clock } from 'lucide-react';
import { Region, PortLocation } from '../types';
import { getRegions, getLocationsByRegion } from '../services/tideService';

interface LocationPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (location: PortLocation) => void;
  currentLocationId?: string;
}

const LocationPicker: React.FC<LocationPickerProps> = ({ isOpen, onClose, onSelect, currentLocationId }) => {
  const [regions, setRegions] = useState<Region[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('nearby');
  const [locations, setLocations] = useState<PortLocation[]>([]);
  const [loading, setLoading] = useState(false);

  // Load Regions once
  useEffect(() => {
    setRegions(getRegions());
  }, []);

  // Load Locations when region changes
  useEffect(() => {
    const loadLocs = async () => {
      setLoading(true);
      const data = await getLocationsByRegion(selectedRegionId);
      setLocations(data);
      setLoading(false);
    };
    if (isOpen) {
        loadLocs();
    }
  }, [selectedRegionId, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-md h-[80vh] sm:h-[70vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-slide-up">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white z-10">
          <h2 className="text-lg font-bold text-slate-800">Select Location</h2>
          <button onClick={onClose} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">
            <X size={20} className="text-slate-600" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Left Sidebar (Regions) */}
          <div className="w-24 bg-slate-100 overflow-y-auto pb-4">
            {regions.map((region) => (
              <button
                key={region.id}
                onClick={() => setSelectedRegionId(region.id)}
                className={`w-full py-4 px-2 text-sm font-medium border-l-4 transition-colors ${
                  selectedRegionId === region.id
                    ? 'bg-white text-ocean-600 border-ocean-500'
                    : 'text-slate-500 border-transparent hover:bg-slate-200'
                }`}
              >
                {region.name}
              </button>
            ))}
          </div>

          {/* Right List (Locations) */}
          <div className="flex-1 bg-white overflow-y-auto p-3 space-y-3 pb-safe">
            {loading ? (
              <div className="flex justify-center p-8">
                 <div className="animate-spin rounded-full h-8 w-8 border-2 border-ocean-500 border-t-transparent"></div>
              </div>
            ) : locations.length === 0 ? (
                <div className="text-center p-8 text-slate-400 text-sm">No locations found.</div>
            ) : (
              locations.map((loc) => (
                <div key={loc.id} className="w-full">
                    {/* Location Card */}
                    <div 
                        className={`group relative flex flex-col p-3 rounded-xl border transition-all cursor-pointer ${
                            currentLocationId === loc.id 
                            ? 'border-ocean-500 bg-ocean-50' 
                            : 'border-slate-100 bg-white hover:border-ocean-300'
                        }`}
                        onClick={() => onSelect(loc)}
                    >
                        {/* Top Row: Name & Button */}
                        <div className="flex justify-between items-start">
                            <div className="pr-2">
                                <div className="text-sm font-bold text-slate-800 leading-tight mb-1">
                                    {loc.province && <span className="text-slate-400 font-normal">{loc.province} - {loc.city} - </span>}
                                    {loc.name}
                                </div>
                                {loc.distance && (
                                    <div className="inline-flex items-center text-xs text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                        <MapPin size={10} className="mr-1" />
                                        {loc.distance}
                                    </div>
                                )}
                            </div>
                            <button className="shrink-0 bg-ocean-600 text-white text-xs px-2.5 py-1.5 rounded-lg font-medium shadow-sm group-hover:bg-ocean-700">
                                View
                            </button>
                        </div>

                        {/* Optional: Catch Times (The "Dark Box" in reference image) */}
                        {loc.catchTimes && loc.catchTimes.length > 0 && (
                            <div className="mt-3 bg-slate-800 text-slate-200 p-2.5 rounded-lg text-xs space-y-1">
                                <div className="flex items-center text-slate-400 mb-1">
                                    <Clock size={10} className="mr-1" />
                                    <span>Best Catching Time (Today)</span>
                                </div>
                                {loc.catchTimes.map((time, idx) => (
                                    <div key={idx} className="pl-3 relative">
                                        <span className="absolute left-0 top-1.5 w-1 h-1 bg-green-400 rounded-full"></span>
                                        {time}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      
      <style>{`
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
};

export default LocationPicker;