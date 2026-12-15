// Preset cities for prayer times. "Use my location" (expo-location) replaces
// these with the device's coordinates.
export type MethodId = 'MuslimWorldLeague' | 'Egyptian' | 'Karachi' | 'UmmAlQura' | 'Dubai' | 'MoonsightingCommittee' | 'NorthAmerica' | 'Kuwait' | 'Qatar' | 'Singapore' | 'Turkey';

export type City = { id: string; name: string; country: string; lat: number; lng: number; method: MethodId };

export const CITIES: City[] = [
  { id: 'makkah', name: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, method: 'UmmAlQura' },
  { id: 'madinah', name: 'Madinah', country: 'Saudi Arabia', lat: 24.4672, lng: 39.6111, method: 'UmmAlQura' },
  { id: 'karachi', name: 'Karachi', country: 'Pakistan', lat: 24.8607, lng: 67.0011, method: 'Karachi' },
  { id: 'lahore', name: 'Lahore', country: 'Pakistan', lat: 31.5204, lng: 74.3587, method: 'Karachi' },
  { id: 'islamabad', name: 'Islamabad', country: 'Pakistan', lat: 33.6844, lng: 73.0479, method: 'Karachi' },
  { id: 'dubai', name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708, method: 'Dubai' },
  { id: 'doha', name: 'Doha', country: 'Qatar', lat: 25.2854, lng: 51.531, method: 'Qatar' },
  { id: 'cairo', name: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357, method: 'Egyptian' },
  { id: 'istanbul', name: 'Istanbul', country: 'Türkiye', lat: 41.0082, lng: 28.9784, method: 'Turkey' },
  { id: 'london', name: 'London', country: 'UK', lat: 51.5074, lng: -0.1278, method: 'MoonsightingCommittee' },
  { id: 'newyork', name: 'New York', country: 'USA', lat: 40.7128, lng: -74.006, method: 'NorthAmerica' },
  { id: 'toronto', name: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832, method: 'NorthAmerica' },
  { id: 'jakarta', name: 'Jakarta', country: 'Indonesia', lat: -6.2088, lng: 106.8456, method: 'Singapore' },
  { id: 'kualalumpur', name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lng: 101.6869, method: 'Singapore' },
  { id: 'dhaka', name: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lng: 90.4125, method: 'Karachi' },
];

export const METHOD_LABELS: Record<MethodId, string> = {
  MuslimWorldLeague: 'Muslim World League',
  Egyptian: 'Egyptian General Authority',
  Karachi: 'University of Islamic Sciences, Karachi',
  UmmAlQura: 'Umm al-Qura, Makkah',
  Dubai: 'Dubai',
  MoonsightingCommittee: 'Moonsighting Committee',
  NorthAmerica: 'ISNA (North America)',
  Kuwait: 'Kuwait',
  Qatar: 'Qatar',
  Singapore: 'Singapore / SE Asia',
  Turkey: 'Diyanet (Türkiye)',
};
