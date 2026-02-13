import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { MapPin, Search, Home, BarChart2, Map as MapIcon, Fish, Anchor } from 'lucide-react';
import { AppMode } from '../types';

interface TopNavProps {
  locationName: string;
  onLocationClick?: () => void;
  mode: AppMode;
  onModeToggle: (mode: AppMode) => void;
}

export const TopNav: React.FC<TopNavProps> = ({ locationName, onLocationClick, mode, onModeToggle }) => {
  const navigate = useNavigate();
  
  const handleLocationClick = () => {
    if (onLocationClick) {
      onLocationClick();
    } else {
      navigate('/search');
    }
  };

  const isCrab = mode === 'beachcombing';

  return (
    <div className={`absolute top-0 left-0 right-0 z-20 flex justify-between items-center p-4 transition-colors duration-300 ${isCrab ? 'bg-teal-50/80' : 'bg-blue-50/80'} backdrop-blur-md`}>
      {/* Location Button */}
      <button 
        onClick={handleLocationClick} 
        className={`flex items-center space-x-2 px-3 py-1.5 rounded-full shadow-sm bg-white active:scale-95 transition-all`}
      >
        <MapPin size={16} className={isCrab ? "text-teal-600" : "text-blue-600"} />
        <span className="font-semibold text-sm max-w-[120px] truncate text-slate-800">{locationName}</span>
        <span className="text-xs text-slate-400">▼</span>
      </button>

      {/* Mode Toggle Capsule */}
      <div className="flex bg-white/60 p-1 rounded-full shadow-inner backdrop-blur-sm border border-white/50">
        <button 
          onClick={() => onModeToggle('beachcombing')}
          className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${
            isCrab 
              ? 'bg-teal-500 text-white shadow-md transform scale-105' 
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <span>🦀</span>
          <span>Crab</span>
        </button>
        <button 
           onClick={() => onModeToggle('fishing')}
           className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${
            !isCrab 
              ? 'bg-blue-600 text-white shadow-md transform scale-105' 
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <span>🎣</span>
          <span>Fish</span>
        </button>
      </div>
    </div>
  );
};

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const getLinkClass = (path: string) => {
    const isActive = location.pathname === path;
    return `flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-slate-900' : 'text-slate-400'}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-100 flex justify-around items-center z-50 pb-safe">
      <NavLink to="/" className={getLinkClass('/')}>
        <Home size={24} />
        <span className="text-[10px] font-medium">Home</span>
      </NavLink>
      <NavLink to="/details" className={getLinkClass('/details')}>
        <BarChart2 size={24} />
        <span className="text-[10px] font-medium">Forecast</span>
      </NavLink>
      <NavLink to="/search" className={getLinkClass('/search')}>
        <MapIcon size={24} />
        <span className="text-[10px] font-medium">Map</span>
      </NavLink>
    </div>
  );
};