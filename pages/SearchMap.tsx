import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Search, MapPin, Navigation } from 'lucide-react';
import { BottomNav } from '../components/Navigation';
import { fetchNearbyPorts } from '../services/tideService';
import { PortLocation } from '../types';
import { useNavigate } from 'react-router-dom';

// Fix Leaflet Default Icon issue in React
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to recenter map
const RecenterMap = ({ lat, lng }: { lat: number, lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
};

const SearchMap: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [locations, setLocations] = useState<PortLocation[]>([]);
  const [center, setCenter] = useState<[number, number]>([36.0671, 120.3826]); // Default Qingdao

  useEffect(() => {
    fetchNearbyPorts(center[0], center[1]).then(setLocations);
  }, []); // Initial load

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this calls a geocoding API
    alert(`Searching for ${query}... (Demo: Showing markers around Qingdao)`);
  };

  const selectLocation = (loc: PortLocation) => {
      // In a real app, set global context state here
      navigate('/');
  };

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50">
      
      {/* Search Bar Overlay */}
      <div className="absolute top-0 left-0 right-0 z-[1000] p-4 bg-gradient-to-b from-white/90 to-transparent">
        <form onSubmit={handleSearch} className="relative shadow-lg rounded-xl">
          <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search port or city..." 
            className="w-full h-12 pl-12 pr-4 rounded-xl border-none outline-none text-slate-700 bg-white"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>
      </div>

      {/* Map */}
      <div className="flex-1 relative z-0">
        <MapContainer center={center} zoom={11} scrollWheelZoom={true} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap lat={center[0]} lng={center[1]} />
          
          {locations.map(loc => (
            <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={icon}>
              <Popup>
                <div className="text-center p-1">
                  <h3 className="font-bold text-slate-800">{loc.name}</h3>
                  <p className="text-xs text-slate-500 mb-2">{loc.distance} away</p>
                  <button 
                    onClick={() => selectLocation(loc)}
                    className="bg-ocean-500 text-white text-xs px-3 py-1.5 rounded-full w-full hover:bg-ocean-600 transition"
                  >
                    View Tides
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Floating Action Button for Location */}
        <button 
          className="absolute bottom-20 right-4 bg-white p-3 rounded-full shadow-xl z-[400] text-ocean-600 hover:bg-slate-50 transition"
          onClick={() => {
             // Mock geolocation
             setCenter([36.0671, 120.3826]); 
          }}
        >
           <Navigation size={24} />
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default SearchMap;