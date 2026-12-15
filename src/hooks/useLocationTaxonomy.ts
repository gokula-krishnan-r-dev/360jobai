/**
 * useLocationTaxonomy
 * Fetches distinct job locations from the DB, parses them into a
 * Country → State/Region → City hierarchy, and exposes cascading
 * select options for the jobs filter panel.
 *
 * Location formats found in DB:
 *  "City, US-State"       e.g. "Austin, TX"          → country=USA, state=TX,  city=Austin
 *  "City, India-State"    e.g. "Bangalore, Karnataka" → country=India, state=Karnataka, city=Bangalore
 *  "City, Country"        e.g. "Berlin, Germany"      → country=Germany, city=Berlin
 *  "City only"            e.g. "Singapore"            → country=Singapore, city=Singapore
 *  "Remote*"              special bucket              → country=Remote
 */

import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';

// Two-letter codes that belong to US states
const US_STATE_CODES = new Set([
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY','DC',
]);

// Indian states (full names) that appear in the DB
const INDIA_STATES = new Set([
  'Andhra Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana',
  'Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
  'Uttarakhand','West Bengal','Jammu & Kashmir','Delhi','NCR',
]);

// Countries that appear as the second segment but are NOT states
const KNOWN_COUNTRIES = new Set([
  'Australia','Austria','Argentina','Brazil','Canada','China','Czech Republic',
  'Denmark','Finland','France','Germany','Hong Kong','India','Ireland','Israel',
  'Japan','Kenya','Malaysia','Mexico','Netherlands','Nigeria','Norway','Poland',
  'Singapore','South Korea','Spain','Sweden','Switzerland','Taiwan','UAE',
  'UK','USA','Worldwide',
]);

export interface LocationNode {
  country: string;
  state: string | null;   // null when there is no intermediate state/region
  city: string;
  raw: string;            // original location string in DB
}

export interface LocationTaxonomy {
  countries: string[];
  statesByCountry: Record<string, string[]>;
  citiesByCountryState: Record<string, string[]>; // key = "country||state" or "country||"
}

function parseLocation(raw: string): LocationNode {
  const trimmed = raw.trim();

  // Remote bucket
  if (/^remote/i.test(trimmed)) {
    return { country: 'Remote', state: null, city: trimmed, raw };
  }

  const parts = trimmed.split(',').map(p => p.trim());

  if (parts.length === 1) {
    // Single token — treat as both city and country (e.g. "Singapore")
    const token = parts[0];
    const country = KNOWN_COUNTRIES.has(token) ? token : token;
    return { country, state: null, city: token, raw };
  }

  const city = parts[0];
  const second = parts[1];

  // US state code (2 uppercase letters or known abbrev)
  if (US_STATE_CODES.has(second.toUpperCase())) {
    return { country: 'USA', state: second.toUpperCase(), city, raw };
  }

  // Indian state
  if (INDIA_STATES.has(second)) {
    return { country: 'India', state: second, city, raw };
  }

  // Known country as second segment
  if (KNOWN_COUNTRIES.has(second)) {
    return { country: second, state: null, city, raw };
  }

  // Fallback — treat second segment as country
  return { country: second, state: null, city, raw };
}

export function buildTaxonomy(raws: string[]): LocationTaxonomy {
  const nodes = raws.map(parseLocation);

  const countriesSet = new Set<string>();
  const statesByCountry: Record<string, Set<string>> = {};
  const citiesByCountryState: Record<string, Set<string>> = {};

  for (const n of nodes) {
    countriesSet.add(n.country);

    const stateKey = `${n.country}||${n.state ?? ''}`;
    if (n.state) {
      if (!statesByCountry[n.country]) statesByCountry[n.country] = new Set();
      statesByCountry[n.country].add(n.state);
    }

    if (!citiesByCountryState[stateKey]) citiesByCountryState[stateKey] = new Set();
    citiesByCountryState[stateKey].add(n.city);
  }

  const sortedCountries = [...countriesSet].sort((a, b) => {
    // Pin Remote last
    if (a === 'Remote') return 1;
    if (b === 'Remote') return -1;
    // Pin India and USA first
    if (a === 'India') return -1; if (b === 'India') return 1;
    if (a === 'USA') return -1;   if (b === 'USA') return 1;
    return a.localeCompare(b);
  });

  return {
    countries: sortedCountries,
    statesByCountry: Object.fromEntries(
      Object.entries(statesByCountry).map(([k, v]) => [k, [...v].sort()])
    ),
    citiesByCountryState: Object.fromEntries(
      Object.entries(citiesByCountryState).map(([k, v]) => [k, [...v].sort()])
    ),
  };
}

// ---------------------------------------------------------------------------

export interface UseLocationTaxonomyReturn {
  taxonomy: LocationTaxonomy | null;
  loading: boolean;
}

export function useLocationTaxonomy(): UseLocationTaxonomyReturn {
  const [taxonomy, setTaxonomy] = useState<LocationTaxonomy | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from('jobs')
      .select('location')
      .eq('status', 'active')
      .not('location', 'is', null)
      .then(({ data }) => {
        if (cancelled || !data) return;
        const raws = [...new Set((data as { location: string }[]).map(r => r.location))];
        setTaxonomy(buildTaxonomy(raws));
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  return { taxonomy, loading };
}

/** Build the ilike location string to pass to getJobs() */
export function buildLocationFilter(
  country: string,
  state: string,
  city: string,
): string {
  if (city && city !== 'all') return city;
  if (state && state !== 'all') return state;
  if (country && country !== 'all') {
    if (country === 'Remote') return 'Remote';
    return country;
  }
  return '';
}
