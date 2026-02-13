import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, AlertTriangle, XCircle, ChevronRight, Calendar
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, BarChart, Bar, Cell 
} from 'recharts';
import { TopNav, BottomNav } from '../components/Navigation';
import LocationPicker from '../components/LocationPicker';
import { fetchTideData, fetchCurrentWeather, getDecision, getNextExtremum, fetchWeeklyForecast } from '../services/tideService';
import { TideData, WeatherData, LoadingState, PortLocation, AppMode, DecisionResult, DailyForecastItem } from '../types';

type ChartViewMode = '24h' | '7d';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [tideData, setTideData] = useState<TideData | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [weeklyData, setWeeklyData] = useState<DailyForecastItem[]>([]);
  const [loading, setLoading] = useState<LoadingState>(LoadingState.IDLE);
  
  // State
  const [mode, setMode] = useState<AppMode>('beachcombing');
  const [chartMode, setChartMode] = useState<ChartViewMode>('24h');
  const [locationName, setLocationName] = useState("Qingdao Port");
  const [locationId, setLocationId] = useState("101010100");
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [decision, setDecision] = useState<DecisionResult | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Refs for scroll
  const dateScrollRef = useRef<HTMLDivElement>(null);

  // Computed Theme Colors
  const isCrab = mode === 'beachcombing';
  const themeColor = isCrab ? 'text-teal-600' : 'text-blue-600';
  const themeBg = 'bg-slate-50'; // Keep background neutral/light

  const loadData = async (id: string, date: Date) => {
    setLoading(LoadingState.LOADING);
    try {
      // If we are looking at future dates, chartMode should prefer 24h detail for that day
      const [tide, weather, weekly] = await Promise.all([
        fetchTideData(id, date),
        fetchCurrentWeather(id), // Weather might still be current in this mock
        fetchWeeklyForecast(id)
      ]);
      setTideData(tide);
      setWeatherData(weather);
      setWeeklyData(weekly);
      setLoading(LoadingState.SUCCESS);
    } catch (e) {
      console.error(e);
      setLoading(LoadingState.ERROR);
    }
  };

  useEffect(() => {
    loadData(locationId, selectedDate);
  }, [locationId, selectedDate]);

  useEffect(() => {
    if (tideData && weatherData) {
      setDecision(getDecision(mode, tideData.tideHourly, tideData.tideTable, weatherData, selectedDate));
    }
  }, [mode, tideData, weatherData, selectedDate]);

  const handleLocationSelect = (loc: PortLocation) => {
    setLocationId(loc.id);
    setLocationName(loc.name);
    setShowLocationPicker(false);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth();
  };

  // --- RENDER HELPERS ---

  const getDecisionIcon = (type: string) => {
    const size = 56;
    switch (type) {
      case 'great': return <CheckCircle2 size={size} className={isCrab ? "text-teal-500" : "text-blue-500"} />;
      case 'good': return <CheckCircle2 size={size} className={isCrab ? "text-teal-400" : "text-blue-400"} />;
      case 'danger': return <AlertTriangle size={size} className="text-orange-500" />;
      case 'bad': return <XCircle size={size} className="text-slate-400" />;
      default: return null;
    }
  };

  const renderDateSelector = () => {
    // Generate next 14 days
    const days = [];
    const today = new Date();
    for(let i=0; i<14; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        days.push(d);
    }

    return (
        <div className="w-full overflow-x-auto scrollbar-hide pb-4 pt-2 px-6" ref={dateScrollRef}>
            <div className="flex space-x-3">
                {days.map((d, idx) => {
                    const isSelected = d.getDate() === selectedDate.getDate();
                    const dayName = idx === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
                    const dateNum = d.getDate();
                    
                    return (
                        <button
                            key={idx}
                            onClick={() => setSelectedDate(d)}
                            className={`flex flex-col items-center justify-center min-w-[64px] h-[72px] rounded-2xl transition-all duration-300 ${
                                isSelected 
                                ? (isCrab ? 'bg-teal-500 text-white shadow-lg shadow-teal-200' : 'bg-blue-600 text-white shadow-lg shadow-blue-200')
                                : 'bg-white text-slate-400 border border-slate-100 hover:border-slate-300'
                            }`}
                        >
                            <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${isSelected ? 'opacity-80' : ''}`}>{dayName}</span>
                            <span className="text-xl font-bold leading-none">{dateNum}</span>
                        </button>
                    )
                })}
            </div>
        </div>
    );
  };

  const renderContent = () => {
    if (loading === LoadingState.LOADING || !tideData || !weatherData || !decision) {
        return (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4">
             <div className={`animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 ${isCrab ? 'border-teal-500' : 'border-blue-500'}`}></div>
          </div>
        );
    }

    const nextExtremum = getNextExtremum(tideData.tideTable);
    const chartData24h = tideData.tideHourly.map(h => ({
      time: new Date(h.fxTime).getHours(),
      height: parseFloat(h.height)
    }));

    // Minimalist Colors for Text
    const textColor = {
      'teal': 'text-teal-700',
      'blue': 'text-blue-700',
      'orange': 'text-orange-600',
      'red': 'text-red-700',
      'yellow': 'text-yellow-700',
      'slate': 'text-slate-600'
    }[decision.colorClass] || 'text-slate-800';

    return (
        <div className="w-full flex flex-col items-center animate-fade-in space-y-6 pb-24">
            
            {/* --- SECTION A: DECISION DISPLAY (Modern Minimal) --- */}
            {/* Removed the boxy card background, relying on layout and typography */}
            <div className="w-full flex flex-col items-center text-center mt-4">
                 <div className="mb-4 transform transition-transform hover:scale-105 duration-300">
                    {getDecisionIcon(decision.iconType)}
                 </div>
                 <h1 className={`text-5xl font-black uppercase tracking-tighter mb-2 leading-none ${textColor}`}>
                    {decision.title}
                 </h1>
                 <p className="text-slate-500 font-medium text-sm tracking-wide px-8">
                    {decision.subtitle}
                 </p>
                 
                 {/* Integrated Mini Stats */}
                 <div className="mt-8 flex items-center justify-center space-x-8 text-slate-800">
                    <div className="text-center">
                        <div className="text-[10px] uppercase text-slate-400 font-bold tracking-widest mb-1">
                            {isToday(selectedDate) ? 'Current' : 'Max Tide'}
                        </div>
                        <div className="text-2xl font-bold font-mono">
                            {isToday(selectedDate) ? parseFloat(tideData.tideHourly[0]?.height).toFixed(1) : Math.max(...chartData24h.map(d=>d.height)).toFixed(1)}
                            <span className="text-sm text-slate-400 ml-0.5">m</span>
                        </div>
                    </div>
                    <div className="h-8 w-px bg-slate-200"></div>
                    <div className="text-center">
                        <div className="text-[10px] uppercase text-slate-400 font-bold tracking-widest mb-1">
                            {isCrab ? 'Low Tide' : 'Wind'}
                        </div>
                        <div className="text-2xl font-bold font-mono">
                           {isCrab 
                             ? (nextExtremum?.type === 'L' ? nextExtremum.fxTime.slice(11,16) : '--:--') 
                             : weatherData.windScale
                           }
                        </div>
                    </div>
                 </div>
            </div>

            {/* --- SECTION B: CHART (Modern) --- */}
            <div className="w-full max-w-sm px-2">
               {/* Clean Tab Switch */}
               <div className="flex items-center space-x-6 mb-2 ml-2">
                  <button 
                    onClick={() => setChartMode('24h')}
                    className={`text-sm font-bold tracking-wide transition-colors ${chartMode === '24h' ? (isCrab ? 'text-teal-600' : 'text-blue-600') : 'text-slate-300 hover:text-slate-400'}`}
                  >
                    24h Forecast
                  </button>
                  <button 
                    onClick={() => setChartMode('7d')}
                    className={`text-sm font-bold tracking-wide transition-colors ${chartMode === '7d' ? (isCrab ? 'text-teal-600' : 'text-blue-600') : 'text-slate-300 hover:text-slate-400'}`}
                  >
                    7 Days Trend
                  </button>
               </div>
               
               {/* Chart Surface - No shadow, subtle border */}
               <div className="w-full bg-white rounded-3xl p-2 border border-slate-100 min-h-[200px]">
                 <ResponsiveContainer width="100%" height={180}>
                    {chartMode === '24h' ? (
                        <AreaChart data={chartData24h} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                           <defs>
                              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor={isCrab ? "#14b8a6" : "#2563eb"} stopOpacity={0.2}/>
                                 <stop offset="95%" stopColor={isCrab ? "#14b8a6" : "#2563eb"} stopOpacity={0}/>
                              </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                           <XAxis dataKey="time" tick={{fontSize: 10, fill: '#cbd5e1'}} axisLine={false} tickLine={false} interval={4} />
                           <YAxis tick={{fontSize: 10, fill: '#cbd5e1'}} axisLine={false} tickLine={false} />
                           <Tooltip 
                              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} 
                              labelStyle={{ fontSize: '10px', color: '#94a3b8' }}
                           />
                           {isCrab && (
                             <ReferenceLine 
                                y={Math.min(...chartData24h.map(d=>d.height)) + 0.5} 
                                stroke="#14b8a6" strokeDasharray="3 3" strokeOpacity={0.5}
                             />
                           )}
                           <Area 
                              type="monotone" 
                              dataKey="height" 
                              stroke={isCrab ? "#0d9488" : "#2563eb"} 
                              strokeWidth={3}
                              fill="url(#chartGradient)" 
                              animationDuration={1000}
                           />
                        </AreaChart>
                    ) : (
                        <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="dayOfWeek" tick={{fontSize: 10, fill: '#cbd5e1'}} axisLine={false} tickLine={false} />
                            <YAxis tick={{fontSize: 10, fill: '#cbd5e1'}} axisLine={false} tickLine={false} />
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                            <Bar dataKey="minHeight" radius={[4, 4, 4, 4]} barSize={8}>
                                {weeklyData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.tideType === 'great' || entry.tideType === 'good' ? (isCrab ? '#14b8a6' : '#2563eb') : '#e2e8f0'} />
                                ))}
                            </Bar>
                        </BarChart>
                    )}
                 </ResponsiveContainer>
               </div>
            </div>

            {/* Spacer for Bottom Date Picker */}
            <div className="h-24"></div>

        </div>
    );
  };

  return (
    <div className={`h-screen w-full flex flex-col relative overflow-hidden transition-colors duration-500 ${themeBg}`}>
      <TopNav 
        locationName={locationName} 
        onLocationClick={() => setShowLocationPicker(true)} 
        mode={mode}
        onModeToggle={setMode}
      />

      <div className="flex-1 flex flex-col items-center pt-24 overflow-y-auto scroll-smooth">
        {renderContent()}
      </div>

      {/* FIXED BOTTOM AREA: Date Picker + Nav */}
      <div className="fixed bottom-16 left-0 right-0 z-40 bg-gradient-to-t from-white via-white/90 to-transparent pb-2 pt-6">
        {renderDateSelector()}
      </div>

      <LocationPicker 
        isOpen={showLocationPicker} 
        onClose={() => setShowLocationPicker(false)} 
        onSelect={handleLocationSelect}
        currentLocationId={locationId}
      />

      <BottomNav />
      <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
};

export default Home;