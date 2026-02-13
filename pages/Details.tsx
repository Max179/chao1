import React, { useEffect, useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot 
} from 'recharts';
import { Moon, Sun, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomNav } from '../components/Navigation';
import { fetchTideData } from '../services/tideService';
import { TideData } from '../types';

const Details: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<TideData | null>(null);

  useEffect(() => {
    fetchTideData('101010100', new Date()).then(setData);
  }, []);

  if (!data) return <div className="h-screen w-full bg-slate-50" />;

  const chartData = data.tideHourly.map(item => ({
    time: new Date(item.fxTime).getHours() + ':00',
    height: parseFloat(item.height),
    fullDate: item.fxTime
  }));

  const minHeight = Math.min(...chartData.map(d => d.height)) - 0.5;
  const maxHeight = Math.max(...chartData.map(d => d.height)) + 0.5;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <div className="bg-white p-4 sticky top-0 z-20 shadow-sm flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4 p-1 rounded-full hover:bg-slate-100">
          <ChevronLeft size={24} className="text-slate-600"/>
        </button>
        <h1 className="text-lg font-bold text-slate-800">24h Tide Forecast</h1>
      </div>

      <div className="p-4 space-y-6">
        
        {/* Chart Card */}
        <div className="bg-white rounded-2xl shadow-sm p-4 h-80 border border-slate-100">
          <div className="mb-4 flex justify-between items-center">
            <h2 className="font-semibold text-slate-700">Tide Curve</h2>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded">Today</span>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorHeight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="time" tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false} interval={3} />
              <YAxis domain={[minHeight, maxHeight]} tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ color: '#64748b', fontSize: '12px' }}
              />
              <Area 
                type="monotone" 
                dataKey="height" 
                stroke="#0ea5e9" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorHeight)" 
              />
              {/* Add dots for H/L if needed, logic omitted for brevity */}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Astro Data */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl p-4 text-white shadow-lg shadow-indigo-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-indigo-100 text-sm">Moon Phase</span>
              <Moon size={20} className="text-yellow-200" />
            </div>
            <div className="text-lg font-bold">Waxing Gibbous</div>
            <div className="text-xs text-indigo-200 mt-1">Illumination 78%</div>
          </div>
          <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl p-4 text-white shadow-lg shadow-orange-200">
             <div className="flex items-center justify-between mb-2">
              <span className="text-orange-100 text-sm">Sun</span>
              <Sun size={20} className="text-yellow-100" />
            </div>
            <div className="flex justify-between items-end">
              <div>
                <div className="text-xs text-orange-100">Sunrise</div>
                <div className="font-bold">05:42</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-orange-100">Sunset</div>
                <div className="font-bold">18:15</div>
              </div>
            </div>
          </div>
        </div>

        {/* Future Prediction List */}
        <div>
          <h3 className="font-bold text-slate-800 mb-3 ml-1">7-Day Forecast</h3>
          <div className="flex overflow-x-auto space-x-3 pb-2 scrollbar-hide">
            {[...Array(7)].map((_, i) => {
              const d = new Date();
              d.setDate(d.getDate() + i + 1);
              return (
                <div key={i} className="min-w-[100px] bg-white p-3 rounded-xl border border-slate-100 flex flex-col items-center shadow-sm">
                  <span className="text-xs text-slate-400 font-medium uppercase">{d.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                  <span className="font-bold text-slate-800 text-lg">{d.getDate()}</span>
                  <div className="h-px w-8 bg-slate-100 my-2"></div>
                  <div className="text-xs flex flex-col items-center space-y-1 w-full">
                     <div className="flex justify-between w-full">
                        <span className="text-ocean-600">H</span>
                        <span>2.1m</span>
                     </div>
                     <div className="flex justify-between w-full">
                        <span className="text-indigo-600">L</span>
                        <span>0.4m</span>
                     </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
      <BottomNav />
    </div>
  );
};

export default Details;