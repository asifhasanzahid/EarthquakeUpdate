// Global Seismic Hazard Assessment Program (GSHAP) Risk Zones GeoJSON
// Standard: Expected Peak Ground Acceleration (PGA) in m/s² with 10% exceedance probability in 50 years (475-year return period)

export interface GSHAPFeatureProperties {
  name: string;
  hazardLevel: 'very_high' | 'high' | 'moderate' | 'low';
  hazardLevelLabel: string;
  pgaRange: string;
  pgaG: string;
  probability: string;
  regionName: string;
  color: string;
  description: string;
  buildingCodeImplication: string;
  typicalQuakes: string;
}

export const GSHAP_HAZARD_ZONES_GEOJSON: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    // ==========================================
    // 1. VERY HIGH HAZARD ZONES (PGA > 4.8 m/s² / > 0.48g)
    // ==========================================
    {
      type: "Feature",
      properties: {
        name: "Japan & Kuril-Kamchatka Megathrust Zone",
        hazardLevel: "very_high",
        hazardLevelLabel: "Very High Hazard (PGA > 4.8 m/s²)",
        pgaRange: "> 4.8 m/s² (Very Strong to Violent Shaking)",
        pgaG: "> 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Honshu, Hokkaido, Kuril Islands, Kamchatka Peninsula",
        color: "#dc2626",
        description: "Intense subduction zone where the Pacific Plate converges with the Eurasian/Okhotsk plates at up to 90 mm/yr, producing massive M8.0-9.0+ megathrust earthquakes.",
        buildingCodeImplication: "Strict seismic engineering required: base isolation, viscous dampers, and maximum dynamic lateral force design.",
        typicalQuakes: "2011 Tohoku (M9.1), 1995 Kobe (M6.9), 1952 Kamchatka (M9.0)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [138.0, 31.0], [144.5, 34.0], [146.5, 41.0], [156.0, 48.0], [163.0, 56.0],
          [160.0, 59.0], [154.0, 53.0], [142.0, 45.0], [137.0, 39.0], [132.0, 34.0],
          [131.0, 31.0], [138.0, 31.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Cascadia & California San Andreas Transform Zone",
        hazardLevel: "very_high",
        hazardLevelLabel: "Very High Hazard (PGA > 4.8 m/s²)",
        pgaRange: "> 4.8 m/s² (Violent Ground Motion)",
        pgaG: "> 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Pacific Northwest, Northern & Southern California, Baja California",
        color: "#dc2626",
        description: "Complex plate boundary containing the Cascadia subduction megathrust and the continental San Andreas strike-slip fault system.",
        buildingCodeImplication: "ASCE 7 & CBC Category D/E/F seismic design with mandatory ductile detailing and foundation liquefaction mitigation.",
        typicalQuakes: "1906 San Francisco (M7.9), 1994 Northridge (M6.7), 1700 Cascadia (M9.0)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-129.0, 51.0], [-124.0, 51.0], [-121.0, 46.0], [-117.0, 39.0], [-114.0, 32.0],
          [-112.0, 27.0], [-115.0, 26.0], [-119.0, 32.0], [-125.0, 40.0], [-128.0, 47.0],
          [-129.0, 51.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Andean Subduction Megathrust Belt (Chile & Peru)",
        hazardLevel: "very_high",
        hazardLevelLabel: "Very High Hazard (PGA > 4.8 m/s²)",
        pgaRange: "> 4.8 m/s² (Violent Megathrust Shaking)",
        pgaG: "> 0.50 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Coastal Chile, Peru, Ecuador & Western Cordillera",
        color: "#dc2626",
        description: "Rapid subduction of the Nazca Plate under South America (65-80 mm/yr) generates the world's most energetic earthquakes and severe coastal tsunamis.",
        buildingCodeImplication: "Chilean NCh433 high-ductility reinforced concrete shear wall standards; extensive tsunami inundation zoning.",
        typicalQuakes: "1960 Valdivia (M9.5 - largest recorded), 2010 Maule (M8.8), 2001 Arequipa (M8.4)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-82.0, 2.0], [-76.0, 2.0], [-72.0, -12.0], [-67.0, -24.0], [-68.0, -38.0],
          [-71.0, -48.0], [-76.0, -48.0], [-76.0, -36.0], [-78.0, -22.0], [-82.0, -8.0],
          [-82.0, 2.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Sunda & Java Trench Subduction Arc",
        hazardLevel: "very_high",
        hazardLevelLabel: "Very High Hazard (PGA > 4.8 m/s²)",
        pgaRange: "> 4.8 m/s² (Severe Ground Motion)",
        pgaG: "> 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Sumatra, Java, Bali, Nusa Tenggara, Andaman & Nicobar",
        color: "#dc2626",
        description: "Indo-Australian Plate subducting beneath the Sunda Plate, capable of generating destructive megathrust earthquakes and trans-oceanic tsunamis.",
        buildingCodeImplication: "SNI 1726 Indonesian seismic design code with deep foundation anchoring and masonry retrofitting.",
        typicalQuakes: "2004 Indian Ocean (M9.1), 2005 Nias (M8.6), 2009 Padang (M7.6)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [91.0, 14.0], [97.0, 6.0], [103.0, -1.0], [108.0, -5.0], [116.0, -7.0],
          [125.0, -7.0], [125.0, -11.0], [115.0, -11.5], [106.0, -9.0], [98.0, -4.5],
          [91.0, 4.0], [91.0, 14.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Himalayan Frontal Thrust & Tibetan Collision Zone",
        hazardLevel: "very_high",
        hazardLevelLabel: "Very High Hazard (PGA > 4.8 m/s²)",
        pgaRange: "> 4.8 m/s² (Violent Continental Thrust)",
        pgaG: "> 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Nepal, Northern India, Bhutan, Kashmir, Hindu Kush, Pamir",
        color: "#dc2626",
        description: "Continuous northward collision of the Indian subcontinent into Eurasia (40-50 mm/yr), creating extreme crustal compression and widespread mountain hazards.",
        buildingCodeImplication: "IS 1893 Zone V compliance; strict slope stability and non-engineered masonry seismic reinforcement.",
        typicalQuakes: "2015 Gorkha Nepal (M7.8), 2005 Kashmir (M7.6), 1934 Bihar-Nepal (M8.0)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [69.0, 36.0], [77.0, 37.0], [86.0, 32.0], [96.0, 30.0], [97.0, 26.0],
          [90.0, 26.0], [82.0, 27.0], [74.0, 31.0], [68.0, 32.0], [69.0, 36.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Anatolian Fault & Hellenic Arc (Turkey & Greece)",
        hazardLevel: "very_high",
        hazardLevelLabel: "Very High Hazard (PGA > 4.8 m/s²)",
        pgaRange: "> 4.8 m/s² (Severe Lateral & Extensional Shaking)",
        pgaG: "> 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Turkey, Aegean Sea, Crete, Greece mainland, Cyprus",
        color: "#dc2626",
        description: "Fast westward tectonic extrusion of the Anatolian block along the North & East Anatolian Faults combined with Mediterranean subduction at the Hellenic Trench.",
        buildingCodeImplication: "Eurocode 8 & 2018 Turkish Building Earthquake Code; reinforced concrete frame ductile detailing.",
        typicalQuakes: "2023 Kahramanmaraş (M7.8 & M7.5), 1999 İzmit (M7.6), 1999 Athens (M6.0)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [20.0, 39.5], [26.0, 42.0], [36.0, 42.0], [44.0, 40.0], [42.0, 36.5],
          [35.0, 35.5], [27.0, 34.5], [21.0, 36.0], [20.0, 39.5]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "New Zealand Alpine & Hikurangi Plate Boundary",
        hazardLevel: "very_high",
        hazardLevelLabel: "Very High Hazard (PGA > 4.8 m/s²)",
        pgaRange: "> 4.8 m/s² (High Slip-Rate Shearing)",
        pgaG: "> 0.46 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "South Island Alpine Fault, Wellington, East Coast North Island",
        color: "#dc2626",
        description: "Transform and subduction boundary between the Pacific and Australian plates with high seismic slip rates of ~30 mm/year.",
        buildingCodeImplication: "NZS 1170.5 strict high-hazard seismic criteria with extensive seismic resilience standards.",
        typicalQuakes: "2016 Kaikoura (M7.8), 2011 Christchurch (M6.2), 1855 Wairarapa (M8.2)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [165.0, -47.0], [172.0, -43.0], [178.0, -37.0], [180.0, -38.0],
          [176.0, -42.0], [170.0, -46.5], [165.0, -47.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Philippine Archipelago Trench & Fault Zone",
        hazardLevel: "very_high",
        hazardLevelLabel: "Very High Hazard (PGA > 4.8 m/s²)",
        pgaRange: "> 4.8 m/s² (Severe Subduction & Shear)",
        pgaG: "> 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Luzon, Visayas, Mindanao, Philippine Trench, Manila Trench",
        color: "#dc2626",
        description: "Opposing subduction zones on both east and west flanks coupled with the 1,200 km transcurrent Philippine Fault System.",
        buildingCodeImplication: "National Structural Code of the Philippines (NSCP) Zone 4 requirements.",
        typicalQuakes: "1990 Luzon (M7.7), 1976 Moro Gulf (M8.0), 2019 Cotabato sequence (M6.6)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [119.0, 19.0], [125.0, 19.0], [128.0, 14.0], [128.0, 5.0], [122.0, 5.0],
          [120.0, 10.0], [118.0, 15.0], [119.0, 19.0]
        ]]
      }
    },

    // ==========================================
    // 2. HIGH HAZARD ZONES (PGA 2.4 - 4.8 m/s² / 0.24 - 0.48g)
    // ==========================================
    {
      type: "Feature",
      properties: {
        name: "Western US Intermountain Seismic Belt & Basin and Range",
        hazardLevel: "high",
        hazardLevelLabel: "High Hazard (PGA 2.4 - 4.8 m/s²)",
        pgaRange: "2.4 - 4.8 m/s² (Strong to Very Strong Shaking)",
        pgaG: "0.24 - 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Nevada, Utah (Wasatch Fault), Idaho, Western Montana, Eastern California",
        color: "#ea580c",
        description: "Active crustal extension and normal faulting across the Great Basin and Wasatch Front.",
        buildingCodeImplication: "IBC Seismic Design Category D; surface fault rupture setback zones required.",
        typicalQuakes: "1983 Borah Peak (M6.9), 1959 Hebgen Lake (M7.3), 2020 Salt Lake City (M5.7)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-120.0, 49.0], [-110.0, 49.0], [-109.0, 37.0], [-114.0, 35.0], [-118.0, 36.0],
          [-120.0, 42.0], [-120.0, 49.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Southern Europe & Central Mediterranean Belt",
        hazardLevel: "high",
        hazardLevelLabel: "High Hazard (PGA 2.4 - 4.8 m/s²)",
        pgaRange: "2.4 - 4.8 m/s² (Strong Shaking)",
        pgaG: "0.24 - 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Italy (Apennines & Sicily), Balkans, Albania, Western Greece",
        color: "#ea580c",
        description: "Adria microplate collision and Apennine extensional faulting causing frequent destructive moderate-to-strong earthquakes.",
        buildingCodeImplication: "Eurocode 8 Zone 1 & 2 design; unreinforced historic masonry seismic preservation.",
        typicalQuakes: "2016 Central Italy (M6.2 / M6.6), 2009 L'Aquila (M6.3), 1980 Irpinia (M6.9)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [10.0, 46.0], [18.0, 45.0], [22.0, 42.0], [21.0, 37.0], [14.0, 36.0],
          [12.0, 39.0], [9.0, 44.0], [10.0, 46.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Iranian Plateau & Zagros Mountain Thrust Belt",
        hazardLevel: "high",
        hazardLevelLabel: "High Hazard (PGA 2.4 - 4.8 m/s²)",
        pgaRange: "2.4 - 4.8 m/s² (Severe Continental Deformation)",
        pgaG: "0.25 - 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Iran, Eastern Iraq, Armenia, Azerbaijan, Caucasus",
        color: "#ea580c",
        description: "Arabia-Eurasia convergence causing intense thrust and strike-slip faulting across the Zagros and Alborz mountain ranges.",
        buildingCodeImplication: "Iranian Standard 2800 high hazard zone engineering for adobe and brick masonry retrofitting.",
        typicalQuakes: "2003 Bam (M6.6), 1990 Manjil-Rudbar (M7.4), 2017 Iran-Iraq border (M7.3)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [44.0, 40.0], [52.0, 40.0], [61.0, 37.0], [62.0, 27.0], [53.0, 26.0],
          [46.0, 31.0], [44.0, 36.0], [44.0, 40.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Central Asia Tien Shan & Altai Orogenic Belt",
        hazardLevel: "high",
        hazardLevelLabel: "High Hazard (PGA 2.4 - 4.8 m/s²)",
        pgaRange: "2.4 - 4.8 m/s² (Strong Continental Compression)",
        pgaG: "0.24 - 0.45 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Kyrgyzstan, Tajikistan, Eastern Kazakhstan, Western China (Xinjiang)",
        color: "#ea580c",
        description: "Intracontinental deformation driven by far-field stresses from the Himalayan collision, producing major thrust faults.",
        buildingCodeImplication: "SNiP seismic engineering codes; landslide hazard zoning.",
        typicalQuakes: "1911 Chon-Kemin (M8.0), 1902 Kashgar (M7.7), 2024 Wushi (M7.1)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [68.0, 43.0], [82.0, 45.0], [90.0, 44.0], [88.0, 38.0], [73.0, 37.0],
          [68.0, 39.0], [68.0, 43.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Sichuan & Yunnan Longmenshan Fault Zone",
        hazardLevel: "high",
        hazardLevelLabel: "High Hazard (PGA 2.4 - 4.8 m/s²)",
        pgaRange: "2.4 - 4.8 m/s² (Severe Crustal Shortening)",
        pgaG: "0.25 - 0.48 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Sichuan, Yunnan, Eastern Tibetan Plateau boundary, SW China",
        color: "#ea580c",
        description: "Eastern margin of the Tibetan Plateau where high topography transitions steeply into the rigid Sichuan Basin.",
        buildingCodeImplication: "GB 50011 Chinese Seismic Code Intensity VIII & IX requirements.",
        typicalQuakes: "2008 Wenchuan (M7.9), 2013 Lushan (M6.6), 2022 Luding (M6.6)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [97.0, 34.0], [105.0, 34.0], [106.0, 26.0], [100.0, 22.0], [97.0, 26.0],
          [97.0, 34.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Caribbean Plate Boundary Arc",
        hazardLevel: "high",
        hazardLevelLabel: "High Hazard (PGA 2.4 - 4.8 m/s²)",
        pgaRange: "2.4 - 4.8 m/s² (Strong Subduction & Transform)",
        pgaG: "0.24 - 0.45 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Hispaniola (Haiti & Dominican Republic), Puerto Rico, Lesser Antilles, N. Venezuela",
        color: "#ea580c",
        description: "Strike-slip faults across the northern Caribbean (Enriquillo-Plantain Garden fault) and subduction along the Lesser Antilles arc.",
        buildingCodeImplication: "IBC Caribbean regional annexes with hurricane + seismic multi-hazard detailing.",
        typicalQuakes: "2010 Haiti (M7.0), 2021 Haiti (M7.2), 1918 Puerto Rico (M7.1)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-78.0, 20.0], [-64.0, 20.0], [-59.0, 16.0], [-60.0, 10.0], [-70.0, 10.0],
          [-78.0, 15.0], [-78.0, 20.0]
        ]]
      }
    },

    // ==========================================
    // 3. MODERATE HAZARD ZONES (PGA 0.8 - 2.4 m/s² / 0.08 - 0.24g)
    // ==========================================
    {
      type: "Feature",
      properties: {
        name: "Central & Eastern US Intraplate Seismic Zones",
        hazardLevel: "moderate",
        hazardLevelLabel: "Moderate Hazard (PGA 0.8 - 2.4 m/s²)",
        pgaRange: "0.8 - 2.4 m/s² (Moderate Shaking, High Attenuation Distance)",
        pgaG: "0.08 - 0.24 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "New Madrid Seismic Zone (MO/TN/AR), Wabash Valley, Charleston SC, St. Lawrence",
        color: "#eab308",
        description: "Ancient failed rift systems in stable continental lithosphere where seismic waves propagate over vast geographical distances with minimal attenuation.",
        buildingCodeImplication: "IBC Seismic Design Category B/C; high consequence design for critical infrastructure.",
        typicalQuakes: "1811-1812 New Madrid (M7.5-M8.0), 1886 Charleston (M7.3)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-93.0, 39.0], [-86.0, 39.0], [-87.0, 33.0], [-93.0, 33.0], [-93.0, 39.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Western & Central Europe Intraplate Belt",
        hazardLevel: "moderate",
        hazardLevelLabel: "Moderate Hazard (PGA 0.8 - 2.4 m/s²)",
        pgaRange: "0.8 - 2.4 m/s² (Moderate Shaking)",
        pgaG: "0.08 - 0.24 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Pyrenees, Upper Rhine Graben, Alpine Foreland, Iberian Peninsula (Spain/Portugal)",
        color: "#eab308",
        description: "Intraplate stresses from the ongoing Africa-Eurasia collision transmitted through secondary European rifts and mountain roots.",
        buildingCodeImplication: "Eurocode 8 Low/Moderate seismicity design; historic masonry assessment.",
        typicalQuakes: "1755 Great Lisbon (M8.5+ offshore), 1356 Basel (M6.5), 2011 Lorca Spain (M5.1)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-10.0, 43.0], [5.0, 48.0], [12.0, 49.0], [15.0, 47.0], [10.0, 43.0],
          [-2.0, 37.0], [-9.0, 36.0], [-10.0, 43.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "East African Rift System",
        hazardLevel: "moderate",
        hazardLevelLabel: "Moderate Hazard (PGA 0.8 - 2.4 m/s²)",
        pgaRange: "0.8 - 2.4 m/s² (Moderate Extensional Faulting)",
        pgaG: "0.08 - 0.24 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Afar Depression, Ethiopia, Kenya Rift Valley, Tanzania, Malawi, Mozambique",
        color: "#eab308",
        description: "Developing continental divergent plate boundary splitting the African plate into the Nubian and Somalian microplates.",
        buildingCodeImplication: "Regional East African seismic building codes; volcanic risk mitigation.",
        typicalQuakes: "2006 Mozambique (M7.0), 1990 South Sudan (M7.1), 2021 Nyiragongo swarm"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [38.0, 13.0], [43.0, 13.0], [39.0, 0.0], [37.0, -15.0], [33.0, -18.0],
          [31.0, -10.0], [33.0, 2.0], [38.0, 13.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Northern Africa Maghreb & Tell Atlas",
        hazardLevel: "moderate",
        hazardLevelLabel: "Moderate Hazard (PGA 0.8 - 2.4 m/s²)",
        pgaRange: "0.8 - 2.4 m/s² (Moderate Compressional Shaking)",
        pgaG: "0.10 - 0.24 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Northern Morocco, Algeria, Tunisia (Atlas Mountain system)",
        color: "#eab308",
        description: "Slow convergence of the African and Eurasian plates in the western Mediterranean, causing active blind thrust faulting.",
        buildingCodeImplication: "RPA Algerian seismic code & Moroccan RPS 2000 seismic regulations.",
        typicalQuakes: "2023 Al-Haouz High Atlas Morocco (M6.8), 2003 Boumerdès Algeria (M6.8), 1980 El Asnam (M7.1)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-10.0, 34.0], [-1.0, 36.5], [10.0, 37.5], [11.0, 34.0], [0.0, 32.0],
          [-9.0, 30.0], [-10.0, 34.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Southeastern Australia Intraplate Belt",
        hazardLevel: "moderate",
        hazardLevelLabel: "Moderate Hazard (PGA 0.8 - 2.4 m/s²)",
        pgaRange: "0.8 - 2.0 m/s² (Shallow Intraplate Rupture)",
        pgaG: "0.08 - 0.20 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Flinders Ranges, Adelaide Hills, Victorian Alps, Newcastle NSW",
        color: "#eab308",
        description: "Intraplate compressive stress field across Australia generating occasional shallow, localized earthquakes in ancient mountain belts.",
        buildingCodeImplication: "AS 1170.4 Australian earthquake standard design for low-to-moderate hazard.",
        typicalQuakes: "1989 Newcastle (M5.6 - severe urban damage), 2021 Woods Point Victoria (M5.9)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [136.0, -31.0], [142.0, -31.0], [151.0, -34.0], [149.0, -39.0], [142.0, -39.0],
          [136.0, -36.0], [136.0, -31.0]
        ]]
      }
    },

    // ==========================================
    // 4. LOW / VERY LOW HAZARD ZONES (PGA < 0.8 m/s² / < 0.08g)
    // ==========================================
    {
      type: "Feature",
      properties: {
        name: "Canadian & Laurentian Craton Shield",
        hazardLevel: "low",
        hazardLevelLabel: "Low Hazard (PGA < 0.8 m/s²)",
        pgaRange: "< 0.8 m/s² (Very Low Expected Shaking)",
        pgaG: "< 0.08 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Central Canada, Hudson Bay, Canadian Arctic, Northern US Midwest",
        color: "#10b981",
        description: "Stable Precambrian crystalline continental shield unaffected by major plate boundary tectonics for over a billion years.",
        buildingCodeImplication: "Standard National Building Code of Canada baseline without specialized high-seismic requirements.",
        typicalQuakes: "Infrequent minor post-glacial rebound events (M2.0 - M4.0)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-120.0, 65.0], [-70.0, 65.0], [-65.0, 50.0], [-85.0, 48.0], [-105.0, 50.0],
          [-120.0, 55.0], [-120.0, 65.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Scandinavian & Baltic Shield Craton",
        hazardLevel: "low",
        hazardLevelLabel: "Low Hazard (PGA < 0.8 m/s²)",
        pgaRange: "< 0.8 m/s² (Minimal Seismic Activity)",
        pgaG: "< 0.08 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Sweden, Finland, Norway (interior), Baltic States, NW Russia",
        color: "#10b981",
        description: "Ancient, thick lithospheric core with minimal tectonic strain and very low background seismicity.",
        buildingCodeImplication: "Eurocode 8 standard non-seismic structural design is sufficient for standard buildings.",
        typicalQuakes: "Very minor post-glacial isostatic micro-earthquakes (M < 3.5)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [12.0, 68.0], [35.0, 68.0], [35.0, 58.0], [22.0, 56.0], [12.0, 60.0],
          [12.0, 68.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Siberian Platform & Russian Craton",
        hazardLevel: "low",
        hazardLevelLabel: "Low Hazard (PGA < 0.8 m/s²)",
        pgaRange: "< 0.8 m/s² (Stable Craton)",
        pgaG: "< 0.08 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Central & Northern Siberia, West Siberian Basin",
        color: "#10b981",
        description: "Massive stable continental shield in northern Asia, one of Earth's oldest and most seismically quiescent regions.",
        buildingCodeImplication: "Permafrost and thermal foundation engineering takes priority over seismic design.",
        typicalQuakes: "Exceptionally rare intraplate micro-tremors"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [65.0, 70.0], [120.0, 70.0], [120.0, 58.0], [80.0, 55.0], [65.0, 60.0],
          [65.0, 70.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Western & Central Australian Craton",
        hazardLevel: "low",
        hazardLevelLabel: "Low Hazard (PGA < 0.8 m/s²)",
        pgaRange: "< 0.8 m/s² (Very Low Seismic Hazard)",
        pgaG: "< 0.08 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Western Australia (Yilgarn/Pilbara cratons), Northern Territory, South Australia interior",
        color: "#10b981",
        description: "Archaean and Proterozoic cratons forming the stable core of the Indo-Australian Plate.",
        buildingCodeImplication: "AS 1170.4 Minimum baseline seismic factor (Z = 0.06 - 0.08).",
        typicalQuakes: "Rare shallow intraplate ruptures (e.g. 1968 Meckering M6.5)"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [115.0, -20.0], [135.0, -20.0], [135.0, -32.0], [122.0, -34.0], [115.0, -30.0],
          [115.0, -20.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "Amazonian & Brazilian Shield Craton",
        hazardLevel: "low",
        hazardLevelLabel: "Low Hazard (PGA < 0.8 m/s²)",
        pgaRange: "< 0.8 m/s² (Minimal Hazard)",
        pgaG: "< 0.08 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Eastern Brazil, Amazon Basin, Guiana Shield",
        color: "#10b981",
        description: "Stable continental interior of South America protected by deep ancient lithospheric roots.",
        buildingCodeImplication: "NBR 15421 Brazilian seismic standard low-risk classification.",
        typicalQuakes: "Deep mantled or rare small intraplate events"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-65.0, 5.0], [-45.0, 0.0], [-38.0, -10.0], [-45.0, -25.0], [-58.0, -20.0],
          [-65.0, -5.0], [-65.0, 5.0]
        ]]
      }
    },
    {
      type: "Feature",
      properties: {
        name: "West African & Sahara Craton",
        hazardLevel: "low",
        hazardLevelLabel: "Low Hazard (PGA < 0.8 m/s²)",
        pgaRange: "< 0.8 m/s² (Very Low Seismic Hazard)",
        pgaG: "< 0.08 g",
        probability: "10% in 50 years (475-yr return period)",
        regionName: "Mauritania, Mali, Niger, Chad, Nigeria, Ghana (interior)",
        color: "#10b981",
        description: "Stable African cratonic basement exhibiting minimal neotectonic stress accumulation.",
        buildingCodeImplication: "Standard civil structural engineering guidelines without special seismic requirements.",
        typicalQuakes: "Extremely rare intraplate events"
      },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-15.0, 25.0], [15.0, 25.0], [15.0, 10.0], [-5.0, 6.0], [-15.0, 12.0],
          [-15.0, 25.0]
        ]]
      }
    }
  ]
};
