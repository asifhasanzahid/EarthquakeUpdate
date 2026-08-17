import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { EarthquakeMap } from './components/EarthquakeMap';
import { EarthquakeFeed } from './components/EarthquakeFeed';
import { BiggestEarthquakesSection } from './components/BiggestEarthquakesSection';
import { CountriesActivitySection } from './components/CountriesActivitySection';
import { CountriesHistoricalSection } from './components/CountriesHistoricalSection';
import { TrackerExplainerSection } from './components/TrackerExplainerSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { LiveSeismicTicker } from './components/LiveSeismicTicker';
import { EarthquakeDetailModal } from './components/EarthquakeDetailModal';
import { SearchModal } from './components/SearchModal';
import { CountryDetailModal } from './components/CountryDetailModal';
import { EarthquakeDetailPage } from './components/EarthquakeDetailPage';
import { DashboardPage } from './components/DashboardPage';
import { BiggestEarthquakesPage } from './components/BiggestEarthquakesPage';
import { RecentEarthquakesPage } from './components/RecentEarthquakesPage';
import { CountriesPage } from './components/CountriesPage';
import { LearnPage } from './components/LearnPage';
import { AlertsPage } from './components/AlertsPage';
import { NearMePage } from './components/NearMePage';
import { AboutPage } from './components/AboutPage';
import { PrivacyPage } from './components/PrivacyPage';
import { TermsPage } from './components/TermsPage';
import { DataSourcesPage } from './components/DataSourcesPage';
import { ContactPage } from './components/ContactPage';
import { EmergencyContactsPage } from './components/EmergencyContactsPage';
import {
  Earthquake,
  EarthquakeStats,
  BiggestEarthquakeRecord,
} from './types/earthquake';
import {
  getBaselineEarthquakes,
  calculateStats,
  fetchLiveEarthquakes,
  getBiggestEarthquakesByPeriod,
  getCountriesThisWeek,
  getCountriesMajorHistory,
} from './services/earthquakeService';

export type ActivePageView =
  | 'home'
  | 'dashboard'
  | 'recent'
  | 'biggest'
  | 'countries'
  | 'learn'
  | 'alerts'
  | 'nearMe'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'sources'
  | 'contact'
  | 'emergency'
  | 'detail';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('eq_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    }
    return false; // Default: Light mode always ON by default
  });

  const [earthquakes, setEarthquakes] = useState<Earthquake[]>(getBaselineEarthquakes());
  const [stats, setStats] = useState<EarthquakeStats>(calculateStats(getBaselineEarthquakes()));
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedEarthquake, setSelectedEarthquake] = useState<Earthquake | null>(null);
  const [activeDetailModalEq, setActiveDetailModalEq] = useState<Earthquake | null>(null);
  const [detailedPageEarthquake, setDetailedPageEarthquake] = useState<Earthquake | null>(null);
  const [currentView, setCurrentView] = useState<ActivePageView>('home');

  // Modals state
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  const biggestRecords = getBiggestEarthquakesByPeriod();
  const countriesThisWeek = getCountriesThisWeek();
  const countriesMajorHistory = getCountriesMajorHistory();

  // Track known earthquakes for detection of newly arrived events
  const knownQuakeIdsRef = useRef<Set<string>>(new Set(getBaselineEarthquakes().map((e) => e.id)));

  // Apply dark mode class to root HTML element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('eq_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('eq_theme', 'light');
    }
  }, [darkMode]);

  // Fetch live USGS data on mount and interval
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetchLiveEarthquakes();
      res.earthquakes.forEach((eq) => knownQuakeIdsRef.current.add(eq.id));
      setEarthquakes(res.earthquakes);
      setStats(res.stats);
    } catch (e) {
      console.warn('Failed to load live data, keeping baseline data', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000); // 60 seconds refresh
    return () => clearInterval(interval);
  }, [loadData]);

  // Check URL parameters for permalink on initial mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const eqId = params.get('eq');
    const paramMag = params.get('mag');
    const paramLat = params.get('lat');
    const paramLon = params.get('lon');
    const paramDepth = params.get('depth');
    const paramPlace = params.get('place');
    const viewParam = params.get('view') as ActivePageView | null;

    if (
      viewParam &&
      [
        'dashboard',
        'recent',
        'biggest',
        'countries',
        'learn',
        'alerts',
        'nearMe',
        'about',
        'privacy',
        'terms',
        'sources',
        'contact',
        'emergency',
      ].includes(viewParam)
    ) {
      setCurrentView(viewParam);
    }

    if (eqId || (paramLat && paramLon)) {
      const existing = earthquakes.find((e) => e.id === eqId);
      if (existing) {
        setSelectedEarthquake(existing);
        setDetailedPageEarthquake(existing);
        setCurrentView('detail');
      } else if (paramLat && paramLon) {
        const lat = parseFloat(paramLat);
        const lon = parseFloat(paramLon);
        const mag = paramMag ? parseFloat(paramMag) : 5.0;
        const depth = paramDepth ? parseFloat(paramDepth) : 10;
        const place = paramPlace || `Earthquake (Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)})`;

        const sharedEq: Earthquake = {
          id: eqId || `shared-${Date.now()}`,
          mag,
          magType: 'mww',
          place,
          distanceFromPlace: 'Near:',
          locationName: place,
          country: 'Shared Event',
          countryCode: 'un',
          flagEmoji: '🌐',
          time: Date.now() - 3600000,
          updated: Date.now(),
          tz: null,
          url: eqId ? `https://earthquake.usgs.gov/earthquakes/eventpage/${eqId}` : 'https://earthquake.usgs.gov/',
          felt: 45,
          cdi: 5.0,
          mmi: Math.min(9.0, Math.max(1, mag * 1.15 - 1.2)),
          alert: mag >= 7.0 ? 'red' : mag >= 6.0 ? 'orange' : 'yellow',
          status: 'reviewed',
          tsunami: mag >= 7.0 ? 1 : 0,
          sig: Math.round(mag * 100),
          net: 'us',
          code: eqId || 'custom',
          coordinates: [lon, lat, depth],
          isAftershock: false,
          tectonicPlate: 'Pacific / Convergent Margin',
        };

        setSelectedEarthquake(sharedEq);
        setDetailedPageEarthquake(sharedEq);
        setCurrentView('detail');
      }
    }
  }, [earthquakes]);

  const handleSelectEarthquake = (eq: Earthquake) => {
    setSelectedEarthquake(eq);
    setDetailedPageEarthquake(eq);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectBiggestRecord = (record: BiggestEarthquakeRecord) => {
    const matched = earthquakes.find((e) => e.id === record.id) || {
      id: record.id,
      mag: record.mag,
      magType: record.magType,
      place: `Near ${record.location}`,
      distanceFromPlace: 'Near:',
      locationName: record.location,
      country: record.country,
      countryCode: 'un',
      flagEmoji: record.flagEmoji,
      time: record.time,
      updated: record.time,
      tz: null,
      url: `https://earthquake.usgs.gov/earthquakes/eventpage/${record.id}`,
      felt: 150,
      cdi: 6.2,
      mmi: 6.5,
      alert: 'yellow',
      status: 'reviewed',
      tsunami: 0,
      sig: 600,
      net: 'us',
      code: record.id,
      coordinates: record.coordinates,
      isAftershock: false,
      tectonicPlate: 'Pacific / Subduction Trench',
    };
    setSelectedEarthquake(matched as Earthquake);
    setDetailedPageEarthquake(matched as Earthquake);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (view: ActivePageView) => {
    if (view !== 'detail') {
      setDetailedPageEarthquake(null);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToFeed = () => {
    navigateTo('home');
    setTimeout(() => {
      const el = document.getElementById('earthquake-feed-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b1120] dark:text-slate-100 flex flex-col font-sans transition-colors duration-300 bg-seismic-grid">
      {/* Live Global Earthquake Telemetry Ticker */}
      <LiveSeismicTicker
        earthquakes={earthquakes}
        onSelectEarthquake={handleSelectEarthquake}
      />

      {/* Top Navigation Bar */}
      <Navbar
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenNearMe={() => navigateTo('nearMe')}
        onOpenAlerts={() => navigateTo('alerts')}
        onOpenLearn={() => navigateTo('learn')}
        onOpenRecent={() => navigateTo('recent')}
        onOpenBiggest={() => navigateTo('biggest')}
        onOpenCountries={() => navigateTo('countries')}
        onOpenDashboard={() => navigateTo('dashboard')}
        onNavigateHome={() => navigateTo('home')}
        activeSection={currentView}
      />

      {/* Dynamic View Router */}
      {currentView === 'dashboard' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <DashboardPage
            earthquakes={earthquakes}
            stats={stats}
            onSelectEarthquake={handleSelectEarthquake}
            onNavigateHome={() => navigateTo('home')}
            onOpenRecent={() => navigateTo('recent')}
            onOpenBiggest={() => navigateTo('biggest')}
            onOpenAlerts={() => navigateTo('alerts')}
            onOpenNearMe={() => navigateTo('nearMe')}
            onRefreshData={loadData}
            isLoading={isLoading}
            darkMode={darkMode}
          />
        </main>
      ) : currentView === 'recent' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <RecentEarthquakesPage
            earthquakes={earthquakes}
            onSelectEarthquake={handleSelectEarthquake}
            onNavigateHome={() => navigateTo('home')}
            onOpenBiggest={() => navigateTo('biggest')}
            darkMode={darkMode}
          />
        </main>
      ) : currentView === 'biggest' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <BiggestEarthquakesPage
            darkMode={darkMode}
            onNavigateHome={() => navigateTo('home')}
            onNavigateRecent={() => navigateTo('recent')}
            onSelectEarthquake={handleSelectEarthquake}
          />
        </main>
      ) : currentView === 'countries' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <CountriesPage
            earthquakes={earthquakes}
            onSelectEarthquake={handleSelectEarthquake}
            onNavigateHome={() => navigateTo('home')}
            onOpenRecent={() => navigateTo('recent')}
            darkMode={darkMode}
          />
        </main>
      ) : currentView === 'learn' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <LearnPage
            onNavigateHome={() => navigateTo('home')}
            onOpenRecent={() => navigateTo('recent')}
            onOpenAlerts={() => navigateTo('alerts')}
            darkMode={darkMode}
          />
        </main>
      ) : currentView === 'alerts' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <AlertsPage
            earthquakes={earthquakes}
            onSelectEarthquake={handleSelectEarthquake}
            onNavigateHome={() => navigateTo('home')}
            onOpenRecent={() => navigateTo('recent')}
            darkMode={darkMode}
          />
        </main>
      ) : currentView === 'nearMe' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <NearMePage
            earthquakes={earthquakes}
            onSelectEarthquake={handleSelectEarthquake}
            onNavigateHome={() => navigateTo('home')}
            onOpenRecent={() => navigateTo('recent')}
            darkMode={darkMode}
          />
        </main>
      ) : currentView === 'about' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <AboutPage
            onNavigateHome={() => navigateTo('home')}
            onOpenSources={() => navigateTo('sources')}
            onOpenContact={() => navigateTo('contact')}
            onOpenEmergency={() => navigateTo('emergency')}
          />
        </main>
      ) : currentView === 'privacy' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <PrivacyPage
            onNavigateHome={() => navigateTo('home')}
            onOpenContact={() => navigateTo('contact')}
          />
        </main>
      ) : currentView === 'terms' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <TermsPage
            onNavigateHome={() => navigateTo('home')}
            onOpenEmergency={() => navigateTo('emergency')}
            onOpenContact={() => navigateTo('contact')}
          />
        </main>
      ) : currentView === 'sources' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <DataSourcesPage
            onNavigateHome={() => navigateTo('home')}
            onOpenAbout={() => navigateTo('about')}
            onOpenContact={() => navigateTo('contact')}
          />
        </main>
      ) : currentView === 'contact' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <ContactPage
            onNavigateHome={() => navigateTo('home')}
            onOpenEmergency={() => navigateTo('emergency')}
          />
        </main>
      ) : currentView === 'emergency' ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <EmergencyContactsPage
            onNavigateHome={() => navigateTo('home')}
            onOpenAlerts={() => navigateTo('alerts')}
          />
        </main>
      ) : currentView === 'detail' && detailedPageEarthquake ? (
        <main className="flex-1 animate-in fade-in duration-200">
          <EarthquakeDetailPage
            earthquake={detailedPageEarthquake}
            onBack={() => navigateTo('home')}
            onSelectAnother={(eq) => {
              setDetailedPageEarthquake(eq);
              setSelectedEarthquake(eq);
            }}
            allEarthquakes={earthquakes}
            darkMode={darkMode}
            onOpenRecent={() => navigateTo('recent')}
            onOpenBiggest={() => navigateTo('biggest')}
            onOpenMap={() => {
              navigateTo('home');
              setTimeout(() => {
                window.scrollTo({ top: 120, behavior: 'smooth' });
              }, 50);
            }}
          />
        </main>
      ) : (
        <main className="flex-1">
          {/* Hero Section with Title and Summary */}
          <HeroSection
            earthquakes={earthquakes}
            onSeeAllQuakes={scrollToFeed}
            onOpenSearch={() => setIsSearchOpen(true)}
            onSelectCountry={(country) => setSelectedCountry(country)}
            onSelectEarthquake={handleSelectEarthquake}
          />

          {/* Full-width Interactive Leaflet Map with Repeatedly Animated Symbols */}
          <EarthquakeMap
            earthquakes={earthquakes}
            selectedEarthquake={selectedEarthquake}
            onSelectEarthquake={handleSelectEarthquake}
            onNavigateToDetail={handleSelectEarthquake}
            darkMode={darkMode}
          />

          {/* Today's Earthquakes Feed & Grid */}
          <EarthquakeFeed
            earthquakes={earthquakes}
            stats={stats}
            onSelectEarthquake={handleSelectEarthquake}
            onOpenNearMe={() => navigateTo('nearMe')}
            onRefresh={loadData}
            isLoading={isLoading}
          />

          {/* Biggest Earthquakes by Time Period */}
          <BiggestEarthquakesSection
            records={biggestRecords}
            onSelectRecord={handleSelectBiggestRecord}
            onViewAllBiggest={() => navigateTo('biggest')}
          />

          {/* Countries With Most Earthquakes This Week (M4.5+) */}
          <CountriesActivitySection
            countries={countriesThisWeek}
            onSelectCountry={(country) => setSelectedCountry(country)}
            onViewAllCountries={() => navigateTo('countries')}
          />

          {/* Countries With Most Major (M7+) Earthquakes in History */}
          <CountriesHistoricalSection
            countries={countriesMajorHistory}
            onSelectCountry={(country) => setSelectedCountry(country)}
          />

          {/* Global Earthquake Tracker Explainer & Info Box */}
          <TrackerExplainerSection
            onOpenNearMe={() => navigateTo('nearMe')}
            onOpenLearn={() => navigateTo('learn')}
            onOpenAlerts={() => navigateTo('alerts')}
            onOpenCountries={() => navigateTo('countries')}
          />

          {/* Frequently Asked Questions */}
          <FaqSection />
        </main>
      )}

      {/* Redesigned Comprehensive Footer */}
      <Footer
        onOpenDashboard={() => navigateTo('dashboard')}
        onOpenRecent={() => navigateTo('recent')}
        onOpenBiggest={() => navigateTo('biggest')}
        onOpenCountries={() => navigateTo('countries')}
        onOpenNearMe={() => navigateTo('nearMe')}
        onOpenAlerts={() => navigateTo('alerts')}
        onOpenLearn={() => navigateTo('learn')}
        onOpenAbout={() => navigateTo('about')}
        onOpenPrivacy={() => navigateTo('privacy')}
        onOpenTerms={() => navigateTo('terms')}
        onOpenSources={() => navigateTo('sources')}
        onOpenContact={() => navigateTo('contact')}
        onOpenEmergency={() => navigateTo('emergency')}
        onNavigateHome={() => navigateTo('home')}
      />

      {/* Interactive Modals */}
      <EarthquakeDetailModal
        earthquake={activeDetailModalEq}
        onClose={() => setActiveDetailModalEq(null)}
        onViewOnMap={(eq) => {
          setSelectedEarthquake(eq);
          setDetailedPageEarthquake(eq);
          setCurrentView('detail');
        }}
      />

      <SearchModal
        earthquakes={earthquakes}
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectEarthquake={handleSelectEarthquake}
      />

      <CountryDetailModal
        countryName={selectedCountry}
        earthquakes={earthquakes}
        isOpen={Boolean(selectedCountry)}
        onClose={() => setSelectedCountry(null)}
        onSelectEarthquake={handleSelectEarthquake}
      />
    </div>
  );
}
