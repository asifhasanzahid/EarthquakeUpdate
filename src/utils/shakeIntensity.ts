import { Earthquake } from '../types/earthquake';

/**
 * Modified Mercalli Intensity (MMI) Scale Definitions
 * Based on USGS ShakeMap & Standard Seismological Attenuation Models
 */
export interface MMILevelInfo {
  roman: string;
  numeric: number;
  label: string;
  shaking: 'Not Felt' | 'Weak' | 'Light' | 'Moderate' | 'Strong' | 'Very Strong' | 'Severe' | 'Violent' | 'Extreme';
  potentialDamage: string;
  pgaRange: string; // Peak Ground Acceleration (%g)
  color: string;
  badgeBg: string;
}

export const MMI_SCALE: Record<number, MMILevelInfo> = {
  1: {
    roman: 'I',
    numeric: 1,
    label: 'Instrumental',
    shaking: 'Not Felt',
    potentialDamage: 'None. Recorded only by seismological instruments.',
    pgaRange: '< 0.17 %g',
    color: '#3b82f6', // Blue
    badgeBg: 'bg-blue-600 text-white',
  },
  2: {
    roman: 'II',
    numeric: 2,
    label: 'Weak',
    shaking: 'Weak',
    potentialDamage: 'Felt only by a few persons at rest, especially on upper floors.',
    pgaRange: '0.17 - 1.4 %g',
    color: '#06b6d4', // Cyan
    badgeBg: 'bg-cyan-600 text-white',
  },
  3: {
    roman: 'III',
    numeric: 3,
    label: 'Weak to Light',
    shaking: 'Weak',
    potentialDamage: 'Felt noticeably indoors, especially on upper floors. Hanging objects swing.',
    pgaRange: '1.4 - 2.5 %g',
    color: '#10b981', // Emerald
    badgeBg: 'bg-emerald-600 text-white',
  },
  4: {
    roman: 'IV',
    numeric: 4,
    label: 'Light',
    shaking: 'Light',
    potentialDamage: 'Felt indoors by many, outdoors by few. Dishes, windows, doors disturbed; walls make cracking sound.',
    pgaRange: '2.5 - 5.0 %g',
    color: '#84cc16', // Lime
    badgeBg: 'bg-lime-600 text-white',
  },
  5: {
    roman: 'V',
    numeric: 5,
    label: 'Moderate',
    shaking: 'Moderate',
    potentialDamage: 'Felt by nearly everyone; many awakened. Some dishes and windows broken; unstable objects overturned.',
    pgaRange: '5.0 - 9.2 %g',
    color: '#eab308', // Yellow
    badgeBg: 'bg-amber-500 text-black',
  },
  6: {
    roman: 'VI',
    numeric: 6,
    label: 'Strong',
    shaking: 'Strong',
    potentialDamage: 'Felt by all; many frightened and run outdoors. Slight damage in ordinary structures, fallen plaster.',
    pgaRange: '9.2 - 18.0 %g',
    color: '#f97316', // Orange
    badgeBg: 'bg-orange-500 text-white',
  },
  7: {
    roman: 'VII',
    numeric: 7,
    label: 'Very Strong',
    shaking: 'Very Strong',
    potentialDamage: 'Damage negligible in well-designed buildings; slight to moderate in ordinary structures; considerable in poorly built ones.',
    pgaRange: '18.0 - 34.0 %g',
    color: '#ef4444', // Red
    badgeBg: 'bg-red-600 text-white',
  },
  8: {
    roman: 'VIII',
    numeric: 8,
    label: 'Severe',
    shaking: 'Severe',
    potentialDamage: 'Slight damage in specially designed structures; considerable damage in ordinary substantial buildings with partial collapse.',
    pgaRange: '34.0 - 65.0 %g',
    color: '#dc2626', // Dark Red
    badgeBg: 'bg-red-700 text-white',
  },
  9: {
    roman: 'IX',
    numeric: 9,
    label: 'Violent',
    shaking: 'Violent',
    potentialDamage: 'Considerable damage in specially designed structures; well-designed frame structures thrown out of plumb. Partial collapse.',
    pgaRange: '65.0 - 124.0 %g',
    color: '#9333ea', // Purple
    badgeBg: 'bg-purple-600 text-white',
  },
  10: {
    roman: 'X+',
    numeric: 10,
    label: 'Extreme / Catastrophic',
    shaking: 'Extreme',
    potentialDamage: 'Some well-built wooden structures destroyed; most masonry and frame structures destroyed with foundations. Rails bent.',
    pgaRange: '> 124.0 %g',
    color: '#701a75', // Dark Magenta / Violet
    badgeBg: 'bg-fuchsia-900 text-white',
  },
};

/**
 * Calculates Epicentral and Hypocentral Distance Ground-Motion Attenuation (MMI)
 * Using empirical ground motion prediction equations (GMPE) adapted from
 * Worden et al., Wald et al., and USGS ShakeMap intensity relations.
 *
 * @param mag Earthquake Magnitude (Mw)
 * @param depthKm Hypocenter Depth in km
 * @param distanceKm Epicentral Distance in km
 */
export function calculateMMI(mag: number, depthKm: number, distanceKm: number): number {
  const safeDepth = Math.max(5, depthKm);
  // Hypocentral distance R = sqrt(Repi^2 + h^2)
  const hypocentralDist = Math.sqrt(distanceKm * distanceKm + safeDepth * safeDepth);

  // Peak epicenter intensity I0 based on magnitude and depth
  const I0 = 1.45 * mag - 1.7 * Math.log10(safeDepth) + 1.6;

  // Geometric spreading attenuation + anelastic crustal damping
  const attenuation = 3.15 * Math.log10(hypocentralDist / safeDepth) + 0.0032 * distanceKm;

  const rawMMI = I0 - attenuation;
  return Math.min(10, Math.max(1, Math.round(rawMMI * 10) / 10));
}

/**
 * Estimates Peak Ground Acceleration (PGA) in %g based on magnitude, depth and distance
 */
export function calculatePGA(mag: number, depthKm: number, distanceKm: number): number {
  const safeDepth = Math.max(5, depthKm);
  const R = Math.sqrt(distanceKm * distanceKm + safeDepth * safeDepth);
  
  // Empirical PGA estimate (log10(PGA) = c1 + c2*M - c3*log10(R) - c4*R)
  const logPGA = -0.5 + 0.52 * mag - 1.45 * Math.log10(R) - 0.002 * R;
  const pgaG = Math.pow(10, logPGA); // in g
  const pgaPercent = pgaG * 100; // in %g
  return Math.max(0.01, Math.round(pgaPercent * 100) / 100);
}

/**
 * Calculates the estimated radii (in km) for key MMI intensity thresholds
 */
export function getMMIRadii(mag: number, depthKm: number) {
  const safeDepth = Math.max(5, depthKm);
  const peakMMINum = calculateMMI(mag, depthKm, 0);
  const peakMMIInt = Math.min(10, Math.max(1, Math.round(peakMMINum)));
  const peakPGA = calculatePGA(mag, depthKm, 0);

  // Approximate distance limits using inverted attenuation model
  const solveRadiusForMMI = (targetMMI: number): number => {
    if (peakMMINum < targetMMI) return 0;
    // Binary search for distance where MMI reaches targetMMI
    let low = 0;
    let high = 2500;
    for (let i = 0; i < 20; i++) {
      const mid = (low + high) / 2;
      const m = calculateMMI(mag, depthKm, mid);
      if (m > targetMMI) {
        low = mid;
      } else {
        high = mid;
      }
    }
    return Math.round(low);
  };

  const mmi7RadiusKm = solveRadiusForMMI(7.0); // Severe/Heavy damage zone
  const mmi5RadiusKm = solveRadiusForMMI(5.0); // Moderate shaking (felt by all)
  const mmi3RadiusKm = solveRadiusForMMI(3.0); // Light/Weak limit (perceptible area)

  const mmiInfo = MMI_SCALE[peakMMIInt] || MMI_SCALE[1];

  return {
    peakMMI: peakMMINum,
    peakMMILevel: peakMMIInt,
    mmiInfo,
    peakPGA,
    mmi7RadiusKm,
    mmi5RadiusKm,
    mmi3RadiusKm,
    feltRadiusKm: mmi3RadiusKm || Math.round(Math.max(15, (mag - 3) * 45)),
  };
}

/**
 * Generates an interpolated 2D grid of [latitude, longitude, intensity] points
 * for the Leaflet Heatmap layer.
 * 
 * Uses radial polar coordinate sampling around the hypocenter to produce
 * smooth, seamless, physically accurate attenuation discs.
 */
export function generateShakeHeatmapPoints(
  earthquakes: Earthquake | Earthquake[],
  options: { maxPoints?: number; sampleRadiusMultiplier?: number } = {}
): Array<[number, number, number]> {
  const eqList = Array.isArray(earthquakes) ? earthquakes : [earthquakes];
  const heatmapPoints: Array<[number, number, number]> = [];

  const KM_PER_DEG_LAT = 111.0;

  eqList.forEach((eq) => {
    const [lon, lat, depth] = eq.coordinates;
    const mag = eq.mag;
    if (mag < 2.5) return;

    const { mmi3RadiusKm, peakMMI } = getMMIRadii(mag, depth);
    const maxRadiusKm = Math.min(800, Math.max(30, mmi3RadiusKm * (options.sampleRadiusMultiplier || 1.15)));

    // Epicenter core point (highest intensity)
    // Intensity normalized to 0.1 .. 1.0 based on MMI (MMI 10 -> 1.0, MMI 5 -> 0.5)
    const normalizedPeak = Math.min(1.0, Math.max(0.2, peakMMI / 10.0));
    heatmapPoints.push([lat, lon, normalizedPeak]);

    // Concentric radial rings
    const ringSteps = Math.min(16, Math.max(6, Math.round(mag * 2)));
    const radialRings = [
      0.08, 0.18, 0.30, 0.45, 0.60, 0.75, 0.90, 1.0
    ];

    radialRings.forEach((fraction) => {
      const currentRadiusKm = maxRadiusKm * fraction;
      const mmiAtRadius = calculateMMI(mag, depth, currentRadiusKm);
      if (mmiAtRadius < 1.8) return;

      const intensity = Math.min(1.0, Math.max(0.12, mmiAtRadius / 10.0));
      
      // Calculate number of angular samples for this ring
      const numAngles = Math.max(8, Math.round(16 * fraction));
      const latCos = Math.cos((lat * Math.PI) / 180);
      const kmPerDegLon = KM_PER_DEG_LAT * Math.max(0.1, latCos);

      for (let i = 0; i < numAngles; i++) {
        const angle = (i / numAngles) * (2 * Math.PI);
        const dLat = (currentRadiusKm * Math.cos(angle)) / KM_PER_DEG_LAT;
        const dLon = (currentRadiusKm * Math.sin(angle)) / kmPerDegLon;

        const pLat = lat + dLat;
        const pLon = lon + dLon;

        // Ensure within valid geographic bounds
        if (pLat >= -85 && pLat <= 85) {
          // Normalize longitude to -180..180
          const normalizedLon = ((((pLon + 180) % 360) + 360) % 360) - 180;
          heatmapPoints.push([pLat, normalizedLon, intensity]);
        }
      }
    });
  });

  return heatmapPoints;
}

/**
 * Standard MMI Color Gradient for Leaflet Heatmap Layer
 */
export const SHAKE_HEATMAP_GRADIENT = {
  0.15: '#3b82f6', // MMI II-III: Weak (Cyan / Blue)
  0.30: '#06b6d4', // MMI IV: Light (Cyan)
  0.45: '#10b981', // MMI V: Moderate (Green)
  0.60: '#eab308', // MMI VI: Strong (Yellow)
  0.75: '#f97316', // MMI VII: Very Strong (Orange)
  0.88: '#ef4444', // MMI VIII: Severe (Red)
  0.98: '#701a75', // MMI IX-X: Violent/Extreme (Purple)
};
