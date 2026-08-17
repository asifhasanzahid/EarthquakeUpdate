import { Earthquake } from '../types/earthquake';

export interface NotableTsunamiEvent {
  year: number;
  date: string;
  name: string;
  earthquakeMag: number;
  maxWaveHeightMeters: number;
  fatalities?: string;
  cause: 'Earthquake' | 'Volcanic' | 'Landslide' | 'Caldera Collapse';
  description: string;
}

export interface TsunamiTrendDataPoint {
  year: number; // Mid-point or start year
  period: string; // e.g. "1900-1909", "1910-1919", etc.
  eventCount: number; // Total recorded tsunami waves
  destructiveCount: number; // Waves > 1.5m causing damage
  maxRunupMeters: number; // Highest wave runup recorded in that decade
  notableEvents: NotableTsunamiEvent[];
}

export interface SeismicRegionTsunamiProfile {
  regionId: string;
  regionName: string;
  oceanBasin: string;
  riskLevel: 'Very High' | 'High' | 'Moderate' | 'Low';
  riskScore: number; // 1-100
  dominantFaultType: string;
  totalHistoricalEvents: number;
  highestRecordedRunupMeters: number;
  highestRunupEventName: string;
  averageMajorRecurrenceYears: number;
  primarySubductionTrench?: string;
  historicalTrends: TsunamiTrendDataPoint[];
  notableLandmarks: NotableTsunamiEvent[];
  tsunamiWarningCenters: string[];
  geologicalSummary: string;
}

/**
 * Historical Tsunami Trend Profiles by Global Seismic Megathrust Regions
 * Based on NOAA NCEI/WDS Global Historical Tsunami Database & UNESCO/IOC ICG data (1900-2025).
 */
export const SEISMIC_REGION_TSUNAMI_PROFILES: Record<string, SeismicRegionTsunamiProfile> = {
  // 1. Northwest Pacific (Japan, Kuril, Kamchatka, Ryukyu)
  'nw_pacific': {
    regionId: 'nw_pacific',
    regionName: 'Northwest Pacific & Japan Trench Arc',
    oceanBasin: 'Pacific Ocean (Western)',
    riskLevel: 'Very High',
    riskScore: 98,
    dominantFaultType: 'Subduction Megathrust (Pacific/Eurasian/Okhotsk)',
    totalHistoricalEvents: 342,
    highestRecordedRunupMeters: 40.5,
    highestRunupEventName: '2011 Great East Japan (Tōhoku) Tsunami',
    averageMajorRecurrenceYears: 12,
    primarySubductionTrench: 'Japan Trench & Kuril-Kamchatka Trench',
    geologicalSummary: 'One of the most tsunamigenic megathrust zones on Earth. The rapid subduction of the Pacific Plate (~8 cm/yr) beneath northern Japan and the Kuril arc produces catastrophic megathrust ruptures and sudden seafloor displacements.',
    tsunamiWarningCenters: ['Japan Meteorological Agency (JMA)', 'Pacific Tsunami Warning Center (PTWC)', 'NWPTAC'],
    notableLandmarks: [
      {
        year: 1923,
        date: '1923-09-01',
        name: 'Great Kantō Tsunami',
        earthquakeMag: 7.9,
        maxWaveHeightMeters: 12.1,
        fatalities: '~140,000 (total quake+fire+tsunami)',
        cause: 'Earthquake',
        description: 'Sagami Trough megathrust rupture spawned destructive tsunami waves hitting Sagami Bay and Izu Peninsula.',
      },
      {
        year: 1933,
        date: '1933-03-02',
        name: 'Sanriku Showa Tsunami',
        earthquakeMag: 8.4,
        maxWaveHeightMeters: 28.7,
        fatalities: '3,064',
        cause: 'Earthquake',
        description: 'Outer-rise normal faulting earthquake unleashed devastating local tsunamis along Iwate and Miyagi rias coastlines.',
      },
      {
        year: 1952,
        date: '1952-11-04',
        name: 'Kamchatka Megathrust Tsunami',
        earthquakeMag: 9.0,
        maxWaveHeightMeters: 18.0,
        fatalities: '2,336',
        cause: 'Earthquake',
        description: 'M9.0 giant subduction rupture generated a Pacific-wide transoceanic tsunami reaching Hawaii and California.',
      },
      {
        year: 1983,
        date: '1983-05-26',
        name: 'Sea of Japan (Nihonkai-Chubu) Tsunami',
        earthquakeMag: 7.7,
        maxWaveHeightMeters: 14.9,
        fatalities: '104',
        cause: 'Earthquake',
        description: 'Incipient subduction rupture on eastern margin of Sea of Japan swept away coastal ports in Akita and Aomori.',
      },
      {
        year: 1993,
        date: '1993-07-12',
        name: 'Hokkaido Nansei-Oki (Okushiri) Tsunami',
        earthquakeMag: 7.7,
        maxWaveHeightMeters: 31.7,
        fatalities: '230',
        cause: 'Earthquake',
        description: 'Extreme runup struck Okushiri Island within 4-5 minutes of ground shaking, illustrating near-source peril.',
      },
      {
        year: 2011,
        date: '2011-03-11',
        name: 'Great East Japan (Tōhoku) Tsunami',
        earthquakeMag: 9.1,
        maxWaveHeightMeters: 40.5,
        fatalities: '19,759',
        cause: 'Earthquake',
        description: 'Massive seafloor co-seismic slip (~50m) generated a devastating catastrophic inundation, triggering the Fukushima disaster.',
      },
    ],
    historicalTrends: [
      { year: 1905, period: '1900-1909', eventCount: 14, destructiveCount: 3, maxRunupMeters: 6.8, notableEvents: [] },
      { year: 1915, period: '1910-1919', eventCount: 18, destructiveCount: 4, maxRunupMeters: 8.5, notableEvents: [] },
      { year: 1925, period: '1920-1929', eventCount: 26, destructiveCount: 7, maxRunupMeters: 12.1, notableEvents: [{ year: 1923, date: '1923-09-01', name: 'Great Kantō Tsunami', earthquakeMag: 7.9, maxWaveHeightMeters: 12.1, cause: 'Earthquake', description: 'Sagami Trough rupture' }] },
      { year: 1935, period: '1930-1939', eventCount: 32, destructiveCount: 9, maxRunupMeters: 28.7, notableEvents: [{ year: 1933, date: '1933-03-02', name: 'Sanriku Showa Tsunami', earthquakeMag: 8.4, maxWaveHeightMeters: 28.7, cause: 'Earthquake', description: 'Sanriku coastal disaster' }] },
      { year: 1945, period: '1940-1949', eventCount: 29, destructiveCount: 8, maxRunupMeters: 10.0, notableEvents: [] },
      { year: 1955, period: '1950-1959', eventCount: 31, destructiveCount: 7, maxRunupMeters: 18.0, notableEvents: [{ year: 1952, date: '1952-11-04', name: 'Kamchatka Megathrust', earthquakeMag: 9.0, maxWaveHeightMeters: 18.0, cause: 'Earthquake', description: 'Pacific-wide tsunami' }] },
      { year: 1965, period: '1960-1969', eventCount: 27, destructiveCount: 6, maxRunupMeters: 9.5, notableEvents: [] },
      { year: 1975, period: '1970-1979', eventCount: 24, destructiveCount: 5, maxRunupMeters: 7.2, notableEvents: [] },
      { year: 1985, period: '1980-1989', eventCount: 33, destructiveCount: 8, maxRunupMeters: 14.9, notableEvents: [{ year: 1983, date: '1983-05-26', name: 'Sea of Japan Tsunami', earthquakeMag: 7.7, maxWaveHeightMeters: 14.9, cause: 'Earthquake', description: 'Okushiri/Akita waves' }] },
      { year: 1995, period: '1990-1999', eventCount: 38, destructiveCount: 11, maxRunupMeters: 31.7, notableEvents: [{ year: 1993, date: '1993-07-12', name: 'Okushiri Island Tsunami', earthquakeMag: 7.7, maxWaveHeightMeters: 31.7, cause: 'Earthquake', description: 'Monshu runup' }] },
      { year: 2005, period: '2000-2009', eventCount: 35, destructiveCount: 8, maxRunupMeters: 15.2, notableEvents: [] },
      { year: 2015, period: '2010-2019', eventCount: 46, destructiveCount: 14, maxRunupMeters: 40.5, notableEvents: [{ year: 2011, date: '2011-03-11', name: 'Tōhoku Tsunami', earthquakeMag: 9.1, maxWaveHeightMeters: 40.5, cause: 'Earthquake', description: 'Catastrophic inundation' }] },
      { year: 2024, period: '2020-2025', eventCount: 19, destructiveCount: 4, maxRunupMeters: 5.8, notableEvents: [] },
    ],
  },

  // 2. Sunda Megathrust & Indian Ocean (Indonesia, Sumatra, Java, Andaman, Nicobar)
  'sunda_indian_ocean': {
    regionId: 'sunda_indian_ocean',
    regionName: 'Sunda Megathrust & Indian Ocean Basin',
    oceanBasin: 'Indian Ocean',
    riskLevel: 'Very High',
    riskScore: 97,
    dominantFaultType: 'Subduction Megathrust (Indo-Australian/Eurasian/Sunda)',
    totalHistoricalEvents: 285,
    highestRecordedRunupMeters: 51.0,
    highestRunupEventName: '2004 Indian Ocean (Banda Aceh) Tsunami',
    averageMajorRecurrenceYears: 14,
    primarySubductionTrench: 'Sunda (Java) Trench (5,500 km long)',
    geologicalSummary: 'The Sunda subduction zone is one of the deadliest marine seismic regions in human history. Oblique subduction of the Indo-Australian Plate generates massive megathrust slip and dual-mechanism volcanic/tsunami hazards.',
    tsunamiWarningCenters: ['Indian Ocean Tsunami Warning and Mitigation System (IOTWMS)', 'BMKG Indonesia', 'INCOIS India'],
    notableLandmarks: [
      {
        year: 2004,
        date: '2004-12-26',
        name: 'Boxing Day Indian Ocean Tsunami',
        earthquakeMag: 9.1,
        maxWaveHeightMeters: 51.0,
        fatalities: '~227,898 across 14 nations',
        cause: 'Earthquake',
        description: '1,300 km seafloor rupture unleashed world’s deadliest modern tsunami, devastating Sumatra, Thailand, Sri Lanka, and India.',
      },
      {
        year: 2006,
        date: '2006-07-17',
        name: 'South Java Tsunami Earthquake',
        earthquakeMag: 7.7,
        maxWaveHeightMeters: 21.0,
        fatalities: '668',
        cause: 'Earthquake',
        description: 'A classic "slow tsunami earthquake" with mild felt shaking but disproportionately extreme wave runup along Pangandaran.',
      },
      {
        year: 2010,
        date: '2010-10-25',
        name: 'Mentawai Islands Tsunami',
        earthquakeMag: 7.8,
        maxWaveHeightMeters: 9.3,
        fatalities: '435',
        cause: 'Earthquake',
        description: 'Shallow slow rupture on the shallowest updip edge of the Sunda megathrust produced destructive local surges.',
      },
      {
        year: 2018,
        date: '2018-09-28',
        name: 'Palu Bay Submarine Landslide Tsunami',
        earthquakeMag: 7.5,
        maxWaveHeightMeters: 11.3,
        fatalities: '4,340',
        cause: 'Landslide',
        description: 'Strike-slip Palu-Koro fault triggered massive coastal liquefaction and submarine sediment collapse inside narrow Palu Bay.',
      },
      {
        year: 2018,
        date: '2018-12-22',
        name: 'Anak Krakatau Flank Collapse Tsunami',
        earthquakeMag: 5.0,
        maxWaveHeightMeters: 13.4,
        fatalities: '437',
        cause: 'Volcanic',
        description: 'Catastrophic southwest flank collapse of Anak Krakatau volcano swept Sunda Strait without prior seismic warning.',
      },
    ],
    historicalTrends: [
      { year: 1905, period: '1900-1909', eventCount: 11, destructiveCount: 2, maxRunupMeters: 5.5, notableEvents: [] },
      { year: 1915, period: '1910-1919', eventCount: 13, destructiveCount: 3, maxRunupMeters: 6.2, notableEvents: [] },
      { year: 1925, period: '1920-1929', eventCount: 16, destructiveCount: 4, maxRunupMeters: 7.0, notableEvents: [] },
      { year: 1935, period: '1930-1939', eventCount: 19, destructiveCount: 4, maxRunupMeters: 8.2, notableEvents: [] },
      { year: 1945, period: '1940-1949', eventCount: 15, destructiveCount: 3, maxRunupMeters: 9.0, notableEvents: [] },
      { year: 1955, period: '1950-1959', eventCount: 18, destructiveCount: 4, maxRunupMeters: 6.8, notableEvents: [] },
      { year: 1965, period: '1960-1969', eventCount: 22, destructiveCount: 5, maxRunupMeters: 7.5, notableEvents: [] },
      { year: 1975, period: '1970-1979', eventCount: 27, destructiveCount: 6, maxRunupMeters: 15.0, notableEvents: [] },
      { year: 1985, period: '1980-1989', eventCount: 25, destructiveCount: 6, maxRunupMeters: 8.0, notableEvents: [] },
      { year: 1995, period: '1990-1999', eventCount: 34, destructiveCount: 9, maxRunupMeters: 26.2, notableEvents: [] },
      { year: 2005, period: '2000-2009', eventCount: 49, destructiveCount: 17, maxRunupMeters: 51.0, notableEvents: [{ year: 2004, date: '2004-12-26', name: 'Boxing Day Tsunami', earthquakeMag: 9.1, maxWaveHeightMeters: 51.0, cause: 'Earthquake', description: 'Indian Ocean transoceanic disaster' }] },
      { year: 2015, period: '2010-2019', eventCount: 42, destructiveCount: 13, maxRunupMeters: 13.4, notableEvents: [{ year: 2018, date: '2018-09-28', name: 'Palu Bay Tsunami', earthquakeMag: 7.5, maxWaveHeightMeters: 11.3, cause: 'Landslide', description: 'Palu liquefaction tsunami' }] },
      { year: 2024, period: '2020-2025', eventCount: 14, destructiveCount: 3, maxRunupMeters: 4.2, notableEvents: [] },
    ],
  },

  // 3. South American Trench & Peru-Chile Subduction (Chile, Peru, Ecuador, Colombia)
  'south_america_trench': {
    regionId: 'south_america_trench',
    regionName: 'Peru-Chile Trench & South American Margin',
    oceanBasin: 'Pacific Ocean (Southeastern)',
    riskLevel: 'Very High',
    riskScore: 96,
    dominantFaultType: 'Subduction Megathrust (Nazca/South American)',
    totalHistoricalEvents: 268,
    highestRecordedRunupMeters: 35.0,
    highestRunupEventName: '1960 Great Chilean (Valdivia) Tsunami',
    averageMajorRecurrenceYears: 16,
    primarySubductionTrench: 'Peru-Chile (Atacama) Trench (5,900 km long)',
    geologicalSummary: 'Nazca plate plunges beneath the South American continent at ~6.5 cm/yr. Site of the largest instrumental earthquake ever recorded (1960 M9.5 Valdivia), generating transpacific waves that devastated Hawaii, Japan, and the Philippines.',
    tsunamiWarningCenters: ['SHOA Chile', 'DHN Peru', 'PTWC (Pacific Tsunami Warning Center)'],
    notableLandmarks: [
      {
        year: 1960,
        date: '1960-05-22',
        name: 'Great Valdivia (Chile) Tsunami',
        earthquakeMag: 9.5,
        maxWaveHeightMeters: 35.0,
        fatalities: '~6,000 (total)',
        cause: 'Earthquake',
        description: 'Largest earthquake recorded in history produced devastating waves hitting Chile, Hawaii (61 dead), and Japan (142 dead).',
      },
      {
        year: 1979,
        date: '1979-12-12',
        name: 'Tumaco (Colombia-Ecuador) Tsunami',
        earthquakeMag: 8.2,
        maxWaveHeightMeters: 6.0,
        fatalities: '500-600',
        cause: 'Earthquake',
        description: 'Megathrust rupture along northern Nazca plate wiped out low-lying fishing villages along San Juan and Tumaco coasts.',
      },
      {
        year: 2010,
        date: '2010-02-27',
        name: 'Maule (Chile) Megathrust Tsunami',
        earthquakeMag: 8.8,
        maxWaveHeightMeters: 29.0,
        fatalities: '525',
        cause: 'Earthquake',
        description: '500 km rupture zone along central Chile flooded Constitución and Juan Fernández Islands with powerful surging waves.',
      },
      {
        year: 2014,
        date: '2014-04-01',
        name: 'Iquique (Northern Chile) Tsunami',
        earthquakeMag: 8.2,
        maxWaveHeightMeters: 4.6,
        fatalities: '6',
        cause: 'Earthquake',
        description: 'Partial rupture of historical northern Chile seismic gap provoked nationwide coastal evacuations of over 900,000 people.',
      },
      {
        year: 2015,
        date: '2015-09-16',
        name: 'Illapel (Chile) Tsunami',
        earthquakeMag: 8.3,
        maxWaveHeightMeters: 13.6,
        fatalities: '15',
        cause: 'Earthquake',
        description: 'Severe local runup flooded the port of Coquimbo within 15 minutes of rupture.',
      },
    ],
    historicalTrends: [
      { year: 1905, period: '1900-1909', eventCount: 15, destructiveCount: 4, maxRunupMeters: 8.0, notableEvents: [] },
      { year: 1915, period: '1910-1919', eventCount: 12, destructiveCount: 3, maxRunupMeters: 6.5, notableEvents: [] },
      { year: 1925, period: '1920-1929', eventCount: 17, destructiveCount: 4, maxRunupMeters: 9.0, notableEvents: [] },
      { year: 1935, period: '1930-1939', eventCount: 16, destructiveCount: 3, maxRunupMeters: 5.5, notableEvents: [] },
      { year: 1945, period: '1940-1949', eventCount: 18, destructiveCount: 4, maxRunupMeters: 7.2, notableEvents: [] },
      { year: 1955, period: '1950-1959', eventCount: 14, destructiveCount: 3, maxRunupMeters: 6.0, notableEvents: [] },
      { year: 1965, period: '1960-1969', eventCount: 26, destructiveCount: 8, maxRunupMeters: 35.0, notableEvents: [{ year: 1960, date: '1960-05-22', name: 'Valdivia Megathrust', earthquakeMag: 9.5, maxWaveHeightMeters: 35.0, cause: 'Earthquake', description: 'Transpacific mega-tsunami' }] },
      { year: 1975, period: '1970-1979', eventCount: 21, destructiveCount: 5, maxRunupMeters: 6.0, notableEvents: [{ year: 1979, date: '1979-12-12', name: 'Tumaco Tsunami', earthquakeMag: 8.2, maxWaveHeightMeters: 6.0, cause: 'Earthquake', description: 'Colombia-Ecuador border surge' }] },
      { year: 1985, period: '1980-1989', eventCount: 19, destructiveCount: 4, maxRunupMeters: 4.8, notableEvents: [] },
      { year: 1995, period: '1990-1999', eventCount: 25, destructiveCount: 6, maxRunupMeters: 8.6, notableEvents: [] },
      { year: 2005, period: '2000-2009', eventCount: 28, destructiveCount: 6, maxRunupMeters: 8.0, notableEvents: [] },
      { year: 2015, period: '2010-2019', eventCount: 41, destructiveCount: 12, maxRunupMeters: 29.0, notableEvents: [{ year: 2010, date: '2010-02-27', name: 'Maule Tsunami', earthquakeMag: 8.8, maxWaveHeightMeters: 29.0, cause: 'Earthquake', description: 'Central Chile inundation' }] },
      { year: 2024, period: '2020-2025', eventCount: 16, destructiveCount: 3, maxRunupMeters: 3.8, notableEvents: [] },
    ],
  },

  // 4. Cascadia & Alaska-Aleutian Megathrust (Alaska, Aleutians, Pacific Northwest USA & Canada)
  'alaska_cascadia': {
    regionId: 'alaska_cascadia',
    regionName: 'Alaska-Aleutian & Cascadia Subduction Zone',
    oceanBasin: 'Pacific Ocean (Northeastern)',
    riskLevel: 'Very High',
    riskScore: 95,
    dominantFaultType: 'Subduction Megathrust (Pacific/North American & Juan de Fuca)',
    totalHistoricalEvents: 215,
    highestRecordedRunupMeters: 67.0,
    highestRunupEventName: '1964 Great Alaska (Prince William Sound) Tsunami',
    averageMajorRecurrenceYears: 18,
    primarySubductionTrench: 'Aleutian Trench & Cascadia Megathrust',
    geologicalSummary: 'Underthrusting of the Pacific plate along the 3,400 km Aleutian Trench and Juan de Fuca plate at Cascadia. Features both massive transoceanic tsunamis and extreme localized landslide-generated megatsunamis (e.g. Lituya Bay 524m in 1958).',
    tsunamiWarningCenters: ['National Tsunami Warning Center (NTWC, Palmer AK)', 'PTWC Hawaii'],
    notableLandmarks: [
      {
        year: 1946,
        date: '1946-04-01',
        name: 'Aleutian Islands (Unimak) Tsunami',
        earthquakeMag: 8.6,
        maxWaveHeightMeters: 42.0,
        fatalities: '165 (159 in Hilo, Hawaii)',
        cause: 'Earthquake',
        description: 'Destroyed Scotch Cap Lighthouse (42m) and raced across the Pacific to strike Hilo, prompting the creation of the Pacific Tsunami Warning System.',
      },
      {
        year: 1958,
        date: '1958-07-09',
        name: 'Lituya Bay Mega-Tsunami',
        earthquakeMag: 7.8,
        maxWaveHeightMeters: 524.0,
        fatalities: '5',
        cause: 'Landslide',
        description: 'Fairweather Fault rupture triggered a 30 million m³ rockfall into Gilbert Inlet, creating the tallest wave splash runup recorded on Earth (524 meters).',
      },
      {
        year: 1964,
        date: '1964-03-27',
        name: 'Great Alaska (Good Friday) Tsunami',
        earthquakeMag: 9.2,
        maxWaveHeightMeters: 67.0,
        fatalities: '131',
        cause: 'Earthquake',
        description: 'Second largest recorded earthquake caused combined tectonic and submarine fjord landslide tsunamis in Valdez, Seward, and Crescent City CA.',
      },
      {
        year: 2020,
        date: '2020-07-22',
        name: 'Shumagin Islands Alaska Tsunami',
        earthquakeMag: 7.8,
        maxWaveHeightMeters: 0.6,
        fatalities: '0',
        cause: 'Earthquake',
        description: 'Ruptured a locked segment of the Alaska-Aleutian subduction interface, successfully alerting coastal communities.',
      },
      {
        year: 2021,
        date: '2021-07-29',
        name: 'Chignik Alaska Peninsula Tsunami',
        earthquakeMag: 8.2,
        maxWaveHeightMeters: 0.5,
        fatalities: '0',
        cause: 'Earthquake',
        description: 'Largest US earthquake in 50 years triggered widespread alerts across Alaska, Hawaii, and Guam.',
      },
    ],
    historicalTrends: [
      { year: 1905, period: '1900-1909', eventCount: 10, destructiveCount: 2, maxRunupMeters: 4.5, notableEvents: [] },
      { year: 1915, period: '1910-1919', eventCount: 9, destructiveCount: 2, maxRunupMeters: 4.0, notableEvents: [] },
      { year: 1925, period: '1920-1929', eventCount: 12, destructiveCount: 3, maxRunupMeters: 5.5, notableEvents: [] },
      { year: 1935, period: '1930-1939', eventCount: 14, destructiveCount: 3, maxRunupMeters: 6.0, notableEvents: [] },
      { year: 1945, period: '1940-1949', eventCount: 21, destructiveCount: 6, maxRunupMeters: 42.0, notableEvents: [{ year: 1946, date: '1946-04-01', name: 'Unimak Aleutian Tsunami', earthquakeMag: 8.6, maxWaveHeightMeters: 42.0, cause: 'Earthquake', description: 'Scotch cap destroyed' }] },
      { year: 1955, period: '1950-1959', eventCount: 24, destructiveCount: 6, maxRunupMeters: 15.0, notableEvents: [{ year: 1958, date: '1958-07-09', name: 'Lituya Bay Mega-Tsunami', earthquakeMag: 7.8, maxWaveHeightMeters: 524.0, cause: 'Landslide', description: '524m tree clearance' }] },
      { year: 1965, period: '1960-1969', eventCount: 29, destructiveCount: 9, maxRunupMeters: 67.0, notableEvents: [{ year: 1964, date: '1964-03-27', name: 'Great Alaska Tsunami', earthquakeMag: 9.2, maxWaveHeightMeters: 67.0, cause: 'Earthquake', description: 'Good Friday disaster' }] },
      { year: 1975, period: '1970-1979', eventCount: 15, destructiveCount: 3, maxRunupMeters: 3.5, notableEvents: [] },
      { year: 1985, period: '1980-1989', eventCount: 18, destructiveCount: 4, maxRunupMeters: 4.2, notableEvents: [] },
      { year: 1995, period: '1990-1999', eventCount: 19, destructiveCount: 4, maxRunupMeters: 5.0, notableEvents: [] },
      { year: 2005, period: '2000-2009', eventCount: 22, destructiveCount: 4, maxRunupMeters: 4.5, notableEvents: [] },
      { year: 2015, period: '2010-2019', eventCount: 28, destructiveCount: 5, maxRunupMeters: 3.2, notableEvents: [] },
      { year: 2024, period: '2020-2025', eventCount: 14, destructiveCount: 2, maxRunupMeters: 1.8, notableEvents: [{ year: 2021, date: '2021-07-29', name: 'Chignik Alaska M8.2', earthquakeMag: 8.2, maxWaveHeightMeters: 0.5, cause: 'Earthquake', description: 'Aleutian arc rupture' }] },
    ],
  },

  // 5. Southwest Pacific & Tonga-Kermadec Arc (Tonga, Samoa, Fiji, Vanuatu, Solomon Islands, New Zealand, PNG)
  'southwest_pacific': {
    regionId: 'southwest_pacific',
    regionName: 'Southwest Pacific & Tonga-Kermadec Arc',
    oceanBasin: 'Pacific Ocean (Southwestern)',
    riskLevel: 'Very High',
    riskScore: 94,
    dominantFaultType: 'Subduction Megathrust & Back-Arc Rifting',
    totalHistoricalEvents: 246,
    highestRecordedRunupMeters: 22.0,
    highestRunupEventName: '2009 Samoa-Tonga Islands Tsunami',
    averageMajorRecurrenceYears: 11,
    primarySubductionTrench: 'Tonga Trench, Kermadec Trench, New Hebrides Trench',
    geologicalSummary: 'World’s fastest convergent plate boundary (up to 24 cm/yr at northern Tonga). Extremely dense seismic activity, complex faulting geometry, deep ocean trenches (>10,000m), and explosive submarine volcanism.',
    tsunamiWarningCenters: ['Pacific Tsunami Warning Center (PTWC)', 'GNS Science New Zealand', 'Tonga Meteorological Services'],
    notableLandmarks: [
      {
        year: 1998,
        date: '1998-07-17',
        name: 'Papua New Guinea (Aitape) Tsunami',
        earthquakeMag: 7.1,
        maxWaveHeightMeters: 15.0,
        fatalities: '2,183',
        cause: 'Landslide',
        description: 'Moderate M7.1 quake triggered a giant undersea sediment slump off Sissano Lagoon, proving that small quakes can spawn lethal local tsunamis.',
      },
      {
        year: 2007,
        date: '2007-04-02',
        name: 'Solomon Islands (Gizo) Tsunami',
        earthquakeMag: 8.1,
        maxWaveHeightMeters: 12.0,
        fatalities: '52',
        cause: 'Earthquake',
        description: 'Shallow megathrust rupture along Western Province destroyed thousands of homes and inundated coastal villages.',
      },
      {
        year: 2009,
        date: '2009-09-29',
        name: 'Samoa & Tonga Islands Tsunami',
        earthquakeMag: 8.1,
        maxWaveHeightMeters: 22.0,
        fatalities: '189',
        cause: 'Earthquake',
        description: 'Rare outer-rise normal fault followed immediately by megathrust slip sent huge waves crashing into Upolu, Tutuila, and Niuatoputapu.',
      },
      {
        year: 2022,
        date: '2022-01-15',
        name: 'Hunga Tonga-Hunga Haʻapai Eruption Tsunami',
        earthquakeMag: 5.8,
        maxWaveHeightMeters: 19.8,
        fatalities: '6',
        cause: 'Volcanic',
        description: 'Massive atmospheric shockwave (Lamb wave) coupled with volcanic caldera collapse generated a global transoceanic tsunami.',
      },
    ],
    historicalTrends: [
      { year: 1905, period: '1900-1909', eventCount: 11, destructiveCount: 3, maxRunupMeters: 5.0, notableEvents: [] },
      { year: 1915, period: '1910-1919', eventCount: 14, destructiveCount: 4, maxRunupMeters: 6.2, notableEvents: [] },
      { year: 1925, period: '1920-1929', eventCount: 15, destructiveCount: 4, maxRunupMeters: 7.0, notableEvents: [] },
      { year: 1935, period: '1930-1939', eventCount: 17, destructiveCount: 4, maxRunupMeters: 6.5, notableEvents: [] },
      { year: 1945, period: '1940-1949', eventCount: 16, destructiveCount: 4, maxRunupMeters: 5.8, notableEvents: [] },
      { year: 1955, period: '1950-1959', eventCount: 20, destructiveCount: 5, maxRunupMeters: 8.0, notableEvents: [] },
      { year: 1965, period: '1960-1969', eventCount: 23, destructiveCount: 6, maxRunupMeters: 7.5, notableEvents: [] },
      { year: 1975, period: '1970-1979', eventCount: 26, destructiveCount: 7, maxRunupMeters: 9.0, notableEvents: [] },
      { year: 1985, period: '1980-1989', eventCount: 22, destructiveCount: 5, maxRunupMeters: 6.5, notableEvents: [] },
      { year: 1995, period: '1990-1999', eventCount: 36, destructiveCount: 11, maxRunupMeters: 15.0, notableEvents: [{ year: 1998, date: '1998-07-17', name: 'Aitape PNG Tsunami', earthquakeMag: 7.1, maxWaveHeightMeters: 15.0, cause: 'Landslide', description: 'Submarine slump disaster' }] },
      { year: 2005, period: '2000-2009', eventCount: 44, destructiveCount: 14, maxRunupMeters: 22.0, notableEvents: [{ year: 2009, date: '2009-09-29', name: 'Samoa Tsunami', earthquakeMag: 8.1, maxWaveHeightMeters: 22.0, cause: 'Earthquake', description: 'Dual faulting rupture' }] },
      { year: 2015, period: '2010-2019', eventCount: 38, destructiveCount: 9, maxRunupMeters: 8.5, notableEvents: [] },
      { year: 2024, period: '2020-2025', eventCount: 19, destructiveCount: 5, maxRunupMeters: 19.8, notableEvents: [{ year: 2022, date: '2022-01-15', name: 'Hunga Tonga Tsunami', earthquakeMag: 5.8, maxWaveHeightMeters: 19.8, cause: 'Volcanic', description: 'Atmospheric Lamb wave tsunami' }] },
    ],
  },

  // 6. Mediterranean & Hellenic Arc (Greece, Turkey, Italy, Cyprus, North Africa)
  'mediterranean_hellenic': {
    regionId: 'mediterranean_hellenic',
    regionName: 'Hellenic Arc & Mediterranean Basin',
    oceanBasin: 'Mediterranean Sea',
    riskLevel: 'High',
    riskScore: 82,
    dominantFaultType: 'Complex Subduction & Extension (African/Aegean/Eurasian)',
    totalHistoricalEvents: 172,
    highestRecordedRunupMeters: 13.0,
    highestRunupEventName: '1908 Messina (Sicily-Calabria) Tsunami',
    averageMajorRecurrenceYears: 24,
    primarySubductionTrench: 'Hellenic Trench & Calabrian Arc',
    geologicalSummary: 'Enclosed sea basin geometry with short travel times (10 to 60 minutes) to densely populated coastlines. Complex convergence of the African plate beneath southern Europe with shallow offshore crustal faults.',
    tsunamiWarningCenters: ['NEAMTWS (UNESCO)', 'NOA Greece', 'INGV Italy', 'KOERI Turkey', 'CENALT France'],
    notableLandmarks: [
      {
        year: 1908,
        date: '1908-12-28',
        name: 'Messina Strait Tsunami',
        earthquakeMag: 7.1,
        maxWaveHeightMeters: 13.0,
        fatalities: '~80,000 (total earthquake+tsunami)',
        cause: 'Earthquake',
        description: 'Strait of Messina gridded rupture triggered immense co-seismic submarine landslide destroying coastal Messina and Reggio Calabria.',
      },
      {
        year: 1956,
        date: '1956-07-09',
        name: 'Amorgos (Cyclades Greece) Tsunami',
        earthquakeMag: 7.7,
        maxWaveHeightMeters: 25.0,
        fatalities: '53',
        cause: 'Landslide',
        description: 'Largest 20th-century Greek earthquake triggered multiple submarine landslides producing extreme local runup on Amorgos.',
      },
      {
        year: 2020,
        date: '2020-10-30',
        name: 'Samos-İzmir Aegean Tsunami',
        earthquakeMag: 7.0,
        maxWaveHeightMeters: 3.8,
        fatalities: '1 (tsunami drowning)',
        cause: 'Earthquake',
        description: 'Normal faulting in the Icarian Sea flooded Samos port (Vathy) and Seferihisar (Turkey) under 2 meters of seawater.',
      },
    ],
    historicalTrends: [
      { year: 1905, period: '1900-1909', eventCount: 14, destructiveCount: 4, maxRunupMeters: 13.0, notableEvents: [{ year: 1908, date: '1908-12-28', name: 'Messina Tsunami', earthquakeMag: 7.1, maxWaveHeightMeters: 13.0, cause: 'Earthquake', description: 'Strait of Messina destruction' }] },
      { year: 1915, period: '1910-1919', eventCount: 8, destructiveCount: 2, maxRunupMeters: 4.0, notableEvents: [] },
      { year: 1925, period: '1920-1929', eventCount: 11, destructiveCount: 2, maxRunupMeters: 4.5, notableEvents: [] },
      { year: 1935, period: '1930-1939', eventCount: 9, destructiveCount: 2, maxRunupMeters: 3.5, notableEvents: [] },
      { year: 1945, period: '1940-1949', eventCount: 10, destructiveCount: 2, maxRunupMeters: 4.2, notableEvents: [] },
      { year: 1955, period: '1950-1959', eventCount: 16, destructiveCount: 5, maxRunupMeters: 25.0, notableEvents: [{ year: 1956, date: '1956-07-09', name: 'Amorgos Tsunami', earthquakeMag: 7.7, maxWaveHeightMeters: 25.0, cause: 'Landslide', description: 'Aegean slide waves' }] },
      { year: 1965, period: '1960-1969', eventCount: 12, destructiveCount: 3, maxRunupMeters: 3.8, notableEvents: [] },
      { year: 1975, period: '1970-1979', eventCount: 11, destructiveCount: 2, maxRunupMeters: 3.0, notableEvents: [] },
      { year: 1985, period: '1980-1989', eventCount: 13, destructiveCount: 2, maxRunupMeters: 2.8, notableEvents: [] },
      { year: 1995, period: '1990-1999', eventCount: 17, destructiveCount: 3, maxRunupMeters: 3.5, notableEvents: [] },
      { year: 2005, period: '2000-2009', eventCount: 18, destructiveCount: 3, maxRunupMeters: 4.0, notableEvents: [] },
      { year: 2015, period: '2010-2019', eventCount: 22, destructiveCount: 4, maxRunupMeters: 2.5, notableEvents: [] },
      { year: 2024, period: '2020-2025', eventCount: 11, destructiveCount: 2, maxRunupMeters: 3.8, notableEvents: [{ year: 2020, date: '2020-10-30', name: 'Samos Tsunami', earthquakeMag: 7.0, maxWaveHeightMeters: 3.8, cause: 'Earthquake', description: 'Aegean surge' }] },
    ],
  },

  // 7. Caribbean & Puerto Rico Trench Arc (Caribbean, Puerto Rico, Dominican Rep, Lesser Antilles)
  'caribbean_puerto_rico': {
    regionId: 'caribbean_puerto_rico',
    regionName: 'Puerto Rico Trench & Caribbean Arc',
    oceanBasin: 'Atlantic Ocean / Caribbean Sea',
    riskLevel: 'High',
    riskScore: 78,
    dominantFaultType: 'Oblique Subduction & Transform Faulting',
    totalHistoricalEvents: 98,
    highestRecordedRunupMeters: 12.0,
    highestRunupEventName: '1918 Mona Passage (Puerto Rico) Tsunami',
    averageMajorRecurrenceYears: 32,
    primarySubductionTrench: 'Puerto Rico Trench (8,376m deep) & Muertos Trough',
    geologicalSummary: 'Oblique convergence between North American and Caribbean plates. Deepest point in the Atlantic Ocean (Milwaukee Deep, 8.4 km). High vulnerability due to steep submarine slopes prone to co-seismic slumps.',
    tsunamiWarningCenters: ['Pacific Tsunami Warning Center (PTWC Caribbean)', 'Puerto Rico Seismic Network (PRSN)'],
    notableLandmarks: [
      {
        year: 1918,
        date: '1918-10-11',
        name: 'Mona Passage (Puerto Rico) Tsunami',
        earthquakeMag: 7.5,
        maxWaveHeightMeters: 6.0,
        fatalities: '116 (tsunami + quake)',
        cause: 'Landslide',
        description: 'Mona Canyon submarine landslide sent 6-meter waves into Aguadilla and Mayagüez within 4 minutes.',
      },
      {
        year: 1946,
        date: '1946-08-04',
        name: 'Dominican Republic (Matancitas) Tsunami',
        earthquakeMag: 8.1,
        maxWaveHeightMeters: 5.0,
        fatalities: '~1,800',
        cause: 'Earthquake',
        description: 'Large thrust rupture along northern Hispaniola swept away the entire coastal town of Matancitas.',
      },
    ],
    historicalTrends: [
      { year: 1905, period: '1900-1909', eventCount: 6, destructiveCount: 1, maxRunupMeters: 2.0, notableEvents: [] },
      { year: 1915, period: '1910-1919', eventCount: 11, destructiveCount: 3, maxRunupMeters: 6.0, notableEvents: [{ year: 1918, date: '1918-10-11', name: 'Mona Passage Tsunami', earthquakeMag: 7.5, maxWaveHeightMeters: 6.0, cause: 'Landslide', description: 'Aguadilla flood' }] },
      { year: 1925, period: '1920-1929', eventCount: 7, destructiveCount: 1, maxRunupMeters: 2.5, notableEvents: [] },
      { year: 1935, period: '1930-1939', eventCount: 6, destructiveCount: 1, maxRunupMeters: 2.0, notableEvents: [] },
      { year: 1945, period: '1940-1949', eventCount: 12, destructiveCount: 4, maxRunupMeters: 5.0, notableEvents: [{ year: 1946, date: '1946-08-04', name: 'Matancitas Tsunami', earthquakeMag: 8.1, maxWaveHeightMeters: 5.0, cause: 'Earthquake', description: 'Dominican disaster' }] },
      { year: 1955, period: '1950-1959', eventCount: 8, destructiveCount: 1, maxRunupMeters: 2.2, notableEvents: [] },
      { year: 1965, period: '1960-1969', eventCount: 7, destructiveCount: 1, maxRunupMeters: 2.0, notableEvents: [] },
      { year: 1975, period: '1970-1979', eventCount: 6, destructiveCount: 1, maxRunupMeters: 1.8, notableEvents: [] },
      { year: 1985, period: '1980-1989', eventCount: 8, destructiveCount: 1, maxRunupMeters: 2.1, notableEvents: [] },
      { year: 1995, period: '1990-1999', eventCount: 9, destructiveCount: 2, maxRunupMeters: 3.0, notableEvents: [] },
      { year: 2005, period: '2000-2009', eventCount: 10, destructiveCount: 2, maxRunupMeters: 2.4, notableEvents: [] },
      { year: 2015, period: '2010-2019', eventCount: 12, destructiveCount: 2, maxRunupMeters: 2.0, notableEvents: [] },
      { year: 2024, period: '2020-2025', eventCount: 6, destructiveCount: 1, maxRunupMeters: 1.5, notableEvents: [] },
    ],
  },

  // 8. Global Oceanic Baseline / Intraplate / Oceanic Ridges
  'global_oceanic': {
    regionId: 'global_oceanic',
    regionName: 'Global Oceanic & Intraplate Basin',
    oceanBasin: 'Global Oceans & Margins',
    riskLevel: 'Moderate',
    riskScore: 55,
    dominantFaultType: 'Strike-Slip / Spreading Ridge / Intraplate',
    totalHistoricalEvents: 110,
    highestRecordedRunupMeters: 8.5,
    highestRunupEventName: '1929 Grand Banks (Newfoundland) Tsunami',
    averageMajorRecurrenceYears: 45,
    primarySubductionTrench: 'Mid-Ocean Ridges & Passive Continental Margins',
    geologicalSummary: 'Low background subduction seismicity but subject to rare catastrophic submarine sediment slumps along continental slopes and volcanic flank instabilities.',
    tsunamiWarningCenters: ['UNESCO/IOC Global Tsunami Warning System', 'PTWC'],
    notableLandmarks: [
      {
        year: 1929,
        date: '1929-11-18',
        name: 'Grand Banks (Newfoundland) Tsunami',
        earthquakeMag: 7.2,
        maxWaveHeightMeters: 13.0,
        fatalities: '28',
        cause: 'Landslide',
        description: 'Intraplate shelf rupture triggered a colossal 200 km³ turbidity current that snapped 12 transatlantic telegraph cables and drowned Burin Peninsula.',
      },
    ],
    historicalTrends: [
      { year: 1905, period: '1900-1909', eventCount: 5, destructiveCount: 1, maxRunupMeters: 1.5, notableEvents: [] },
      { year: 1915, period: '1910-1919', eventCount: 6, destructiveCount: 1, maxRunupMeters: 2.0, notableEvents: [] },
      { year: 1925, period: '1920-1929', eventCount: 10, destructiveCount: 3, maxRunupMeters: 13.0, notableEvents: [{ year: 1929, date: '1929-11-18', name: 'Grand Banks Tsunami', earthquakeMag: 7.2, maxWaveHeightMeters: 13.0, cause: 'Landslide', description: 'Turbidity current' }] },
      { year: 1935, period: '1930-1939', eventCount: 7, destructiveCount: 1, maxRunupMeters: 2.0, notableEvents: [] },
      { year: 1945, period: '1940-1949', eventCount: 6, destructiveCount: 1, maxRunupMeters: 1.8, notableEvents: [] },
      { year: 1955, period: '1950-1959', eventCount: 8, destructiveCount: 1, maxRunupMeters: 2.5, notableEvents: [] },
      { year: 1965, period: '1960-1969', eventCount: 9, destructiveCount: 2, maxRunupMeters: 3.0, notableEvents: [] },
      { year: 1975, period: '1970-1979', eventCount: 7, destructiveCount: 1, maxRunupMeters: 2.0, notableEvents: [] },
      { year: 1985, period: '1980-1989', eventCount: 9, destructiveCount: 2, maxRunupMeters: 2.4, notableEvents: [] },
      { year: 1995, period: '1990-1999', eventCount: 12, destructiveCount: 2, maxRunupMeters: 3.5, notableEvents: [] },
      { year: 2005, period: '2000-2009', eventCount: 14, destructiveCount: 3, maxRunupMeters: 4.0, notableEvents: [] },
      { year: 2015, period: '2010-2019', eventCount: 15, destructiveCount: 3, maxRunupMeters: 3.2, notableEvents: [] },
      { year: 2024, period: '2020-2025', eventCount: 7, destructiveCount: 1, maxRunupMeters: 1.5, notableEvents: [] },
    ],
  },
};

/**
 * Maps an earthquake's coordinates, country, or location name to the corresponding
 * seismic region tsunami profile.
 */
export function getSeismicRegionTsunamiProfile(earthquake: Earthquake): SeismicRegionTsunamiProfile {
  const [lon, lat] = earthquake.coordinates;
  const country = (earthquake.country || '').toLowerCase();
  const place = (earthquake.place || '').toLowerCase();
  const location = (earthquake.locationName || '').toLowerCase();

  // 1. Northwest Pacific (Japan, Kuril, Kamchatka, Sakhalin, Ryukyu, Taiwan)
  if (
    country.includes('japan') ||
    country.includes('taiwan') ||
    location.includes('japan') ||
    location.includes('kuril') ||
    location.includes('kamchatka') ||
    location.includes('ryukyu') ||
    location.includes('honshu') ||
    location.includes('hokkaido') ||
    location.includes('okinawa') ||
    (lat >= 20 && lat <= 60 && lon >= 120 && lon <= 170)
  ) {
    return SEISMIC_REGION_TSUNAMI_PROFILES['nw_pacific'];
  }

  // 2. Sunda Megathrust & Indian Ocean (Indonesia, Sumatra, Java, Andaman, Nicobar, Sri Lanka, Thailand, Malaysia)
  if (
    country.includes('indonesia') ||
    country.includes('malaysia') ||
    country.includes('thailand') ||
    country.includes('sri lanka') ||
    country.includes('myanmar') ||
    location.includes('sumatra') ||
    location.includes('java') ||
    location.includes('sulawesi') ||
    location.includes('bali') ||
    location.includes('banda') ||
    location.includes('molucca') ||
    location.includes('andaman') ||
    location.includes('nicobar') ||
    location.includes('sunda') ||
    (lat >= -15 && lat <= 15 && lon >= 90 && lon <= 135)
  ) {
    return SEISMIC_REGION_TSUNAMI_PROFILES['sunda_indian_ocean'];
  }

  // 3. South American Trench (Chile, Peru, Ecuador, Colombia)
  if (
    country.includes('chile') ||
    country.includes('peru') ||
    country.includes('ecuador') ||
    country.includes('colombia') ||
    location.includes('chile') ||
    location.includes('peru') ||
    location.includes('atacama') ||
    location.includes('valparaiso') ||
    location.includes('coquimbo') ||
    location.includes('biobío') ||
    (lat >= -56 && lat <= 12 && lon >= -85 && lon <= -65)
  ) {
    return SEISMIC_REGION_TSUNAMI_PROFILES['south_america_trench'];
  }

  // 4. Alaska & Cascadia (Alaska, Aleutians, Washington, Oregon, Northern California, British Columbia)
  if (
    location.includes('alaska') ||
    location.includes('aleutian') ||
    location.includes('cascadia') ||
    location.includes('oregon') ||
    location.includes('washington') ||
    location.includes('kodiak') ||
    location.includes('anchorage') ||
    (lat >= 40 && lat <= 72 && lon >= -180 && lon <= -120)
  ) {
    return SEISMIC_REGION_TSUNAMI_PROFILES['alaska_cascadia'];
  }

  // 5. Southwest Pacific & Tonga Arc (Tonga, Samoa, Fiji, Vanuatu, Solomon Islands, New Zealand, Papua New Guinea, Kermadec)
  if (
    country.includes('tonga') ||
    country.includes('samoa') ||
    country.includes('fiji') ||
    country.includes('vanuatu') ||
    country.includes('solomon') ||
    country.includes('new zealand') ||
    country.includes('papua new guinea') ||
    location.includes('tonga') ||
    location.includes('kermadec') ||
    location.includes('fiji') ||
    location.includes('vanuatu') ||
    location.includes('samoa') ||
    location.includes('loyalty') ||
    location.includes('new caledonia') ||
    (lat >= -50 && lat <= 0 && lon >= 140 && lon <= -170) ||
    (lat >= -50 && lat <= 0 && lon >= 160 && lon <= 180)
  ) {
    return SEISMIC_REGION_TSUNAMI_PROFILES['southwest_pacific'];
  }

  // 6. Mediterranean & Hellenic Arc (Greece, Turkey, Italy, Cyprus, Malta, Egypt, Tunisia)
  if (
    country.includes('greece') ||
    country.includes('turkey') ||
    country.includes('italy') ||
    country.includes('cyprus') ||
    country.includes('malta') ||
    location.includes('aegean') ||
    location.includes('crete') ||
    location.includes('hellenic') ||
    location.includes('ionian') ||
    location.includes('sicily') ||
    location.includes('calabria') ||
    location.includes('mediterranean') ||
    (lat >= 30 && lat <= 46 && lon >= -6 && lon <= 36)
  ) {
    return SEISMIC_REGION_TSUNAMI_PROFILES['mediterranean_hellenic'];
  }

  // 7. Caribbean & Puerto Rico Trench
  if (
    country.includes('puerto rico') ||
    country.includes('dominican') ||
    country.includes('haiti') ||
    country.includes('cuba') ||
    country.includes('jamaica') ||
    location.includes('puerto rico') ||
    location.includes('caribbean') ||
    location.includes('antilles') ||
    location.includes('mona') ||
    (lat >= 10 && lat <= 24 && lon >= -88 && lon <= -58)
  ) {
    return SEISMIC_REGION_TSUNAMI_PROFILES['caribbean_puerto_rico'];
  }

  // Default fallback to Global Oceanic Baseline
  return SEISMIC_REGION_TSUNAMI_PROFILES['global_oceanic'];
}

/**
 * Calculates real-time tsunami generation potential for a given earthquake event.
 */
export function evaluateEventTsunamiPotential(earthquake: Earthquake) {
  const mag = earthquake.mag;
  const depth = earthquake.coordinates[2];
  const hasTsunamiFlag = earthquake.tsunami === 1;

  let potential: 'High Potential / Warning' | 'Elevated Threat' | 'Low Threat' | 'Negligible';
  let potentialColor: string;
  let summary: string;

  if (hasTsunamiFlag || (mag >= 7.5 && depth <= 60)) {
    potential = 'High Potential / Warning';
    potentialColor = '#ef4444'; // Red
    summary = 'High risk: shallow subsea rupture capable of major vertical seafloor displacement and energetic tsunami wave excitation.';
  } else if (mag >= 6.8 && depth <= 70) {
    potential = 'Elevated Threat';
    potentialColor = '#f97316'; // Orange
    summary = 'Moderate-to-elevated risk: localized coastal waves possible, especially in enclosed bays or if triggering submarine sediment slumps.';
  } else if (mag >= 6.0 && depth <= 80) {
    potential = 'Low Threat';
    potentialColor = '#eab308'; // Yellow
    summary = 'Low risk: minor non-destructive sea level oscillations possible near epicenter.';
  } else {
    potential = 'Negligible';
    potentialColor = '#10b981'; // Green
    summary = 'Negligible tsunami generation potential due to insufficient magnitude or deep inland/deep focal depth.';
  }

  return {
    potential,
    potentialColor,
    summary,
    hasOfficialWarning: hasTsunamiFlag,
  };
}
