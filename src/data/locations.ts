import type { CalcMethodKey, CityLocation } from '../types';

export const CALC_METHODS: Array<{
  key: CalcMethodKey;
  label: string;
  region: string;
}> = [
  { key: 'UmmAlQura', label: 'Umm al-Qura University, Makkah', region: 'Saudi Arabia & Gulf' },
  { key: 'MuslimWorldLeague', label: 'Muslim World League (MWL)', region: 'Europe, Global Default' },
  { key: 'Egyptian', label: 'Egyptian General Authority', region: 'Egypt, North & Sub-Saharan Africa' },
  { key: 'NorthAmerica', label: 'ISNA (North America)', region: 'United States & Canada' },
  { key: 'Karachi', label: 'University of Islamic Sciences, Karachi', region: 'Pakistan, India, Bangladesh' },
  { key: 'Turkey', label: 'Diyanet İşleri Başkanlığı', region: 'Turkey & Balkans' },
  { key: 'Dubai', label: 'Dubai / UAE', region: 'United Arab Emirates' },
  { key: 'Qatar', label: 'Qatar Calendar House', region: 'Qatar' },
  { key: 'Kuwait', label: 'Kuwait', region: 'Kuwait' },
  { key: 'Singapore', label: 'MUIS (Singapore / SE Asia)', region: 'Singapore, Malaysia, Indonesia' },
  { key: 'Tehran', label: 'Institute of Geophysics, Tehran', region: 'Iran' },
  { key: 'MoonsightingCommittee', label: 'Moonsighting Committee', region: 'Worldwide' },
];

/**
 * Curated global directory covering major countries and capitals across every continent.
 * Users can also search ANY town or village worldwide via live geocoding or use GPS.
 */
export const WORLD_CITIES: CityLocation[] = [
  // Arabian Peninsula & Middle East
  { id: 'sa-makkah', city: 'Makkah', country: 'Saudi Arabia', countryCode: 'SA', latitude: 21.4225, longitude: 39.8262, timezone: 'Asia/Riyadh', method: 'UmmAlQura' },
  { id: 'sa-madinah', city: 'Madinah', country: 'Saudi Arabia', countryCode: 'SA', latitude: 24.4672, longitude: 39.6111, timezone: 'Asia/Riyadh', method: 'UmmAlQura' },
  { id: 'sa-riyadh', city: 'Riyadh', country: 'Saudi Arabia', countryCode: 'SA', latitude: 24.7136, longitude: 46.6753, timezone: 'Asia/Riyadh', method: 'UmmAlQura' },
  { id: 'sa-jeddah', city: 'Jeddah', country: 'Saudi Arabia', countryCode: 'SA', latitude: 21.4858, longitude: 39.1925, timezone: 'Asia/Riyadh', method: 'UmmAlQura' },
  { id: 'ae-dubai', city: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai', method: 'Dubai' },
  { id: 'ae-abudhabi', city: 'Abu Dhabi', country: 'United Arab Emirates', countryCode: 'AE', latitude: 24.4539, longitude: 54.3773, timezone: 'Asia/Dubai', method: 'Dubai' },
  { id: 'qa-doha', city: 'Doha', country: 'Qatar', countryCode: 'QA', latitude: 25.2854, longitude: 51.531, timezone: 'Asia/Qatar', method: 'Qatar' },
  { id: 'kw-city', city: 'Kuwait City', country: 'Kuwait', countryCode: 'KW', latitude: 29.3759, longitude: 47.9774, timezone: 'Asia/Kuwait', method: 'Kuwait' },
  { id: 'bh-manama', city: 'Manama', country: 'Bahrain', countryCode: 'BH', latitude: 26.2285, longitude: 50.586, timezone: 'Asia/Bahrain', method: 'UmmAlQura' },
  { id: 'om-muscat', city: 'Muscat', country: 'Oman', countryCode: 'OM', latitude: 23.588, longitude: 58.3829, timezone: 'Asia/Muscat', method: 'UmmAlQura' },
  { id: 'jo-amman', city: 'Amman', country: 'Jordan', countryCode: 'JO', latitude: 31.9454, longitude: 35.9284, timezone: 'Asia/Amman', method: 'MuslimWorldLeague' },
  { id: 'ps-jerusalem', city: 'Jerusalem (Al-Quds)', country: 'Palestine', countryCode: 'PS', latitude: 31.7767, longitude: 35.2345, timezone: 'Asia/Jerusalem', method: 'Egyptian' },
  { id: 'lb-beirut', city: 'Beirut', country: 'Lebanon', countryCode: 'LB', latitude: 33.8938, longitude: 35.5018, timezone: 'Asia/Beirut', method: 'Egyptian' },
  { id: 'sy-damascus', city: 'Damascus', country: 'Syria', countryCode: 'SY', latitude: 33.5138, longitude: 36.2765, timezone: 'Asia/Damascus', method: 'Egyptian' },
  { id: 'iq-baghdad', city: 'Baghdad', country: 'Iraq', countryCode: 'IQ', latitude: 33.3152, longitude: 44.3661, timezone: 'Asia/Baghdad', method: 'UmmAlQura' },
  { id: 'ye-sanaa', city: 'Sanaa', country: 'Yemen', countryCode: 'YE', latitude: 15.3694, longitude: 44.191, timezone: 'Asia/Aden', method: 'UmmAlQura' },
  { id: 'ir-tehran', city: 'Tehran', country: 'Iran', countryCode: 'IR', latitude: 35.6892, longitude: 51.389, timezone: 'Asia/Tehran', method: 'Tehran' },
  { id: 'tr-istanbul', city: 'Istanbul', country: 'Turkey', countryCode: 'TR', latitude: 41.0082, longitude: 28.9784, timezone: 'Europe/Istanbul', method: 'Turkey' },
  { id: 'tr-ankara', city: 'Ankara', country: 'Turkey', countryCode: 'TR', latitude: 39.9334, longitude: 32.8597, timezone: 'Europe/Istanbul', method: 'Turkey' },

  // North Africa
  { id: 'eg-cairo', city: 'Cairo', country: 'Egypt', countryCode: 'EG', latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo', method: 'Egyptian' },
  { id: 'eg-alex', city: 'Alexandria', country: 'Egypt', countryCode: 'EG', latitude: 31.2001, longitude: 29.9187, timezone: 'Africa/Cairo', method: 'Egyptian' },
  { id: 'dz-algiers', city: 'Algiers', country: 'Algeria', countryCode: 'DZ', latitude: 36.7538, longitude: 3.0588, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-oran', city: 'Oran', country: 'Algeria', countryCode: 'DZ', latitude: 35.6971, longitude: -0.6308, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-constantine', city: 'Constantine', country: 'Algeria', countryCode: 'DZ', latitude: 36.365, longitude: 6.6147, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-annaba', city: 'Annaba', country: 'Algeria', countryCode: 'DZ', latitude: 36.9, longitude: 7.7667, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-blida', city: 'Blida', country: 'Algeria', countryCode: 'DZ', latitude: 36.47, longitude: 2.83, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-setif', city: 'Sétif', country: 'Algeria', countryCode: 'DZ', latitude: 36.1911, longitude: 5.4137, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-tlemcen', city: 'Tlemcen', country: 'Algeria', countryCode: 'DZ', latitude: 34.8783, longitude: -1.315, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-batna', city: 'Batna', country: 'Algeria', countryCode: 'DZ', latitude: 35.5559, longitude: 6.1741, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-bejaia', city: 'Béjaïa', country: 'Algeria', countryCode: 'DZ', latitude: 36.7509, longitude: 5.0567, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-ghardaia', city: 'Ghardaïa', country: 'Algeria', countryCode: 'DZ', latitude: 32.4909, longitude: 3.6735, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'dz-tamanrasset', city: 'Tamanrasset', country: 'Algeria', countryCode: 'DZ', latitude: 22.785, longitude: 5.5228, timezone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
  { id: 'ma-casablanca', city: 'Casablanca', country: 'Morocco', countryCode: 'MA', latitude: 33.5731, longitude: -7.5898, timezone: 'Africa/Casablanca', method: 'MuslimWorldLeague' },
  { id: 'ma-rabat', city: 'Rabat', country: 'Morocco', countryCode: 'MA', latitude: 34.0209, longitude: -6.8416, timezone: 'Africa/Casablanca', method: 'MuslimWorldLeague' },
  { id: 'ma-marrakech', city: 'Marrakech', country: 'Morocco', countryCode: 'MA', latitude: 31.6295, longitude: -7.9811, timezone: 'Africa/Casablanca', method: 'MuslimWorldLeague' },
  { id: 'tn-tunis', city: 'Tunis', country: 'Tunisia', countryCode: 'TN', latitude: 36.8065, longitude: 10.1815, timezone: 'Africa/Tunis', method: 'MuslimWorldLeague' },
  { id: 'ly-tripoli', city: 'Tripoli', country: 'Libya', countryCode: 'LY', latitude: 32.8872, longitude: 13.1913, timezone: 'Africa/Tripoli', method: 'Egyptian' },
  { id: 'sd-khartoum', city: 'Khartoum', country: 'Sudan', countryCode: 'SD', latitude: 15.5007, longitude: 32.5599, timezone: 'Africa/Khartoum', method: 'Egyptian' },
  { id: 'mr-nouakchott', city: 'Nouakchott', country: 'Mauritania', countryCode: 'MR', latitude: 18.0735, longitude: -15.9582, timezone: 'Africa/Nouakchott', method: 'MuslimWorldLeague' },

  // Sub-Saharan Africa
  { id: 'ng-lagos', city: 'Lagos', country: 'Nigeria', countryCode: 'NG', latitude: 6.5244, longitude: 3.3792, timezone: 'Africa/Lagos', method: 'Egyptian' },
  { id: 'ng-abuja', city: 'Abuja', country: 'Nigeria', countryCode: 'NG', latitude: 9.0765, longitude: 7.3986, timezone: 'Africa/Lagos', method: 'Egyptian' },
  { id: 'sn-dakar', city: 'Dakar', country: 'Senegal', countryCode: 'SN', latitude: 14.7167, longitude: -17.4677, timezone: 'Africa/Dakar', method: 'MuslimWorldLeague' },
  { id: 'ml-bamako', city: 'Bamako', country: 'Mali', countryCode: 'ML', latitude: 12.6392, longitude: -8.0029, timezone: 'Africa/Bamako', method: 'MuslimWorldLeague' },
  { id: 'gh-accra', city: 'Accra', country: 'Ghana', countryCode: 'GH', latitude: 5.6037, longitude: -0.187, timezone: 'Africa/Accra', method: 'Egyptian' },
  { id: 'ke-nairobi', city: 'Nairobi', country: 'Kenya', countryCode: 'KE', latitude: -1.2921, longitude: 36.8219, timezone: 'Africa/Nairobi', method: 'Egyptian' },
  { id: 'tz-dar', city: 'Dar es Salaam', country: 'Tanzania', countryCode: 'TZ', latitude: -6.7924, longitude: 39.2083, timezone: 'Africa/Dar_es_Salaam', method: 'Egyptian' },
  { id: 'so-mogadishu', city: 'Mogadishu', country: 'Somalia', countryCode: 'SO', latitude: 2.0469, longitude: 45.3182, timezone: 'Africa/Mogadishu', method: 'Egyptian' },
  { id: 'et-addis', city: 'Addis Ababa', country: 'Ethiopia', countryCode: 'ET', latitude: 8.9806, longitude: 38.7578, timezone: 'Africa/Addis_Ababa', method: 'Egyptian' },
  { id: 'za-johannesburg', city: 'Johannesburg', country: 'South Africa', countryCode: 'ZA', latitude: -26.2041, longitude: 28.0473, timezone: 'Africa/Johannesburg', method: 'MuslimWorldLeague' },
  { id: 'za-capetown', city: 'Cape Town', country: 'South Africa', countryCode: 'ZA', latitude: -33.9249, longitude: 18.4241, timezone: 'Africa/Johannesburg', method: 'MuslimWorldLeague' },
  { id: 'dj-city', city: 'Djibouti', country: 'Djibouti', countryCode: 'DJ', latitude: 11.8251, longitude: 42.5903, timezone: 'Africa/Djibouti', method: 'Egyptian' },

  // Europe
  { id: 'gb-london', city: 'London', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5074, longitude: -0.1278, timezone: 'Europe/London', method: 'MuslimWorldLeague' },
  { id: 'gb-birmingham', city: 'Birmingham', country: 'United Kingdom', countryCode: 'GB', latitude: 52.4862, longitude: -1.8904, timezone: 'Europe/London', method: 'MuslimWorldLeague' },
  { id: 'gb-manchester', city: 'Manchester', country: 'United Kingdom', countryCode: 'GB', latitude: 53.4808, longitude: -2.2426, timezone: 'Europe/London', method: 'MuslimWorldLeague' },
  { id: 'fr-paris', city: 'Paris', country: 'France', countryCode: 'FR', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris', method: 'MuslimWorldLeague' },
  { id: 'fr-marseille', city: 'Marseille', country: 'France', countryCode: 'FR', latitude: 43.2965, longitude: 5.3698, timezone: 'Europe/Paris', method: 'MuslimWorldLeague' },
  { id: 'fr-lyon', city: 'Lyon', country: 'France', countryCode: 'FR', latitude: 45.764, longitude: 4.8357, timezone: 'Europe/Paris', method: 'MuslimWorldLeague' },
  { id: 'de-berlin', city: 'Berlin', country: 'Germany', countryCode: 'DE', latitude: 52.52, longitude: 13.405, timezone: 'Europe/Berlin', method: 'MuslimWorldLeague' },
  { id: 'de-frankfurt', city: 'Frankfurt', country: 'Germany', countryCode: 'DE', latitude: 50.1109, longitude: 8.6821, timezone: 'Europe/Berlin', method: 'MuslimWorldLeague' },
  { id: 'de-munich', city: 'Munich', country: 'Germany', countryCode: 'DE', latitude: 48.1351, longitude: 11.582, timezone: 'Europe/Berlin', method: 'MuslimWorldLeague' },
  { id: 'es-madrid', city: 'Madrid', country: 'Spain', countryCode: 'ES', latitude: 40.4168, longitude: -3.7038, timezone: 'Europe/Madrid', method: 'MuslimWorldLeague' },
  { id: 'es-granada', city: 'Granada', country: 'Spain', countryCode: 'ES', latitude: 37.1773, longitude: -3.5986, timezone: 'Europe/Madrid', method: 'MuslimWorldLeague' },
  { id: 'it-rome', city: 'Rome', country: 'Italy', countryCode: 'IT', latitude: 41.9028, longitude: 12.4964, timezone: 'Europe/Rome', method: 'MuslimWorldLeague' },
  { id: 'nl-amsterdam', city: 'Amsterdam', country: 'Netherlands', countryCode: 'NL', latitude: 52.3676, longitude: 4.9041, timezone: 'Europe/Amsterdam', method: 'MuslimWorldLeague' },
  { id: 'be-brussels', city: 'Brussels', country: 'Belgium', countryCode: 'BE', latitude: 50.8503, longitude: 4.3517, timezone: 'Europe/Brussels', method: 'MuslimWorldLeague' },
  { id: 'ch-zurich', city: 'Zurich', country: 'Switzerland', countryCode: 'CH', latitude: 47.3769, longitude: 8.5417, timezone: 'Europe/Zurich', method: 'MuslimWorldLeague' },
  { id: 'at-vienna', city: 'Vienna', country: 'Austria', countryCode: 'AT', latitude: 48.2082, longitude: 16.3738, timezone: 'Europe/Vienna', method: 'MuslimWorldLeague' },
  { id: 'se-stockholm', city: 'Stockholm', country: 'Sweden', countryCode: 'SE', latitude: 59.3293, longitude: 18.0686, timezone: 'Europe/Stockholm', method: 'MuslimWorldLeague' },
  { id: 'no-oslo', city: 'Oslo', country: 'Norway', countryCode: 'NO', latitude: 59.9139, longitude: 10.7522, timezone: 'Europe/Oslo', method: 'MuslimWorldLeague' },
  { id: 'dk-copenhagen', city: 'Copenhagen', country: 'Denmark', countryCode: 'DK', latitude: 55.6761, longitude: 12.5683, timezone: 'Europe/Copenhagen', method: 'MuslimWorldLeague' },
  { id: 'fi-helsinki', city: 'Helsinki', country: 'Finland', countryCode: 'FI', latitude: 60.1699, longitude: 24.9384, timezone: 'Europe/Helsinki', method: 'MuslimWorldLeague' },
  { id: 'pt-lisbon', city: 'Lisbon', country: 'Portugal', countryCode: 'PT', latitude: 38.7223, longitude: -9.1393, timezone: 'Europe/Lisbon', method: 'MuslimWorldLeague' },
  { id: 'ie-dublin', city: 'Dublin', country: 'Ireland', countryCode: 'IE', latitude: 53.3498, longitude: -6.2603, timezone: 'Europe/Dublin', method: 'MuslimWorldLeague' },
  { id: 'ba-sarajevo', city: 'Sarajevo', country: 'Bosnia and Herzegovina', countryCode: 'BA', latitude: 43.8563, longitude: 18.4131, timezone: 'Europe/Sarajevo', method: 'Turkey' },
  { id: 'al-tirana', city: 'Tirana', country: 'Albania', countryCode: 'AL', latitude: 41.3275, longitude: 19.8187, timezone: 'Europe/Tirane', method: 'Turkey' },
  { id: 'gr-athens', city: 'Athens', country: 'Greece', countryCode: 'GR', latitude: 37.9838, longitude: 23.7275, timezone: 'Europe/Athens', method: 'MuslimWorldLeague' },
  { id: 'pl-warsaw', city: 'Warsaw', country: 'Poland', countryCode: 'PL', latitude: 52.2297, longitude: 21.0122, timezone: 'Europe/Warsaw', method: 'MuslimWorldLeague' },
  { id: 'ru-moscow', city: 'Moscow', country: 'Russia', countryCode: 'RU', latitude: 55.7558, longitude: 37.6173, timezone: 'Europe/Moscow', method: 'MuslimWorldLeague' },

  // South & Central Asia
  { id: 'pk-karachi', city: 'Karachi', country: 'Pakistan', countryCode: 'PK', latitude: 24.8607, longitude: 67.0011, timezone: 'Asia/Karachi', method: 'Karachi' },
  { id: 'pk-lahore', city: 'Lahore', country: 'Pakistan', countryCode: 'PK', latitude: 31.5204, longitude: 74.3587, timezone: 'Asia/Karachi', method: 'Karachi' },
  { id: 'pk-islamabad', city: 'Islamabad', country: 'Pakistan', countryCode: 'PK', latitude: 33.6844, longitude: 73.0479, timezone: 'Asia/Karachi', method: 'Karachi' },
  { id: 'in-delhi', city: 'New Delhi', country: 'India', countryCode: 'IN', latitude: 28.6139, longitude: 77.209, timezone: 'Asia/Kolkata', method: 'Karachi' },
  { id: 'in-mumbai', city: 'Mumbai', country: 'India', countryCode: 'IN', latitude: 19.076, longitude: 72.8777, timezone: 'Asia/Kolkata', method: 'Karachi' },
  { id: 'in-hyderabad', city: 'Hyderabad', country: 'India', countryCode: 'IN', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata', method: 'Karachi' },
  { id: 'bd-dhaka', city: 'Dhaka', country: 'Bangladesh', countryCode: 'BD', latitude: 23.8103, longitude: 90.4125, timezone: 'Asia/Dhaka', method: 'Karachi' },
  { id: 'af-kabul', city: 'Kabul', country: 'Afghanistan', countryCode: 'AF', latitude: 34.5553, longitude: 69.2075, timezone: 'Asia/Kabul', method: 'Karachi' },
  { id: 'lk-colombo', city: 'Colombo', country: 'Sri Lanka', countryCode: 'LK', latitude: 6.9271, longitude: 79.8612, timezone: 'Asia/Colombo', method: 'Karachi' },
  { id: 'mv-male', city: 'Malé', country: 'Maldives', countryCode: 'MV', latitude: 4.1755, longitude: 73.5093, timezone: 'Indian/Maldives', method: 'MuslimWorldLeague' },
  { id: 'uz-tashkent', city: 'Tashkent', country: 'Uzbekistan', countryCode: 'UZ', latitude: 41.2995, longitude: 69.2401, timezone: 'Asia/Tashkent', method: 'MuslimWorldLeague' },
  { id: 'kz-almaty', city: 'Almaty', country: 'Kazakhstan', countryCode: 'KZ', latitude: 43.222, longitude: 76.8512, timezone: 'Asia/Almaty', method: 'MuslimWorldLeague' },
  { id: 'az-baku', city: 'Baku', country: 'Azerbaijan', countryCode: 'AZ', latitude: 40.4093, longitude: 49.8671, timezone: 'Asia/Baku', method: 'MuslimWorldLeague' },

  // Southeast & East Asia
  { id: 'id-jakarta', city: 'Jakarta', country: 'Indonesia', countryCode: 'ID', latitude: -6.2088, longitude: 106.8456, timezone: 'Asia/Jakarta', method: 'Singapore' },
  { id: 'id-surabaya', city: 'Surabaya', country: 'Indonesia', countryCode: 'ID', latitude: -7.2575, longitude: 112.7521, timezone: 'Asia/Jakarta', method: 'Singapore' },
  { id: 'my-kl', city: 'Kuala Lumpur', country: 'Malaysia', countryCode: 'MY', latitude: 3.139, longitude: 101.6869, timezone: 'Asia/Kuala_Lumpur', method: 'Singapore' },
  { id: 'sg-city', city: 'Singapore', country: 'Singapore', countryCode: 'SG', latitude: 1.3521, longitude: 103.8198, timezone: 'Asia/Singapore', method: 'Singapore' },
  { id: 'bn-bsb', city: 'Bandar Seri Begawan', country: 'Brunei', countryCode: 'BN', latitude: 4.9031, longitude: 114.9398, timezone: 'Asia/Brunei', method: 'Singapore' },
  { id: 'ph-manila', city: 'Manila', country: 'Philippines', countryCode: 'PH', latitude: 14.5995, longitude: 120.9842, timezone: 'Asia/Manila', method: 'MuslimWorldLeague' },
  { id: 'th-bangkok', city: 'Bangkok', country: 'Thailand', countryCode: 'TH', latitude: 13.7563, longitude: 100.5018, timezone: 'Asia/Bangkok', method: 'Singapore' },
  { id: 'jp-tokyo', city: 'Tokyo', country: 'Japan', countryCode: 'JP', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo', method: 'MuslimWorldLeague' },
  { id: 'kr-seoul', city: 'Seoul', country: 'South Korea', countryCode: 'KR', latitude: 37.5665, longitude: 126.978, timezone: 'Asia/Seoul', method: 'MuslimWorldLeague' },
  { id: 'cn-beijing', city: 'Beijing', country: 'China', countryCode: 'CN', latitude: 39.9042, longitude: 116.4074, timezone: 'Asia/Shanghai', method: 'MuslimWorldLeague' },

  // Americas
  { id: 'us-ny', city: 'New York', country: 'United States', countryCode: 'US', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York', method: 'NorthAmerica' },
  { id: 'us-la', city: 'Los Angeles', country: 'United States', countryCode: 'US', latitude: 34.0522, longitude: -118.2437, timezone: 'America/Los_Angeles', method: 'NorthAmerica' },
  { id: 'us-chicago', city: 'Chicago', country: 'United States', countryCode: 'US', latitude: 41.8781, longitude: -87.6298, timezone: 'America/Chicago', method: 'NorthAmerica' },
  { id: 'us-houston', city: 'Houston', country: 'United States', countryCode: 'US', latitude: 29.7604, longitude: -95.3698, timezone: 'America/Chicago', method: 'NorthAmerica' },
  { id: 'us-dearborn', city: 'Dearborn', country: 'United States', countryCode: 'US', latitude: 42.3223, longitude: -83.1763, timezone: 'America/Detroit', method: 'NorthAmerica' },
  { id: 'us-dc', city: 'Washington, D.C.', country: 'United States', countryCode: 'US', latitude: 38.9072, longitude: -77.0369, timezone: 'America/New_York', method: 'NorthAmerica' },
  { id: 'ca-toronto', city: 'Toronto', country: 'Canada', countryCode: 'CA', latitude: 43.6532, longitude: -79.3832, timezone: 'America/Toronto', method: 'NorthAmerica' },
  { id: 'ca-montreal', city: 'Montreal', country: 'Canada', countryCode: 'CA', latitude: 45.5017, longitude: -73.5673, timezone: 'America/Toronto', method: 'NorthAmerica' },
  { id: 'ca-vancouver', city: 'Vancouver', country: 'Canada', countryCode: 'CA', latitude: 49.2827, longitude: -123.1207, timezone: 'America/Vancouver', method: 'NorthAmerica' },
  { id: 'mx-cdmx', city: 'Mexico City', country: 'Mexico', countryCode: 'MX', latitude: 19.4326, longitude: -99.1332, timezone: 'America/Mexico_City', method: 'NorthAmerica' },
  { id: 'br-sp', city: 'São Paulo', country: 'Brazil', countryCode: 'BR', latitude: -23.5505, longitude: -46.6333, timezone: 'America/Sao_Paulo', method: 'MuslimWorldLeague' },
  { id: 'ar-ba', city: 'Buenos Aires', country: 'Argentina', countryCode: 'AR', latitude: -34.6037, longitude: -58.3816, timezone: 'America/Argentina/Buenos_Aires', method: 'MuslimWorldLeague' },
  { id: 'co-bogota', city: 'Bogotá', country: 'Colombia', countryCode: 'CO', latitude: 4.711, longitude: -74.0721, timezone: 'America/Bogota', method: 'MuslimWorldLeague' },

  // Oceania
  { id: 'au-sydney', city: 'Sydney', country: 'Australia', countryCode: 'AU', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney', method: 'MuslimWorldLeague' },
  { id: 'au-melbourne', city: 'Melbourne', country: 'Australia', countryCode: 'AU', latitude: -37.8136, longitude: 144.9631, timezone: 'Australia/Melbourne', method: 'MuslimWorldLeague' },
  { id: 'nz-auckland', city: 'Auckland', country: 'New Zealand', countryCode: 'NZ', latitude: -36.8485, longitude: 174.7633, timezone: 'Pacific/Auckland', method: 'MuslimWorldLeague' },
];

export const DEFAULT_CITY: CityLocation =
  WORLD_CITIES.find((c) => c.id === 'dz-algiers') || WORLD_CITIES[0]; // Algiers, Algeria

export function inferMethodForCountry(countryCode?: string): CalcMethodKey {
  const code = (countryCode || '').toUpperCase();
  if (['SA', 'BH', 'OM', 'YE', 'IQ'].includes(code)) return 'UmmAlQura';
  if (['AE'].includes(code)) return 'Dubai';
  if (['QA'].includes(code)) return 'Qatar';
  if (['KW'].includes(code)) return 'Kuwait';
  if (['US', 'CA', 'MX'].includes(code)) return 'NorthAmerica';
  if (['PK', 'IN', 'BD', 'AF', 'LK'].includes(code)) return 'Karachi';
  if (['EG', 'SD', 'LY', 'PS', 'LB', 'SY', 'NG', 'KE', 'TZ', 'ET', 'SO', 'GH'].includes(code)) return 'Egyptian';
  if (['TR', 'BA', 'AL', 'XK', 'MK'].includes(code)) return 'Turkey';
  if (['SG', 'MY', 'ID', 'BN', 'TH'].includes(code)) return 'Singapore';
  if (['IR'].includes(code)) return 'Tehran';
  return 'MuslimWorldLeague';
}

interface GeocodingResult {
  id: number;
  name: string;
  country?: string;
  country_code?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

/**
 * Live worldwide geocoding search covering every country, city, and town on Earth.
 * Uses Open-Meteo Geocoding API (free, HTTPS, CORS enabled, no API key required).
 */
export async function searchGlobalCities(query: string): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=12&language=en&format=json`,
      { signal: controller.signal }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: GeocodingResult[] };
    if (!Array.isArray(data.results)) return [];
    return data.results.map((r) => {
      const code = (r.country_code || 'XX').toUpperCase();
      return {
        id: `geo-${r.id}`,
        city: r.admin1 && r.admin1 !== r.name ? `${r.name}, ${r.admin1}` : r.name,
        country: r.country || code,
        countryCode: code,
        latitude: r.latitude,
        longitude: r.longitude,
        timezone: r.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        method: inferMethodForCountry(code),
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}
