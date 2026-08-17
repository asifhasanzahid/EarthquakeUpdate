export interface Earthquake {
  id: string;
  mag: number;
  magType: string;
  place: string;
  distanceFromPlace: string;
  locationName: string;
  country: string;
  countryCode: string;
  flagEmoji: string;
  time: number; // UTC timestamp ms
  updated: number;
  tz: number | null;
  url: string;
  detailUrl?: string;
  felt: number | null;
  cdi: number | null;
  mmi: number | null;
  alert: string | null; // 'green' | 'yellow' | 'orange' | 'red' | null
  status: string; // 'reviewed' | 'automatic'
  tsunami: number; // 0 or 1
  sig: number;
  net: string;
  code: string;
  coordinates: [number, number, number]; // [longitude, latitude, depthKm]
  isAftershock: boolean;
  tectonicPlate: string;
  distanceFromUserKm?: number;
}

export interface EarthquakeStats {
  total24h: number;
  largestToday: number;
  lastHourCount: number;
  averageDepth: number;
  tsunamiAlerts: number;
}

export interface BiggestEarthquakeRecord {
  period: 'today' | 'week' | 'month' | 'year';
  title: string;
  mag: number;
  magType: string;
  time: number;
  formattedTime: string;
  location: string;
  country: string;
  flagEmoji: string;
  depthKm: number;
  coordinates: [number, number, number];
  id: string;
}

export interface CountryEarthquakeCount {
  country: string;
  countryCode: string;
  flagEmoji: string;
  count: number;
  highestMag?: number;
  region?: string;
}

export interface HistoricalCountryMajorQuakes {
  country: string;
  countryCode: string;
  flagEmoji: string;
  count: number;
  mostFamousQuake?: string;
  historicalMaxMag?: number;
}

export interface FilterOptions {
  minMag: number;
  sortBy: 'time' | 'mag' | 'depth' | 'distance';
  searchQuery: string;
  countryFilter?: string;
  aftershocksOnly?: boolean;
}
