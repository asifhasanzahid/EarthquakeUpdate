import { Earthquake } from '../types/earthquake';

/**
 * Updates dynamic Document Title, Meta tags, and Schema.org JSON-LD structured data
 * for search engine crawlability and instant keyword relevance.
 */
export function updateSEOForEarthquake(eq: Earthquake | null) {
  if (typeof document === 'undefined') return;

  if (eq) {
    const title = `M ${eq.mag.toFixed(1)} - ${eq.place} | Earthquake Update - Live Seismic Map & News`;
    const description = `Breaking Earthquake Report: Magnitude ${eq.mag.toFixed(1)} seismic event detected near ${eq.place} (${eq.country}) at ${eq.coordinates[1].toFixed(4)}°N, ${eq.coordinates[0].toFixed(4)}°E with ${eq.coordinates[2]} km depth. View real-time satellite map, intensity scale, and tectonic analysis on Earthquake Update.`;
    const keywords = `${eq.place} earthquake, ${eq.country} earthquake update, M${eq.mag.toFixed(1)} earthquake, ${eq.locationName} tremor, live seismic map, USGS ${eq.code}, tectonic plate ${eq.tectonicPlate}, earthquake update`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'keywords', keywords);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'twitter:title', title);
    setMetaTag('property', 'twitter:description', description);

    // Dynamic JSON-LD structured data for Google Rich Results (Event + Disaster Event)
    const jsonLdData = {
      '@context': 'https://schema.org',
      '@type': 'Event',
      'name': `Magnitude ${eq.mag.toFixed(1)} Earthquake - ${eq.place} | Earthquake Update`,
      'startDate': new Date(eq.time).toISOString(),
      'eventStatus': 'https://schema.org/EventScheduled',
      'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
      'location': {
        '@type': 'Place',
        'name': eq.place,
        'address': {
          '@type': 'PostalAddress',
          'addressCountry': eq.country,
        },
        'geo': {
          '@type': 'GeoCoordinates',
          'latitude': eq.coordinates[1],
          'longitude': eq.coordinates[0],
          'elevation': `${-eq.coordinates[2]} km`,
        },
      },
      'description': description,
      'organizer': {
        '@type': 'Organization',
        'name': 'Earthquake Update • USGS & EMSC Seismic Monitoring',
        'url': eq.url,
      },
    };

    updateDynamicJsonLd('earthquake-event-schema', jsonLdData);
  } else {
    // Reset to Home Default SEO
    const defaultTitle = "Earthquake Update — Live World Earthquake Tracker, USGS Map & Seismic News";
    const defaultDesc = "Real-time global earthquake monitoring and live seismic tracker. Interactive world map, USGS & EMSC live feeds, magnitude ratings, hypocenter coordinates, safety advisories, and geological plate analysis.";
    const defaultKeywords = "earthquake update, live earthquake tracker, recent earthquakes worldwide, biggest earthquakes today, seismic map, usgs live earthquakes, earth tremor, tectonic plate boundary, subduction zone, epicenter coordinates, earthquake alert";

    document.title = defaultTitle;
    setMetaTag('name', 'description', defaultDesc);
    setMetaTag('name', 'keywords', defaultKeywords);
    setMetaTag('property', 'og:title', defaultTitle);
    setMetaTag('property', 'og:description', defaultDesc);
    setMetaTag('property', 'twitter:title', defaultTitle);
    setMetaTag('property', 'twitter:description', defaultDesc);

    removeDynamicJsonLd('earthquake-event-schema');
  }
}

function setMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let meta = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attrName, attrValue);
    document.head.appendChild(meta);
  }
  meta.content = content;
}

function updateDynamicJsonLd(id: string, data: object) {
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.text = JSON.stringify(data);
}

function removeDynamicJsonLd(id: string) {
  const script = document.getElementById(id);
  if (script && script.parentNode) {
    script.parentNode.removeChild(script);
  }
}
