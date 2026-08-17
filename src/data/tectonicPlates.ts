// Comprehensive GeoJSON data for Tectonic Plate Boundaries & Major Fault Line Overlays (PB2002 standard)

export interface FaultFeatureProperties {
  name: string;
  category: 'plate_boundary' | 'fault_line' | 'subduction_trench' | 'rift_ridge';
  typeLabel: string;
  plateA?: string;
  plateB?: string;
  slipRate?: string;
  movementType?: string;
  notableQuakes?: string;
  description: string;
  color?: string;
}

// 1. Tectonic Plate Boundaries
export const TECTONIC_PLATES_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        name: "Pacific - Eurasian / Philippine Boundary",
        category: "plate_boundary",
        typeLabel: "Convergent Subduction",
        plateA: "Pacific Plate",
        plateB: "Eurasian & Philippine Sea Plates",
        movementType: "Subduction / Megathrust",
        slipRate: "80 - 92 mm/year",
        notableQuakes: "2011 Tohoku (M9.1), 1923 Great Kanto (M7.9)",
        description: "Western rim of the Pacific Ring of Fire where the dense Pacific oceanic crust subducts beneath East Asia.",
        color: "#ef4444"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [145, 60], [160, 55], [162, 50], [155, 45], [145, 40], [142, 35], [140, 30],
          [135, 25], [130, 20], [125, 15], [125, 10], [128, 5], [135, 0], [145, -5],
          [155, -10], [168, -15], [178, -20], [-175, -25], [-178, -35], [175, -42], [170, -47]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Pacific - North American Plate Boundary (Aleutians & Alaska)",
        category: "plate_boundary",
        typeLabel: "Subduction & Transform",
        plateA: "Pacific Plate",
        plateB: "North American Plate",
        movementType: "Subduction Megathrust",
        slipRate: "50 - 75 mm/year",
        notableQuakes: "1964 Great Alaska (M9.2), 1957 Andreanof (M8.6)",
        description: "Northern arc of the Pacific Ring of Fire extending along the Aleutian Trench and southern Alaska.",
        color: "#ef4444"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [165, 55], [-175, 52], [-160, 54], [-145, 58], [-135, 55], [-128, 50],
          [-124, 45], [-122, 40], [-118, 35], [-115, 30], [-110, 25], [-105, 20],
          [-95, 15], [-85, 10], [-80, 5], [-80, 0]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Mid-Atlantic Ridge (Divergent Boundary)",
        category: "rift_ridge",
        typeLabel: "Divergent Spreading Ridge",
        plateA: "North / South American Plates",
        plateB: "Eurasian & African Plates",
        movementType: "Seafloor Spreading",
        slipRate: "25 mm/year",
        notableQuakes: "Frequent moderate shallow oceanic earthquakes (M5.0 - M6.5)",
        description: "Massive underwater mountain chain formed by diverging tectonic plates splitting the Atlantic Ocean.",
        color: "#06b6d4"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [-18, 80], [-18, 70], [-25, 65], [-30, 55], [-35, 45], [-40, 35], [-35, 25],
          [-40, 15], [-35, 5], [-25, 0], [-15, -10], [-12, -20], [-15, -30],
          [-14, -40], [-18, -50], [-20, -55], [-25, -60]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Alpine - Himalayan Collision Belt",
        category: "plate_boundary",
        typeLabel: "Continental Continental Collision",
        plateA: "African, Arabian & Indian Plates",
        plateB: "Eurasian Plate",
        movementType: "Crustal Shortening & Thrusting",
        slipRate: "35 - 50 mm/year",
        notableQuakes: "2015 Nepal (M7.8), 2005 Kashmir (M7.6), 2008 Sichuan (M7.9)",
        description: "Zone of intense continental collision responsible for the formation of the Alps, Zagros, and Himalayas.",
        color: "#f59e0b"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [-10, 36], [0, 37], [15, 38], [25, 38], [35, 37], [45, 38], [55, 35],
          [65, 32], [75, 34], [85, 29], [95, 28], [100, 22], [98, 15], [98, 5],
          [105, -5], [115, -8], [125, -9], [135, -5]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Nazca - South American Boundary",
        category: "plate_boundary",
        typeLabel: "Oceanic-Continental Subduction",
        plateA: "Nazca Plate",
        plateB: "South American Plate",
        movementType: "Subduction Megathrust",
        slipRate: "65 - 80 mm/year",
        notableQuakes: "1960 Valdivia (M9.5 - largest in history), 2010 Maule (M8.8)",
        description: "Dense oceanic Nazca plate diving under South America, creating the Andes Mountains and high-magnitude megathrust earthquakes.",
        color: "#ef4444"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [-81, 4], [-81, 0], [-80, -6], [-78, -14], [-73, -20], [-71, -26],
          [-72, -34], [-74, -42], [-75, -46], [-76, -52], [-72, -56]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Indo-Australian - Antarctic Plate Boundary",
        category: "rift_ridge",
        typeLabel: "Divergent Spreading Center",
        plateA: "Indo-Australian Plate",
        plateB: "Antarctic Plate",
        movementType: "Seafloor Spreading",
        slipRate: "60 - 75 mm/year",
        notableQuakes: "1998 Balleny Islands (M8.1)",
        description: "Southeast Indian Ridge separating Australia from Antarctica.",
        color: "#06b6d4"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [75, -30], [85, -35], [95, -42], [110, -48], [125, -52], [140, -55], [155, -60], [170, -62]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "East African Rift System",
        category: "rift_ridge",
        typeLabel: "Continental Rift Zone",
        plateA: "Nubian (African) Plate",
        plateB: "Somalian Plate",
        movementType: "Continental Extension",
        slipRate: "6 - 7 mm/year",
        notableQuakes: "2006 Mozambique (M7.0)",
        description: "Active developing divergent tectonic boundary tearing East Africa into two plates.",
        color: "#06b6d4"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [43, 12], [40, 9], [37, 4], [36, 0], [35, -4], [34, -9], [34, -15], [35, -20]
        ]
      }
    }
  ]
};

// 2. Specific Major Fault Lines & Subduction Zones Overlays
export const MAJOR_FAULT_LINES_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        name: "San Andreas Fault System",
        category: "fault_line",
        typeLabel: "Right-Lateral Strike-Slip Fault",
        plateA: "Pacific Plate",
        plateB: "North American Plate",
        movementType: "Strike-Slip Horizontal Shear",
        slipRate: "28 - 35 mm/year",
        notableQuakes: "1906 San Francisco (M7.9), 1989 Loma Prieta (M6.9), 1857 Fort Tejon (M7.9)",
        description: "1,200-kilometer continental transform fault slicing across coastal California from Cape Mendocino to the Salton Sea.",
        color: "#f97316"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [-124.5, 40.3], [-123.5, 38.8], [-122.8, 38.0], [-122.2, 37.5], [-121.5, 36.8],
          [-120.8, 36.0], [-119.8, 35.1], [-118.5, 34.5], [-117.3, 34.1], [-116.0, 33.6],
          [-115.5, 33.1], [-114.5, 31.8], [-112.5, 28.5], [-109.5, 24.5]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Cascadia Subduction Megathrust",
        category: "subduction_trench",
        typeLabel: "Megathrust Subduction Zone",
        plateA: "Juan de Fuca Plate",
        plateB: "North American Plate",
        movementType: "Subduction",
        slipRate: "40 mm/year",
        notableQuakes: "1700 Cascadia Megathrust (M9.0)",
        description: "1,000 km subduction zone from Vancouver Island to Northern California capable of generating massive M9.0+ megathrust events.",
        color: "#e11d48"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [-128.5, 50.5], [-127.0, 49.0], [-125.8, 47.5], [-125.0, 45.5], [-124.8, 43.5], [-124.5, 40.5]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "North Anatolian Fault (NAF)",
        category: "fault_line",
        typeLabel: "Right-Lateral Strike-Slip Fault",
        plateA: "Anatolian Plate",
        plateB: "Eurasian Plate",
        movementType: "Strike-Slip",
        slipRate: "20 - 25 mm/year",
        notableQuakes: "1999 Izmit (M7.6), 1939 Erzincan (M7.8), 2023 Kahramanmaras (M7.8 on East Anatolian)",
        description: "Active strike-slip fault running across Northern Turkey dangerously close to Istanbul.",
        color: "#f97316"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [26.2, 40.5], [28.5, 40.8], [30.5, 40.7], [33.5, 41.0], [36.5, 40.8],
          [39.5, 40.0], [41.2, 39.8], [43.5, 39.2]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Sunda / Java Trench Megathrust",
        category: "subduction_trench",
        typeLabel: "Subduction Megathrust",
        plateA: "Indo-Australian Plate",
        plateB: "Sunda (Eurasian) Plate",
        movementType: "Subduction Megathrust",
        slipRate: "60 - 70 mm/year",
        notableQuakes: "2004 Indian Ocean Boxing Day (M9.1), 2005 Nias (M8.6), 2006 Java (M7.7)",
        description: "One of the most dangerous subduction zones on Earth, curving 5,500 km south of Sumatra and Java.",
        color: "#e11d48"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [92.5, 14.0], [93.5, 9.5], [95.0, 5.0], [98.0, 1.0], [102.0, -3.5],
          [106.0, -6.5], [112.0, -9.0], [120.0, -10.5], [128.0, -9.5], [133.0, -6.0]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Japan Trench & Kuril-Kamchatka Trench",
        category: "subduction_trench",
        typeLabel: "Megathrust Subduction",
        plateA: "Pacific Plate",
        plateB: "Okhotsk / North American Plate",
        movementType: "Oceanic Subduction",
        slipRate: "80 - 90 mm/year",
        notableQuakes: "2011 Tohoku-Oki (M9.1), 1952 Kamchatka (M9.0), 1994 Kuril (M8.3)",
        description: "Deep oceanic trench running from Hokkaido to Honshu responsible for recurrent M8+ and M9+ megathrust events and major tsunamis.",
        color: "#e11d48"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [162.0, 54.0], [158.0, 50.0], [152.0, 46.0], [146.0, 41.5],
          [144.5, 38.5], [143.5, 35.5], [142.5, 33.0]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Philippine Fault Zone (PFZ)",
        category: "fault_line",
        typeLabel: "Left-Lateral Strike-Slip Fault",
        plateA: "Philippine Sea Plate",
        plateB: "Sundaland Block",
        movementType: "Strike-Slip & Shear",
        slipRate: "20 - 35 mm/year",
        notableQuakes: "1990 Luzon (M7.7), 1976 Moro Gulf (M8.0)",
        description: "1,200 km long left-lateral strike-slip fault cutting directly through the Philippine Archipelago from Luzon to Mindanao.",
        color: "#f97316"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [120.5, 17.5], [121.2, 15.8], [122.0, 14.5], [123.5, 13.0],
          [124.8, 11.5], [125.5, 9.8], [126.0, 7.5], [126.2, 6.0]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Alpine Fault (New Zealand)",
        category: "fault_line",
        typeLabel: "Dextral Transpressive Fault",
        plateA: "Pacific Plate",
        plateB: "Australian Plate",
        movementType: "Right-Lateral Strike-Slip with Uplift",
        slipRate: "30 mm/year",
        notableQuakes: "1717 Great Alpine Fault (M8.1), 2016 Kaikoura (M7.8), 2011 Christchurch (M6.2)",
        description: "600-kilometer major fault running the entire length of New Zealand's South Island, responsible for uplifting the Southern Alps.",
        color: "#f97316"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [166.5, -45.5], [168.0, -44.5], [170.0, -43.2], [171.5, -42.2], [173.0, -41.5], [174.5, -41.0]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Mariana Trench Subduction",
        category: "subduction_trench",
        typeLabel: "Steep Oceanic Subduction",
        plateA: "Pacific Plate",
        plateB: "Mariana Microplate",
        movementType: "Subduction",
        slipRate: "45 mm/year",
        notableQuakes: "Challenger Deep region, deep intermediate earthquakes",
        description: "The deepest oceanic trench on Earth (11,034 m deep), where ancient Pacific oceanic crust plunges into the mantle.",
        color: "#e11d48"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [142.5, 23.0], [144.5, 19.5], [146.0, 15.0], [144.5, 12.0], [142.0, 11.5]
        ]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Dead Sea Transform Fault",
        category: "fault_line",
        typeLabel: "Left-Lateral Transform Fault",
        plateA: "Arabian Plate",
        plateB: "African (Sinai) Plate",
        movementType: "Left-Lateral Strike-Slip",
        slipRate: "4 - 5 mm/year",
        notableQuakes: "1927 Jericho (M6.3), 1995 Gulf of Aqaba (M7.2), 749 CE Galilee",
        description: "Connects the Red Sea Rift to the East Anatolian Fault, running through the Gulf of Aqaba, Dead Sea, and Sea of Galilee.",
        color: "#f97316"
      },
      geometry: {
        type: "LineString",
        coordinates: [
          [34.5, 27.5], [35.0, 29.5], [35.5, 31.5], [35.8, 33.2], [36.2, 35.5], [36.5, 37.0]
        ]
      }
    }
  ]
};

