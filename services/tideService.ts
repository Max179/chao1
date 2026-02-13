import { TideData, PortLocation, TideHourlyItem, TideTableItem, WeatherData, Region, AppMode, DecisionResult, DailyForecastItem } from '../types';

// --- MOCK DATA GENERATION ---

const generateMockTideData = (dateStr: string): TideData => {
  const hourly: TideHourlyItem[] = [];
  const table: TideTableItem[] = [];
  
  // Base parameters for a semi-diurnal tide
  const baseHeight = 1.5;
  const amplitude = 1.3;
  const period = 12.4; 
  const phaseShift = 2; 
  
  for (let i = 0; i < 24; i++) {
    const time = new Date(`${dateStr}T${i.toString().padStart(2, '0')}:00:00`);
    const noise = (Math.random() - 0.5) * 0.1;
    const h = baseHeight + amplitude * Math.sin((2 * Math.PI / period) * (i + phaseShift)) + noise;
    
    hourly.push({
      fxTime: time.toISOString(),
      height: h.toFixed(2)
    });
  }

  const peaks = [2, 8, 14, 20]; 
  peaks.forEach((hour) => {
     const isHigh = hour % 2 === 0;
     const type = isHigh ? 'H' : 'L';
     const hVal = isHigh ? (baseHeight + amplitude) : (baseHeight - amplitude);
     
     table.push({
       fxTime: new Date(`${dateStr}T${hour.toString().padStart(2, '0')}:30:00`).toISOString(),
       height: hVal.toFixed(2),
       type: type as 'H'|'L'
     });
  });

  return {
    updateTime: new Date().toISOString(),
    fxLink: 'http://hfx.link/2ax1',
    tideHourly: hourly,
    tideTable: table
  };
};

export const fetchTideData = async (locationId: string, date: Date): Promise<TideData> => {
  await new Promise(resolve => setTimeout(resolve, 300)); // Faster mock
  const dateStr = date.toISOString().split('T')[0];
  return generateMockTideData(dateStr);
};

export const fetchWeeklyForecast = async (locationId: string): Promise<DailyForecastItem[]> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const days: DailyForecastItem[] = [];
  const today = new Date();
  
  for (let i = 0; i < 14; i++) { // Fetch 2 weeks
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    
    const randomVar = Math.sin(i) * 0.5;
    const minH = Math.max(0.1, 0.5 + randomVar * 0.5);
    const maxH = 2.5 + randomVar * 0.3;
    
    let type: DailyForecastItem['tideType'] = 'fair';
    if (minH < 0.4) type = 'great';
    else if (minH < 0.8) type = 'good';
    else if (minH > 1.2) type = 'risk';
    
    days.push({
      date: d.toISOString().split('T')[0],
      dayOfWeek: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
      minHeight: parseFloat(minH.toFixed(2)),
      maxHeight: parseFloat(maxH.toFixed(2)),
      tideType: type
    });
  }
  return days;
};

export const fetchCurrentWeather = async (locationId: string): Promise<WeatherData> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  
  const isRainy = Math.random() > 0.8;
  
  return {
    obsTime: new Date().toISOString(),
    temp: (18 + Math.floor(Math.random() * 8)).toString(),
    icon: isRainy ? 'rain' : 'cloudy',
    text: isRainy ? 'Light Rain' : 'Cloudy',
    windDir: 'NE',
    windScale: '3-4',
    humidity: '65',
    precip: '0.0',
    pressure: '1015'
  };
};

export const fetchNearbyPorts = async (lat: number, lng: number): Promise<PortLocation[]> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return [
    { id: '101010100', name: 'Qingdao Port', lat: 36.0671, lng: 120.3826, distance: '1.2km' },
    { id: '101010200', name: 'Wheat Island', lat: 36.0589, lng: 120.4214, distance: '3.5km' },
  ];
};

export const getRegions = (): Region[] => [
  { id: 'nearby', name: 'Nearby' },
  { id: 'fav', name: 'Frequent' },
  { id: 'gd', name: 'Guangdong' },
  { id: 'sd', name: 'Shandong' },
  { id: 'ln', name: 'Liaoning' },
  { id: 'tw', name: 'Taiwan' },
  { id: 'gx', name: 'Guangxi' },
];

const MOCK_LOCATIONS: Record<string, PortLocation[]> = {
  'nearby': [
    { id: 'gd-gz-1', name: 'Guangzhou Port', province: 'Guangdong', city: 'Guangzhou', lat: 23.09, lng: 113.32, distance: '11.8km' },
    { id: 'gd-gz-2', name: 'Huangpu Port', province: 'Guangdong', city: 'Guangzhou', lat: 23.08, lng: 113.45, distance: '13.7km' },
  ],
  'fav': [
    { id: '101010100', name: 'Qingdao Port', province: 'Shandong', city: 'Qingdao', lat: 36.06, lng: 120.38, distance: '1200km' }
  ],
  'gd': [
    { id: 'gd-gz-1', name: 'Guangzhou Port', province: 'Guangdong', city: 'Guangzhou', lat: 23.09, lng: 113.32 },
    { id: 'gd-zh-1', name: 'Zhuhai Port', province: 'Guangdong', city: 'Zhuhai', lat: 21.90, lng: 113.10 },
  ],
  'sd': [
     { id: '101010100', name: 'Qingdao Port', province: 'Shandong', city: 'Qingdao', lat: 36.06, lng: 120.38 },
     { id: 'sd-yt-1', name: 'Yantai Port', province: 'Shandong', city: 'Yantai', lat: 37.55, lng: 121.39 },
  ]
};

export const getLocationsByRegion = async (regionId: string): Promise<PortLocation[]> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  return MOCK_LOCATIONS[regionId] || [];
};

export const getDecision = (
  mode: AppMode, 
  hourly: TideHourlyItem[], 
  table: TideTableItem[],
  weather: WeatherData,
  targetDate: Date = new Date()
): DecisionResult => {
  const now = new Date();
  const isToday = targetDate.getDate() === now.getDate() && targetDate.getMonth() === now.getMonth();

  if (!isToday) {
    // Future Date Logic: Find best window
    const heights = hourly.map(h => parseFloat(h.height));
    const minHeight = Math.min(...heights);
    const minIndex = heights.indexOf(minHeight);
    const bestTime = hourly[minIndex].fxTime.split('T')[1].slice(0, 5);

    if (mode === 'beachcombing') {
       if (minHeight < 0.5) {
         return {
           title: 'EXCELLENT DAY',
           subtitle: `Lowest tide (${minHeight}m) at ${bestTime}.`,
           colorClass: 'teal',
           iconType: 'great',
           highlightTime: bestTime
         };
       } else if (minHeight < 1.0) {
         return {
           title: 'GOOD DAY',
           subtitle: `Low tide (${minHeight}m) at ${bestTime}.`,
           colorClass: 'teal',
           iconType: 'good',
           highlightTime: bestTime
         };
       } else {
         return {
           title: 'NOT IDEAL',
           subtitle: `Water remains high (${minHeight}m) all day.`,
           colorClass: 'slate',
           iconType: 'bad'
         };
       }
    } else {
        // Fishing future logic (simplified)
        return {
           title: 'FISHING DAY',
           subtitle: 'Check detailed chart for currents.',
           colorClass: 'blue',
           iconType: 'good'
        };
    }
  }

  // --- TODAY LOGIC ---
  const currentHour = now.getHours();
  const currentIndex = hourly.findIndex(h => new Date(h.fxTime).getHours() === currentHour);
  
  if (currentIndex === -1) {
     return { title: 'DATA ENDED', subtitle: 'See tomorrow', colorClass: 'slate', iconType: 'bad' };
  }

  const currentHeight = parseFloat(hourly[currentIndex].height);
  const nextItemHeight = hourly[currentIndex + 1]?.height;
  const nextHeight = nextItemHeight ? parseFloat(nextItemHeight) : currentHeight;
  const isRising = nextHeight > currentHeight;

  const heights = hourly.map(h => parseFloat(h.height));
  const minTide = Math.min(...heights);
  const maxTide = Math.max(...heights);
  const range = maxTide - minTide;

  if (mode === 'beachcombing') {
    const threshold = minTide + (range * 0.2); 
    const midTide = minTide + (range * 0.35);

    if (currentHeight <= threshold) {
      return { 
        title: 'GREAT TIME', 
        subtitle: `Tide is low (${currentHeight.toFixed(1)}m). Go now!`, 
        colorClass: 'teal', 
        iconType: 'great' 
      };
    } else if (currentHeight <= midTide && !isRising) {
      return { 
        title: 'GOOD', 
        subtitle: 'Tide is falling. Get ready.', 
        colorClass: 'teal', 
        iconType: 'good' 
      };
    } else if (currentHeight <= midTide && isRising) {
       return { 
        title: 'RISK', 
        subtitle: 'Rising fast. Be careful.', 
        colorClass: 'orange', 
        iconType: 'danger' 
      };
    } else if (isRising && currentHeight > (maxTide * 0.8)) {
      return {
        title: 'HIGH TIDE',
        subtitle: 'Water is deep.',
        colorClass: 'slate',
        iconType: 'bad'
      };
    } else {
       return { 
        title: 'FAIR', 
        subtitle: 'Mediocre conditions.', 
        colorClass: 'yellow', 
        iconType: 'bad' 
      };
    }
  } else {
    // Fishing Logic
    const windScaleInt = parseInt(weather.windScale.split('-')[1] || weather.windScale);
    if (windScaleInt >= 7) {
      return {
        title: 'BAD WEATHER',
        subtitle: `High wind (${weather.windScale}).`,
        colorClass: 'red',
        iconType: 'danger'
      };
    }
    if (Math.abs(nextHeight - currentHeight) < 0.05) {
       return {
        title: 'SLACK TIDE',
        subtitle: 'Fish inactive.',
        colorClass: 'slate',
        iconType: 'bad'
      };
    }
    return {
      title: 'GOOD FISHING',
      subtitle: 'Water is moving.',
      colorClass: 'blue',
      iconType: 'good'
    };
  }
};

export const getNextExtremum = (table: TideTableItem[]) => {
  const now = new Date();
  const futureEvents = table.filter(item => new Date(item.fxTime) > now);
  if (futureEvents.length === 0) return null;
  return futureEvents[0];
};