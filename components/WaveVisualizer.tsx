import React, { useMemo } from 'react';

interface WaveVisualizerProps {
  height: number; // Current tide height (e.g., 0.5 to 3.0)
  trend: 'rising' | 'falling' | 'stable';
  minHeight: number;
  maxHeight: number;
}

const WaveVisualizer: React.FC<WaveVisualizerProps> = ({ height, trend, minHeight, maxHeight }) => {
  // Normalize height to a percentage 0-100 for visualization
  // Clamping for safety
  const safeMin = minHeight || 0;
  const safeMax = maxHeight || 5;
  const percentage = Math.min(Math.max(((height - safeMin) / (safeMax - safeMin)) * 100, 10), 90);

  // Background color based on time of day (simulated logic)
  const isNight = new Date().getHours() > 18 || new Date().getHours() < 6;
  const bgColor = isNight 
    ? 'bg-gradient-to-b from-slate-900 to-indigo-950' 
    : 'bg-gradient-to-b from-sky-300 to-blue-500';

  const waveColor = isNight ? 'fill-indigo-400' : 'fill-white';
  const waterColor = isNight ? 'bg-indigo-400' : 'bg-white';
  const waterOpacity = isNight ? 'opacity-30' : 'opacity-20';

  return (
    <div className={`relative w-full h-full overflow-hidden transition-colors duration-1000 ${bgColor}`}>
      {/* Sun/Moon */}
      <div className="absolute top-8 right-8 animate-pulse">
        {isNight ? (
          <div className="w-12 h-12 rounded-full bg-yellow-100 shadow-[0_0_20px_rgba(255,255,255,0.5)]"></div>
        ) : (
          <div className="w-16 h-16 rounded-full bg-yellow-300 shadow-[0_0_40px_rgba(253,224,71,0.6)]"></div>
        )}
      </div>

      {/* Clouds / Stars */}
      <div className="absolute inset-0 opacity-50">
         {isNight ? (
            <div className="text-white text-xs">
                <div className="absolute top-10 left-10">★</div>
                <div className="absolute top-20 left-1/2">★</div>
                <div className="absolute top-5 right-20">★</div>
            </div>
         ) : (
            <div className="bg-white/20 w-32 h-8 rounded-full blur-xl absolute top-10 left-10"></div>
         )}
      </div>

      {/* Water Container - Translates based on height */}
      <div 
        className="absolute bottom-0 left-0 right-0 w-full transition-all duration-1000 ease-in-out"
        style={{ height: `${percentage}%` }}
      >
        {/* Wave SVG */}
        <div className="absolute -top-10 left-0 w-[200%] h-12 flex">
           {/* First Wave Layer */}
          <svg className={`w-1/2 h-full ${waveColor} ${waterOpacity} animate-wave-slow`} viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
          <svg className={`w-1/2 h-full ${waveColor} ${waterOpacity} animate-wave-slow`} viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>

        {/* Second Wave Layer (Offset) */}
        <div className="absolute -top-12 left-0 w-[200%] h-12 flex opacity-70">
           <svg className={`w-1/2 h-full ${waveColor} animate-wave-fast`} viewBox="0 0 1440 320" preserveAspectRatio="none" style={{ animationDirection: 'reverse' }}>
             <path d="M0,160L48,170.7C96,181,192,203,288,202.7C384,203,480,181,576,181.3C672,181,768,203,864,224C960,245,1056,267,1152,250.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
           </svg>
            <svg className={`w-1/2 h-full ${waveColor} animate-wave-fast`} viewBox="0 0 1440 320" preserveAspectRatio="none" style={{ animationDirection: 'reverse' }}>
             <path d="M0,160L48,170.7C96,181,192,203,288,202.7C384,203,480,181,576,181.3C672,181,768,203,864,224C960,245,1056,267,1152,250.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
           </svg>
        </div>

        {/* Solid Water Body */}
        <div className={`w-full h-full ${waterColor} ${waterOpacity} backdrop-blur-sm`}></div>
      </div>
    </div>
  );
};

export default WaveVisualizer;