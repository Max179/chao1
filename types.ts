export type AppMode = 'beachcombing' | 'fishing';

export interface TideHourlyItem {
  fxTime: string; // Forecast time ISO 8601
  height: string; // Tide height in meters
}

export interface TideTableItem {
  fxTime: string;
  height: string;
  type: 'H' | 'L'; // H for High tide, L for Low tide
}

export interface WeatherData {
  obsTime: string;
  temp: string;
  icon: string;
  text: string;
  windDir: string;
  windScale: string; // e.g. "3-4"
  humidity: string;
  precip: string;
  pressure: string; // e.g. "1012"
}

export interface TideData {
  updateTime: string;
  fxLink: string;
  tideHourly: TideHourlyItem[];
  tideTable: TideTableItem[];
}

export interface DailyForecastItem {
  date: string;
  dayOfWeek: string;
  minHeight: number;
  maxHeight: number;
  tideType: 'great' | 'good' | 'fair' | 'risk' | 'bad';
}

export interface PortLocation {
  id: string;
  name: string;
  province?: string;
  city?: string;
  lat: number;
  lng: number;
  distance?: string; 
  catchTimes?: string[];
  tags?: string[];
}

export interface Region {
  id: string;
  name: string;
  isHot?: boolean;
}

export interface DecisionResult {
  title: string;
  subtitle: string;
  colorClass: string; // Tailwind color class for text/bg base
  iconType: 'great' | 'good' | 'bad' | 'danger';
  highlightTime?: string; // Optional time to highlight for future dates
}

export enum LoadingState {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR
}