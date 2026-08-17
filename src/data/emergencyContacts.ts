export interface EmergencyContactInfo {
  country: string;
  countryCode: string;
  flagEmoji: string;
  emergencyNumber: string;
  policeNumber?: string;
  medicalNumber?: string;
  fireNumber?: string;
  disasterAgency: {
    name: string;
    acronym: string;
    hotline: string;
    website: string;
  };
  tsunamiCenter?: {
    name: string;
    hotline: string;
    bulletinUrl: string;
  };
  redCross: {
    name: string;
    hotline: string;
  };
  earlyWarningSystem?: string;
  localizedInstructions?: string[];
}

export const REGIONAL_EMERGENCY_DATA: Record<string, EmergencyContactInfo> = {
  us: {
    country: 'United States',
    countryCode: 'us',
    flagEmoji: '🇺🇸',
    emergencyNumber: '911',
    disasterAgency: {
      name: 'Federal Emergency Management Agency',
      acronym: 'FEMA',
      hotline: '1-800-621-3362',
      website: 'https://www.fema.gov',
    },
    tsunamiCenter: {
      name: 'NOAA National Tsunami Warning Center',
      hotline: '1-907-745-4212',
      bulletinUrl: 'https://www.tsunami.gov',
    },
    redCross: {
      name: 'American Red Cross Disaster Services',
      hotline: '1-800-733-2767',
    },
    earlyWarningSystem: 'USGS ShakeAlert & Wireless Emergency Alerts (WEA)',
    localizedInstructions: [
      'Drop, Cover, and Hold On immediately under heavy furniture or against an interior wall.',
      'If in California, Oregon, Washington, or Alaska coastal areas, move to high ground immediately if shaking lasts >20s.',
      'Check gas meters; shut off main valve only if you smell sulfur/rotten eggs or hear hissing.',
    ],
  },
  jp: {
    country: 'Japan',
    countryCode: 'jp',
    flagEmoji: '🇯🇵',
    emergencyNumber: '119',
    policeNumber: '110',
    medicalNumber: '119',
    fireNumber: '119',
    disasterAgency: {
      name: 'Japan Meteorological Agency & Fire and Disaster Management Agency',
      acronym: 'JMA / FDMA',
      hotline: '03-3434-9111',
      website: 'https://www.jma.go.jp/bosai/',
    },
    tsunamiCenter: {
      name: 'JMA Tsunami Warning & Advisory Center',
      hotline: '03-3212-8341',
      bulletinUrl: 'https://www.data.jma.go.jp/multi/tsunami/index.html?lang=en',
    },
    redCross: {
      name: 'Japanese Red Cross Society (日本赤十字社)',
      hotline: '03-3438-1311',
    },
    earlyWarningSystem: 'J-Alert & Earthquake Early Warning (EEW) cell broadcast',
    localizedInstructions: [
      'Protect head and stay away from large glass facades, vending machines, and unreinforced walls.',
      'If in coastal prefectures (Tohoku, Nankai, Hokkaido, Kyushu), evacuate to designated Tsunami Evacuation Buildings immediately.',
      'Extinguish open flames (stoves, gas heaters) only once strong shaking stops.',
    ],
  },
  id: {
    country: 'Indonesia',
    countryCode: 'id',
    flagEmoji: '🇮🇩',
    emergencyNumber: '112',
    policeNumber: '110',
    medicalNumber: '118 / 119',
    fireNumber: '113',
    disasterAgency: {
      name: 'Badan Nasional Penanggulangan Bencana',
      acronym: 'BNPB / BMKG',
      hotline: '117 / 196',
      website: 'https://bnpb.go.id',
    },
    tsunamiCenter: {
      name: 'InaTEWS (Indonesian Tsunami Early Warning System - BMKG)',
      hotline: '021-6546316',
      bulletinUrl: 'https://inatews.bmkg.go.id',
    },
    redCross: {
      name: 'Palang Merah Indonesia (PMI)',
      hotline: '021-7992325',
    },
    earlyWarningSystem: 'BMKG Early Warning Broadcast & Sirens',
    localizedInstructions: [
      'Keluar dari bangunan rentan jika memungkinkan atau berlindung di bawah meja kokoh.',
      'Segera lari ke tempat tinggi (>20 meter di atas permukaan laut) bila gempa kuat terjadi di pesisir.',
      'Waspadai gempa susulan dan tanah longsor di area lereng perbukitan.',
    ],
  },
  cl: {
    country: 'Chile',
    countryCode: 'cl',
    flagEmoji: '🇨🇱',
    emergencyNumber: '133',
    policeNumber: '133 (Carabineros)',
    medicalNumber: '131 (SAMU)',
    fireNumber: '132 (Bomberos)',
    disasterAgency: {
      name: 'Servicio Nacional de Prevención y Respuesta ante Desastres',
      acronym: 'SENAPRED (ex-ONEMI)',
      hotline: '+56 2 2252 4300',
      website: 'https://senapred.cl',
    },
    tsunamiCenter: {
      name: 'SHOA (Servicio Hidrográfico y Oceanográfico de la Armada)',
      hotline: '+56 32 226 6666',
      bulletinUrl: 'http://www.shoa.cl',
    },
    redCross: {
      name: 'Cruz Roja Chilena',
      hotline: '+56 2 2777 7848',
    },
    earlyWarningSystem: 'Sistema de Alerta de Emergencia (SAE)',
    localizedInstructions: [
      'Agáchate, Cúbrete y Afírmate durante el movimiento sísmico.',
      'En zonas costeras, si te cuesta mantenerte en pie, evacúa inmediatamente hacia la cota 30 (sobre 30 m de altura).',
      'No utilices ascensores y corta el suministro de gas si hay olor o rotura.',
    ],
  },
  tr: {
    country: 'Turkey',
    countryCode: 'tr',
    flagEmoji: '🇹🇷',
    emergencyNumber: '112',
    disasterAgency: {
      name: 'Afet ve Acil Durum Yönetimi Başkanlığı',
      acronym: 'AFAD',
      hotline: '112 / 122',
      website: 'https://www.afad.gov.tr',
    },
    tsunamiCenter: {
      name: 'Kandilli Rasathanesi ve Deprem Araştırma Enstitüsü (KRDAE)',
      hotline: '+90 216 516 32 00',
      bulletinUrl: 'http://www.koeri.boun.edu.tr',
    },
    redCross: {
      name: 'Türk Kızılay (Turkish Red Crescent)',
      hotline: '168',
    },
    earlyWarningSystem: 'AFAD Acil Mobil Uygulaması & SMS Sistemi',
    localizedInstructions: [
      'Çök-Kapan-Tutun hareketini uygulayın. Merdivenlere ve balkonlara kesinlikle koşmayın.',
      'Sarsıntı bittikten sonra gaz vanalarını ve elektrik şalterlerini kapatarak toplanma alanına geçin.',
      'Hasarlı binalara artçı sarsıntılar nedeniyle kesinlikle girmeyin.',
    ],
  },
  ph: {
    country: 'Philippines',
    countryCode: 'ph',
    flagEmoji: '🇵🇭',
    emergencyNumber: '911',
    disasterAgency: {
      name: 'National Disaster Risk Reduction and Management Council',
      acronym: 'NDRRMC / PHIVOLCS',
      hotline: '(02) 8911-5061 to 65',
      website: 'https://ndrrmc.gov.ph',
    },
    tsunamiCenter: {
      name: 'PHIVOLCS Tsunami Monitoring Division',
      hotline: '(02) 8426-1468',
      bulletinUrl: 'https://www.phivolcs.dost.gov.ph',
    },
    redCross: {
      name: 'Philippine Red Cross',
      hotline: '143 / (02) 8790-2300',
    },
    earlyWarningSystem: 'NDRRMC Emergency Cell Broadcast System (ECBS)',
    localizedInstructions: [
      'Duck, Cover, and Hold! Protect head from falling fixtures and tiles.',
      'For coastal communities: If sea water recedes unusually or ground shakes strongly, evacuate inland and uphill immediately.',
      'Stay tuned to PHIVOLCS bulletins for aftershock advisories.',
    ],
  },
  mx: {
    country: 'Mexico',
    countryCode: 'mx',
    flagEmoji: '🇲🇽',
    emergencyNumber: '911',
    disasterAgency: {
      name: 'Centro Nacional de Prevención de Desastres',
      acronym: 'CENAPRED / Protección Civil',
      hotline: '800-004-1300',
      website: 'https://www.gob.mx/cenapred',
    },
    tsunamiCenter: {
      name: 'CAT-SEMAR (Centro de Alerta de Tsunamis)',
      hotline: '800-627-4621',
      bulletinUrl: 'https://digaohm.semar.gob.mx/cat/inicio.html',
    },
    redCross: {
      name: 'Cruz Roja Mexicana',
      hotline: '55 5395 1111',
    },
    earlyWarningSystem: 'Sistema de Alerta Sísmica Mexicano (SASMEX)',
    localizedInstructions: [
      'Al escuchar la alerta sísmica o sentir el movimiento: Repliégate a zonas de menor riesgo o evacúa si estás en pisos bajos.',
      'No uses elevadores ni escaleras durante el sismo.',
      'Cierra llaves de gas y desconecta aparatos eléctricos antes de evacuar.',
    ],
  },
  nz: {
    country: 'New Zealand',
    countryCode: 'nz',
    flagEmoji: '🇳🇿',
    emergencyNumber: '111',
    disasterAgency: {
      name: 'National Emergency Management Agency',
      acronym: 'NEMA / GeoNet',
      hotline: '0800 636 287',
      website: 'https://www.civildefence.govt.nz',
    },
    tsunamiCenter: {
      name: 'NEMA National Tsunami Advisory System',
      hotline: '0800 22 22 00',
      bulletinUrl: 'https://www.civildefence.govt.nz',
    },
    redCross: {
      name: 'New Zealand Red Cross',
      hotline: '0800 733 276',
    },
    earlyWarningSystem: 'Emergency Mobile Alert (EMA)',
    localizedInstructions: [
      'Drop, Cover, and Hold! If under a table, hold on until the shaking stops.',
      'Remember: "If it\'s Long or Strong, Get Gone" - evacuate immediately from coastal tsunami evacuation zones.',
      'Check water supplies and keep phone lines open for 111 emergency calls.',
    ],
  },
  gr: {
    country: 'Greece',
    countryCode: 'gr',
    flagEmoji: '🇬🇷',
    emergencyNumber: '112',
    policeNumber: '100',
    medicalNumber: '166 (EKAB)',
    fireNumber: '199',
    disasterAgency: {
      name: 'Earthquake Planning and Protection Organization',
      acronym: 'OASP / General Secretariat for Civil Protection',
      hotline: '213 1510 100',
      website: 'https://www.oasp.gr',
    },
    tsunamiCenter: {
      name: 'National Tsunami Warning Center (NOA-HLNTWC)',
      hotline: '210 3490 000',
      bulletinUrl: 'http://hlntwc.gein.noa.gr',
    },
    redCross: {
      name: 'Hellenic Red Cross (Ελληνικός Ερυθρός Σταυρός)',
      hotline: '210 3613 559',
    },
    earlyWarningSystem: '112 Greece Civil Protection Cell Broadcast',
    localizedInstructions: [
      'Σκύψτε, καλυφθείτε και κρατηθείτε κάτω από ένα γερό έπιπλο.',
      'Αν βρίσκεστε σε παράκτια περιοχή και το σεισμικό τράνταγμα είναι ισχυρό, απομακρυνθείτε αμέσως στην ενδοχώρα.',
      'Μην χρησιμοποιείτε ανελκυστήρες και αποφύγετε τηλεφωνήματα χωρίς απόλυτη ανάγκη.',
    ],
  },
  it: {
    country: 'Italy',
    countryCode: 'it',
    flagEmoji: '🇮🇹',
    emergencyNumber: '112',
    fireNumber: '115',
    medicalNumber: '118',
    disasterAgency: {
      name: 'Dipartimento della Protezione Civile & INGV',
      acronym: 'Protezione Civile / INGV',
      hotline: '800 840 840',
      website: 'https://www.protezionecivile.gov.it',
    },
    tsunamiCenter: {
      name: 'Centro Allerta Tsunami (CAT-INGV)',
      hotline: '06 518601',
      bulletinUrl: 'https://cat.ingv.it',
    },
    redCross: {
      name: 'Croce Rossa Italiana',
      hotline: '1520',
    },
    earlyWarningSystem: 'IT-Alert Sistema Nazionale',
    localizedInstructions: [
      'Riparati sotto un tavolo o lungo una parete portante. Allontanati da finestre e mobili pesanti.',
      'Al termine della scossa, chiudi il rubinetto del gas e l\'interruttore generale dell\'elettricità.',
      'Raggiungi l\'area di attesa della Protezione Civile del tuo comune.',
    ],
  },
  pe: {
    country: 'Peru',
    countryCode: 'pe',
    flagEmoji: '🇵🇪',
    emergencyNumber: '105',
    medicalNumber: '106 (SAMU)',
    fireNumber: '116 (Bomberos)',
    disasterAgency: {
      name: 'Instituto Nacional de Defensa Civil',
      acronym: 'INDECI / IGP',
      hotline: '115 / (01) 225-9898',
      website: 'https://www.gob.pe/indeci',
    },
    tsunamiCenter: {
      name: 'Dirección de Hidrografía y Navegación (DHN - Marina de Guerra)',
      hotline: '(01) 613-6868',
      bulletinUrl: 'https://www.dhn.mil.pe',
    },
    redCross: {
      name: 'Cruz Roja Peruana',
      hotline: '(01) 266-0481',
    },
    earlyWarningSystem: 'SISMATE (Sistema de Mensajería de Alerta Temprana de Emergencia)',
    localizedInstructions: [
      'Ubícate en la Zona Segura interna en caso de sismo (columnas o dinteles).',
      'Si estás cerca del mar y el sismo no te permite mantenerte en pie, evacúa a zonas altas de inmediato.',
      'Ten a la mano tu Mochila para Emergencias con víveres y botiquín.',
    ],
  },
  tw: {
    country: 'Taiwan',
    countryCode: 'tw',
    flagEmoji: '🇹🇼',
    emergencyNumber: '119',
    policeNumber: '110',
    medicalNumber: '119',
    disasterAgency: {
      name: 'National Fire Agency & Central Weather Administration',
      acronym: 'NFA / CWA',
      hotline: '02-81959119',
      website: 'https://www.nfa.gov.tw',
    },
    tsunamiCenter: {
      name: 'CWA Seismological Center Tsunami Warning',
      hotline: '02-2349-1181',
      bulletinUrl: 'https://www.cwa.gov.tw',
    },
    redCross: {
      name: 'Red Cross Society of the Republic of China (Taiwan)',
      hotline: '02-2362-8232',
    },
    earlyWarningSystem: 'PWS (Public Warning System) Cell Broadcast',
    localizedInstructions: [
      '趴下 (Drop)、掩護 (Cover)、穩住 (Hold On) 保護頭頸部。',
      '沿海地區請立即往高處或內陸避難，以防海嘯侵襲。',
      '地震停止後檢查瓦斯、電源，並注意強烈餘震。',
    ],
  },
  pg: {
    country: 'Papua New Guinea',
    countryCode: 'pg',
    flagEmoji: '🇵🇬',
    emergencyNumber: '111',
    policeNumber: '112',
    medicalNumber: '111',
    disasterAgency: {
      name: 'National Disaster Centre',
      acronym: 'NDC / Port Moresby Geophysical Observatory',
      hotline: '+675 301 2999',
      website: 'https://www.pngndc.gov.pg',
    },
    tsunamiCenter: {
      name: 'Pacific Tsunami Warning Center (PTWC)',
      hotline: '+1 808-689-8207',
      bulletinUrl: 'https://www.tsunami.gov',
    },
    redCross: {
      name: 'Papua New Guinea Red Cross Society',
      hotline: '+675 325 2145',
    },
    earlyWarningSystem: 'National Radio & Police Dispatch Broadcasts',
    localizedInstructions: [
      'Move immediately away from steep hillsides prone to catastrophic landslides.',
      'Coastal island residents: Move uphill without delay if shaking is powerful or water draws down.',
      'Check communal water tanks and shelter structures.',
    ],
  },
  vu: {
    country: 'Vanuatu',
    countryCode: 'vu',
    flagEmoji: '🇻🇺',
    emergencyNumber: '112',
    policeNumber: '111',
    medicalNumber: '112',
    disasterAgency: {
      name: 'National Disaster Management Office & VMGD',
      acronym: 'NDMO / VMGD',
      hotline: '+678 22699',
      website: 'https://www.vmgd.gov.vu',
    },
    tsunamiCenter: {
      name: 'VMGD Tsunami Warning Center / PTWC',
      hotline: '+678 22913',
      bulletinUrl: 'https://www.vmgd.gov.vu',
    },
    redCross: {
      name: 'Vanuatu Red Cross Society',
      hotline: '+678 27418',
    },
    earlyWarningSystem: 'VMGD HF Radio & SMS Disaster Network',
    localizedInstructions: [
      'Drop, Cover, and Hold on. Stay clear of coral cliffs and loose rock faces.',
      'If along the coast, head immediately for high ground to escape local tsunami waves.',
      'Listen to Radio Vanuatu for official NDMO directives.',
    ],
  },
  cn: {
    country: 'China',
    countryCode: 'cn',
    flagEmoji: '🇨🇳',
    emergencyNumber: '110',
    medicalNumber: '120',
    fireNumber: '119',
    disasterAgency: {
      name: 'China Earthquake Administration',
      acronym: 'CEA (中国地震局)',
      hotline: '010-88015000',
      website: 'https://www.cea.gov.cn',
    },
    tsunamiCenter: {
      name: 'National Marine Environmental Forecasting Center (NMEFC)',
      hotline: '010-62105700',
      bulletinUrl: 'http://www.nmefc.cn',
    },
    redCross: {
      name: 'Red Cross Society of China (中国红十字会)',
      hotline: '010-65139999',
    },
    earlyWarningSystem: 'National Early Warning Release Center & TV/Mobile Alert',
    localizedInstructions: [
      '就近躲避，伏地、遮挡、抓牢，保护头颈部。',
      '远离高大建筑、玻璃幕墙、高压电线及陡峭山坡。',
      '主震后迅速有序撤离至指定防灾应急避难场所，防范强余震。',
    ],
  },
  in: {
    country: 'India',
    countryCode: 'in',
    flagEmoji: '🇮🇳',
    emergencyNumber: '112',
    policeNumber: '100',
    medicalNumber: '108',
    fireNumber: '101',
    disasterAgency: {
      name: 'National Disaster Management Authority & NDRF',
      acronym: 'NDMA / NDRF',
      hotline: '011-26701728 / 1078',
      website: 'https://ndma.gov.in',
    },
    tsunamiCenter: {
      name: 'Indian National Centre for Ocean Information Services (INCOIS)',
      hotline: '040-23895011',
      bulletinUrl: 'https://incois.gov.in',
    },
    redCross: {
      name: 'Indian Red Cross Society',
      hotline: '011-23716441',
    },
    earlyWarningSystem: 'National Disaster Alert Portal & IMD Earthquake Alerts',
    localizedInstructions: [
      'Drop, Cover, and Hold On! Stay away from brick walls, mirrors, and ceiling fans.',
      'In Himalayan or seismic Zone V regions, move to open grounds immediately if tremors start.',
      'If in coastal Odisha, Tamil Nadu, Kerala, or Andaman & Nicobar, evacuate inland on strong ground shaking.',
    ],
  },
  bd: {
    country: 'Bangladesh',
    countryCode: 'bd',
    flagEmoji: '🇧🇩',
    emergencyNumber: '999',
    policeNumber: '999',
    medicalNumber: '999',
    fireNumber: '16163 / 999',
    disasterAgency: {
      name: 'Department of Disaster Management & Fire Service Civil Defence',
      acronym: 'DDM / FSCD',
      hotline: '02-9858593 / 1090',
      website: 'https://ddm.gov.bd',
    },
    tsunamiCenter: {
      name: 'Bangladesh Meteorological Department (BMD) Early Warning',
      hotline: '02-9135787',
      bulletinUrl: 'https://bmd.gov.bd',
    },
    redCross: {
      name: 'Bangladesh Red Crescent Society (BDRCS)',
      hotline: '02-48310188',
    },
    earlyWarningSystem: 'National Toll-Free Disaster Hotline 1090 & SMS',
    localizedInstructions: [
      'মাটি বা মেঝেতে বসে পড়ুন, শক্ত টেবিল বা খাটের নিচে আশ্রয় নিন এবং শক্ত করে ধরে রাখুন।',
      'বহুতল ভবন থেকে তাড়াহুড়ো করে নামতে গিয়ে সিঁড়ি বা লিফট ব্যবহার করবেন না।',
      'ভূমিকম্প থামার পর দ্রুত খোলা জায়গায় চলে যান এবং গ্যাস ও বিদ্যুৎ সংযোগ বন্ধ করুন।',
    ],
  },
  pk: {
    country: 'Pakistan',
    countryCode: 'pk',
    flagEmoji: '🇵🇰',
    emergencyNumber: '1122',
    disasterAgency: {
      name: 'National Disaster Management Authority',
      acronym: 'NDMA Pakistan',
      hotline: '051-9205037 / 1122',
      website: 'http://www.ndma.gov.pk',
    },
    tsunamiCenter: {
      name: 'Pakistan Meteorological Department (PMD)',
      hotline: '051-9250364',
      bulletinUrl: 'https://www.pmd.gov.pk',
    },
    redCross: {
      name: 'Pakistan Red Crescent Society (Hilal-e-Ahmar)',
      hotline: '051-9250404',
    },
    earlyWarningSystem: 'NDMA Emergency Response & Rescue 1122',
    localizedInstructions: [
      'Take cover immediately under heavy furniture. Keep away from balconies and power lines.',
      'In northern mountain areas (KPK, Gilgit-Baltistan, AJK), watch for massive landslides and rockfalls.',
      'Call 1122 immediately for urgent search and rescue assistance.',
    ],
  },
  ca: {
    country: 'Canada',
    countryCode: 'ca',
    flagEmoji: '🇨🇦',
    emergencyNumber: '911',
    disasterAgency: {
      name: 'Public Safety Canada & Natural Resources Canada',
      acronym: 'PSC / NRCan',
      hotline: '1-800-830-3118',
      website: 'https://www.publicsafety.gc.ca',
    },
    tsunamiCenter: {
      name: 'National Tsunami Warning Center (NOAA / Emergency Info BC)',
      hotline: '1-800-663-3456',
      bulletinUrl: 'https://www.tsunami.gov',
    },
    redCross: {
      name: 'Canadian Red Cross',
      hotline: '1-800-418-1111',
    },
    earlyWarningSystem: 'Alert Ready Canada & Earthquake Early Warning (EEW)',
    localizedInstructions: [
      'Drop, Cover, and Hold On! Protect head and neck until shaking completely stops.',
      'Coast of British Columbia: Move immediately to high ground (above 20m) if strong shaking lasts >30s.',
      'Turn off gas valves only if you suspect or smell a leak.',
    ],
  },
  au: {
    country: 'Australia',
    countryCode: 'au',
    flagEmoji: '🇦🇺',
    emergencyNumber: '000',
    disasterAgency: {
      name: 'National Emergency Management Agency & Geoscience Australia',
      acronym: 'NEMA / GA',
      hotline: '1300 363 400',
      website: 'https://nema.gov.au',
    },
    tsunamiCenter: {
      name: 'Joint Australian Tsunami Warning Centre (JATWC / BOM)',
      hotline: '1300 878 626',
      bulletinUrl: 'http://www.bom.gov.au/tsunami/',
    },
    redCross: {
      name: 'Australian Red Cross Disaster Relief',
      hotline: '1800 733 276',
    },
    earlyWarningSystem: 'Emergency Alert Australia & BOM Seismology Feed',
    localizedInstructions: [
      'Drop, Cover, and Hold On under heavy desk or table.',
      'Check for masonry or parapet collapses before exiting buildings.',
      'Tune into ABC Local Radio for official emergency service broadcasts.',
    ],
  },
  np: {
    country: 'Nepal',
    countryCode: 'np',
    flagEmoji: '🇳🇵',
    emergencyNumber: '100 / 102',
    disasterAgency: {
      name: 'National Disaster Risk Reduction and Management Authority',
      acronym: 'NDRRMA',
      hotline: '1155 / 01-4200105',
      website: 'https://ndrrma.gov.np',
    },
    redCross: {
      name: 'Nepal Red Cross Society',
      hotline: '01-4270650',
    },
    earlyWarningSystem: 'National Seismological Centre (NSC) & SMS Broadcast',
    localizedInstructions: [
      'Drop, Cover, and Hold On. Protect your head with arms or a pillow.',
      'Stay away from brick boundary walls, unreinforced masonry, and steep hill slopes.',
      'After the tremor, move calmly to wide open spaces and assist injured neighbors.',
    ],
  },
  is: {
    country: 'Iceland',
    countryCode: 'is',
    flagEmoji: '🇮🇸',
    emergencyNumber: '112',
    disasterAgency: {
      name: 'Department of Civil Protection and Emergency Management',
      acronym: 'Almannavarnir / IMO',
      hotline: '+354 570 2600 / 112',
      website: 'https://www.almannavarnir.is',
    },
    redCross: {
      name: 'Icelandic Red Cross (Rauði krossinn)',
      hotline: '+354 570 4000',
    },
    earlyWarningSystem: '112 Iceland Emergency Alert Network',
    localizedInstructions: [
      'Duck, Cover, and Hold On! Watch for falling objects, lights, and pictures.',
      'In volcanic rift zones (Reykjanes, Grindavík), be alert for fissures, toxic gases, and sudden magma intrusion.',
      'Check water and heating systems after seismic swarms.',
    ],
  },
};

// Fallback for global / international waters or unrecognized countries
export const GLOBAL_FALLBACK_EMERGENCY: EmergencyContactInfo = {
  country: 'Global Seismic Emergency Protocol',
  countryCode: 'un',
  flagEmoji: '🌐',
  emergencyNumber: '112 / 911',
  disasterAgency: {
    name: 'United Nations Office for Disaster Risk Reduction & USGS',
    acronym: 'UNDRR / USGS',
    hotline: '+41 22 917 8908',
    website: 'https://www.undrr.org',
  },
  tsunamiCenter: {
    name: 'Pacific & Global Tsunami Warning Centers (PTWC / NOAA)',
    hotline: '+1 808-689-8207',
    bulletinUrl: 'https://www.tsunami.gov',
  },
  redCross: {
    name: 'International Federation of Red Cross & Red Crescent (IFRC)',
    hotline: '+41 22 730 4222',
  },
  earlyWarningSystem: 'International Disaster Response Network & USGS PAGER',
  localizedInstructions: [
    'Drop, Cover, and Hold On under heavy, sturdy furniture.',
    'If near ocean or coast, move inland and uphill (at least 30 meters above sea level) immediately if shaking lasts >20 seconds.',
    'Inspect for gas leaks and structural cracks before re-entering buildings. Prepare for strong aftershocks.',
  ],
};

/**
 * Resolves localized emergency info based on country code or country name
 */
export function getEmergencyContactInfo(
  countryName: string,
  countryCode?: string,
  locationName?: string
): EmergencyContactInfo {
  const code = (countryCode || '').toLowerCase();
  if (code && REGIONAL_EMERGENCY_DATA[code]) {
    return REGIONAL_EMERGENCY_DATA[code];
  }

  const name = (countryName || '').toLowerCase();
  const loc = (locationName || '').toLowerCase();

  for (const [key, data] of Object.entries(REGIONAL_EMERGENCY_DATA)) {
    if (name.includes(data.country.toLowerCase()) || loc.includes(data.country.toLowerCase())) {
      return data;
    }
  }

  // Specific state/region matching
  if (name.includes('california') || name.includes('alaska') || name.includes('hawaii') || name.includes('usa') || name.includes('united states') || name.includes('texas')) {
    return REGIONAL_EMERGENCY_DATA.us;
  }
  if (name.includes('japan') || loc.includes('japan') || loc.includes('honshu') || loc.includes('hokkaido')) {
    return REGIONAL_EMERGENCY_DATA.jp;
  }
  if (name.includes('indonesia') || loc.includes('indonesia') || loc.includes('sumatra') || loc.includes('java') || loc.includes('sulawesi')) {
    return REGIONAL_EMERGENCY_DATA.id;
  }
  if (name.includes('chile') || loc.includes('chile')) {
    return REGIONAL_EMERGENCY_DATA.cl;
  }
  if (name.includes('turkey') || name.includes('türkiye') || loc.includes('turkey')) {
    return REGIONAL_EMERGENCY_DATA.tr;
  }
  if (name.includes('philippines') || loc.includes('philippines') || loc.includes('mindanao') || loc.includes('luzon')) {
    return REGIONAL_EMERGENCY_DATA.ph;
  }
  if (name.includes('mexico') || loc.includes('mexico') || loc.includes('oaxaca') || loc.includes('chiapas')) {
    return REGIONAL_EMERGENCY_DATA.mx;
  }
  if (name.includes('new zealand') || loc.includes('new zealand') || loc.includes('kermadec')) {
    return REGIONAL_EMERGENCY_DATA.nz;
  }
  if (name.includes('greece') || loc.includes('greece') || loc.includes('crete')) {
    return REGIONAL_EMERGENCY_DATA.gr;
  }
  if (name.includes('italy') || loc.includes('italy')) {
    return REGIONAL_EMERGENCY_DATA.it;
  }
  if (name.includes('peru') || loc.includes('peru')) {
    return REGIONAL_EMERGENCY_DATA.pe;
  }
  if (name.includes('taiwan') || loc.includes('taiwan')) {
    return REGIONAL_EMERGENCY_DATA.tw;
  }
  if (name.includes('india') || loc.includes('india') || loc.includes('delhi') || loc.includes('gujarat') || loc.includes('assam')) {
    return REGIONAL_EMERGENCY_DATA.in;
  }
  if (name.includes('bangladesh') || loc.includes('bangladesh') || loc.includes('dhaka') || loc.includes('sylhet') || loc.includes('chittagong')) {
    return REGIONAL_EMERGENCY_DATA.bd;
  }
  if (name.includes('pakistan') || loc.includes('pakistan') || loc.includes('balochistan') || loc.includes('islamabad')) {
    return REGIONAL_EMERGENCY_DATA.pk;
  }
  if (name.includes('canada') || loc.includes('canada') || loc.includes('british columbia') || loc.includes('yukon')) {
    return REGIONAL_EMERGENCY_DATA.ca;
  }
  if (name.includes('australia') || loc.includes('australia')) {
    return REGIONAL_EMERGENCY_DATA.au;
  }
  if (name.includes('nepal') || loc.includes('nepal') || loc.includes('kathmandu')) {
    return REGIONAL_EMERGENCY_DATA.np;
  }
  if (name.includes('iceland') || loc.includes('iceland') || loc.includes('reykjavik')) {
    return REGIONAL_EMERGENCY_DATA.is;
  }

  return REGIONAL_EMERGENCY_DATA.us;
}

export interface DisasterHelpCenter {
  id: string;
  name: string;
  agency: string;
  country: string;
  city: string;
  lat: number;
  lng: number;
  hotline: string;
  emergencyNumber: string;
  address: string;
  type: 'National Command Center' | 'Seismological Institute' | 'Search & Rescue Base' | 'Tsunami Center' | 'Civil Defense HQ';
  services: string[];
}

export const GLOBAL_HELP_CENTERS: DisasterHelpCenter[] = [
  {
    id: 'fema-dc',
    name: 'FEMA National Response Coordination Center (NRCC)',
    agency: 'Federal Emergency Management Agency (FEMA)',
    country: 'United States',
    city: 'Washington, D.C.',
    lat: 38.8837,
    lng: -77.0177,
    hotline: '1-800-621-3362',
    emergencyNumber: '911',
    address: '500 C St SW, Washington, DC 20472',
    type: 'National Command Center',
    services: ['24/7 Federal Disaster Relief', 'Search & Rescue Logistics', 'Emergency Housing Assistance', 'USGS ShakeAlert Coordination'],
  },
  {
    id: 'usgs-menlo',
    name: 'USGS Earthquake Science & Hazard Center',
    agency: 'United States Geological Survey',
    country: 'United States',
    city: 'Menlo Park / Moffett Field, CA',
    lat: 37.4115,
    lng: -122.0537,
    hotline: '1-888-275-8747',
    emergencyNumber: '911',
    address: 'Moffett Field, Mountain View, CA 94035',
    type: 'Seismological Institute',
    services: ['Real-time Seismic Monitoring', 'ShakeMap Rapid Analysis', 'Fault Rupture Field Teams'],
  },
  {
    id: 'jma-tokyo',
    name: 'JMA Headquarters Disaster Operations Center',
    agency: 'Japan Meteorological Agency & Tokyo Fire Dept',
    country: 'Japan',
    city: 'Tokyo',
    lat: 35.6669,
    lng: 139.7505,
    hotline: '03-3434-9111',
    emergencyNumber: '119 / 110',
    address: '3-6-9 Toranomon, Minato City, Tokyo 105-8431',
    type: 'National Command Center',
    services: ['J-Alert Rapid Broadcast', 'EEW Earthquake Early Warning', 'Tsunami Evacuation Sirens', 'Hyper Rescue Units'],
  },
  {
    id: 'bnpb-jakarta',
    name: 'Pusdalops BNPB & BMKG National Seismic Center',
    agency: 'Badan Nasional Penanggulangan Bencana',
    country: 'Indonesia',
    city: 'Jakarta',
    lat: -6.2425,
    lng: 106.8687,
    hotline: '117 / 196',
    emergencyNumber: '112 / 110',
    address: 'Jl. Pramuka Raya No.38, Jakarta Timur 13120',
    type: 'National Command Center',
    services: ['InaTEWS Tsunami Warning', 'Emergency Shelter Deployments', 'BASARNAS Search & Rescue'],
  },
  {
    id: 'senapred-santiago',
    name: 'SENAPRED Central Operations Command',
    agency: 'Servicio Nacional de Prevención y Respuesta ante Desastres',
    country: 'Chile',
    city: 'Santiago',
    lat: -33.4542,
    lng: -70.6653,
    hotline: '+56 2 2252 4300',
    emergencyNumber: '133 / 131',
    address: 'Beauchef 1671, Santiago, Región Metropolitana',
    type: 'National Command Center',
    services: ['SAE Emergency Cell Broadcast', 'SHOA Tsunami Evacuation', 'USAR Urban Search & Rescue'],
  },
  {
    id: 'afad-ankara',
    name: 'AFAD Disaster and Emergency Management Presidency',
    agency: 'Ministry of Interior AFAD',
    country: 'Turkey',
    city: 'Ankara',
    lat: 39.8974,
    lng: 32.8122,
    hotline: '112 / 122',
    emergencyNumber: '112',
    address: 'Üniversiteler Mah. Dumlupınar Bulv. No:159, Çankaya, Ankara',
    type: 'National Command Center',
    services: ['Heavy Search & Rescue Logistics', 'Earthquake Container Cities', 'KRDAE Seismic Integration'],
  },
  {
    id: 'phivolcs-manila',
    name: 'PHIVOLCS & NDRRMC Disaster Command Center',
    agency: 'Philippine Institute of Volcanology and Seismology',
    country: 'Philippines',
    city: 'Quezon City, Metro Manila',
    lat: 14.6521,
    lng: 121.0583,
    hotline: '(02) 8911-5061',
    emergencyNumber: '911',
    address: 'PHIVOLCS Building, C.P. Garcia Ave, UP Campus, Diliman, Quezon City',
    type: 'National Command Center',
    services: ['Seismological Alert Bulletins', 'Tsunami Warning System', 'Coast Guard Evacuation Ops'],
  },
  {
    id: 'cenapred-mexico',
    name: 'CENAPRED & Coordinación Nacional de Protección Civil',
    agency: 'Secretaría de Seguridad y Protección Ciudadana',
    country: 'Mexico',
    city: 'Mexico City',
    lat: 19.3093,
    lng: -99.1869,
    hotline: '800-004-1300',
    emergencyNumber: '911',
    address: 'Av. Delfín Madrigal 665, Pedregal de Santo Domingo, Coyoacán, CDMX',
    type: 'National Command Center',
    services: ['SASMEX Seismic Alarm Network', 'Topos Rescue Coordination', 'Plan DN-III-E Military Relief'],
  },
  {
    id: 'geonet-wellington',
    name: 'National Crisis Management Centre (NCMC) & GeoNet',
    agency: 'National Emergency Management Agency (NEMA)',
    country: 'New Zealand',
    city: 'Wellington',
    lat: -41.2784,
    lng: 174.7767,
    hotline: '0800 636 287',
    emergencyNumber: '111',
    address: 'Executive Wing, Parliament Buildings, Wellington 6160',
    type: 'National Command Center',
    services: ['Emergency Mobile Alerts', 'Tsunami Evacuation Coordination', 'USAR New Zealand'],
  },
  {
    id: 'protezione-civile-rome',
    name: 'Dipartimento della Protezione Civile & INGV Sala Sismica',
    agency: 'Presidenza del Consiglio dei Ministri',
    country: 'Italy',
    city: 'Rome',
    lat: 41.9329,
    lng: 12.4935,
    hotline: '800 840 840',
    emergencyNumber: '112 / 115',
    address: 'Via Ulpiano 11, 00193 Roma RM',
    type: 'National Command Center',
    services: ['IT-Alert Broadcast', 'INGV Rapid Seismic Assessment', 'Mobile Field Hospital Deployment'],
  },
  {
    id: 'oasp-athens',
    name: 'OASP Earthquake Planning & Protection HQ',
    agency: 'Ministry of Climate Crisis & Civil Protection',
    country: 'Greece',
    city: 'Athens',
    lat: 37.9942,
    lng: 23.7785,
    hotline: '213 1510 100',
    emergencyNumber: '112 / 199',
    address: 'Xanthou 32, Neo Psychiko 154 51, Athens',
    type: 'National Command Center',
    services: ['112 Greece Alert Dispatches', 'EMAK Special Disaster Units', 'Building Safety Inspections'],
  },
  {
    id: 'indeci-lima',
    name: 'Centro de Operaciones de Emergencia Nacional (COEN - INDECI)',
    agency: 'Instituto Nacional de Defensa Civil',
    country: 'Peru',
    city: 'Lima',
    lat: -12.0911,
    lng: -76.9972,
    hotline: '115 / (01) 225-9898',
    emergencyNumber: '105 / 116',
    address: 'Calle Ricardo Angulo 694, San Isidro, Lima',
    type: 'National Command Center',
    services: ['SISMATE Early Warning', 'Emergency Shelter Supply Hubs', 'Armed Forces Disaster Relief'],
  },
  {
    id: 'cwa-taipei',
    name: 'Central Emergency Operation Center (CEOC) & CWA',
    agency: 'National Fire Agency (NFA)',
    country: 'Taiwan',
    city: 'New Taipei City / Taipei',
    lat: 24.9876,
    lng: 121.5367,
    hotline: '02-81959119',
    emergencyNumber: '119 / 110',
    address: 'No. 200, Sec. 3, Beixin Rd., Xindian Dist., New Taipei City',
    type: 'National Command Center',
    services: ['PWS Cell Broadcast Alerts', 'Special Search & Rescue Team (SSRT)', 'Structural Damage Sensor Grid'],
  },
  {
    id: 'ndrf-delhi',
    name: 'NDRF HQ & National Disaster Management Authority',
    agency: 'National Disaster Response Force (NDRF)',
    country: 'India',
    city: 'New Delhi',
    lat: 28.5672,
    lng: 77.2100,
    hotline: '011-26701728 / 1078',
    emergencyNumber: '112 / 108',
    address: 'NDCC-II Building, Jai Singh Road, New Delhi 110001',
    type: 'National Command Center',
    services: ['NDRF Specialized Battalions', 'IMD Seismic Rapid Alert', 'Canine Search & Heavy Extraction'],
  },
  {
    id: 'fscd-dhaka',
    name: 'Fire Service and Civil Defence Central Command',
    agency: 'Department of Disaster Management (DDM)',
    country: 'Bangladesh',
    city: 'Dhaka',
    lat: 23.7225,
    lng: 90.4072,
    hotline: '02-9858593 / 1090',
    emergencyNumber: '999 / 16163',
    address: 'Kazi Nazrul Islam Ave, Dhaka 1000',
    type: 'National Command Center',
    services: ['Urban Search & Rescue Squads', '1090 Toll-Free Alert Broadcast', 'Cyclone & Tsunami Shelters'],
  },
];

/**
 * Calculates great-circle distance between two coordinates in kilometers (Haversine formula)
 */
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Finds the nearest official disaster response help center from a given coordinate
 */
export function getNearestHelpCenter(lat: number, lng: number): DisasterHelpCenter & { distanceKm: number } {
  let nearest = GLOBAL_HELP_CENTERS[0];
  let minDistance = calculateDistanceKm(lat, lng, nearest.lat, nearest.lng);

  for (const center of GLOBAL_HELP_CENTERS) {
    const dist = calculateDistanceKm(lat, lng, center.lat, center.lng);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = center;
    }
  }

  return {
    ...nearest,
    distanceKm: minDistance,
  };
}

export function getAllHelpCentersSorted(lat?: number, lng?: number): (DisasterHelpCenter & { distanceKm?: number })[] {
  if (lat !== undefined && lng !== undefined) {
    return [...GLOBAL_HELP_CENTERS]
      .map((c) => ({
        ...c,
        distanceKm: calculateDistanceKm(lat, lng, c.lat, c.lng),
      }))
      .sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
  }
  return GLOBAL_HELP_CENTERS;
}
