/** Country list with dial codes and ISO-2 codes */
export interface Country {
  code: string;   // ISO 3166-1 alpha-2
  name: string;
  dialCode: string;
  flag: string;
}

export const COUNTRIES: Country[] = [
  { code: 'IN', name: 'India',          dialCode: '+91',  flag: '🇮🇳' },
  { code: 'US', name: 'United States',  dialCode: '+1',   flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44',  flag: '🇬🇧' },
  { code: 'CA', name: 'Canada',         dialCode: '+1',   flag: '🇨🇦' },
  { code: 'AU', name: 'Australia',      dialCode: '+61',  flag: '🇦🇺' },
  { code: 'AE', name: 'UAE',            dialCode: '+971', flag: '🇦🇪' },
  { code: 'SG', name: 'Singapore',      dialCode: '+65',  flag: '🇸🇬' },
  { code: 'DE', name: 'Germany',        dialCode: '+49',  flag: '🇩🇪' },
  { code: 'FR', name: 'France',         dialCode: '+33',  flag: '🇫🇷' },
  { code: 'NL', name: 'Netherlands',    dialCode: '+31',  flag: '🇳🇱' },
  { code: 'JP', name: 'Japan',          dialCode: '+81',  flag: '🇯🇵' },
  { code: 'NZ', name: 'New Zealand',    dialCode: '+64',  flag: '🇳🇿' },
  { code: 'ZA', name: 'South Africa',   dialCode: '+27',  flag: '🇿🇦' },
  { code: 'NG', name: 'Nigeria',        dialCode: '+234', flag: '🇳🇬' },
  { code: 'PK', name: 'Pakistan',       dialCode: '+92',  flag: '🇵🇰' },
  { code: 'BD', name: 'Bangladesh',     dialCode: '+880', flag: '🇧🇩' },
  { code: 'LK', name: 'Sri Lanka',      dialCode: '+94',  flag: '🇱🇰' },
  { code: 'PH', name: 'Philippines',    dialCode: '+63',  flag: '🇵🇭' },
  { code: 'MY', name: 'Malaysia',       dialCode: '+60',  flag: '🇲🇾' },
  { code: 'ID', name: 'Indonesia',      dialCode: '+62',  flag: '🇮🇩' },
  { code: 'QA', name: 'Qatar',          dialCode: '+974', flag: '🇶🇦' },
  { code: 'SA', name: 'Saudi Arabia',   dialCode: '+966', flag: '🇸🇦' },
  { code: 'KW', name: 'Kuwait',         dialCode: '+965', flag: '🇰🇼' },
  { code: 'BH', name: 'Bahrain',        dialCode: '+973', flag: '🇧🇭' },
  { code: 'OM', name: 'Oman',           dialCode: '+968', flag: '🇴🇲' },
  { code: 'IE', name: 'Ireland',        dialCode: '+353', flag: '🇮🇪' },
  { code: 'IT', name: 'Italy',          dialCode: '+39',  flag: '🇮🇹' },
  { code: 'ES', name: 'Spain',          dialCode: '+34',  flag: '🇪🇸' },
  { code: 'PT', name: 'Portugal',       dialCode: '+351', flag: '🇵🇹' },
  { code: 'CH', name: 'Switzerland',    dialCode: '+41',  flag: '🇨🇭' },
  { code: 'SE', name: 'Sweden',         dialCode: '+46',  flag: '🇸🇪' },
  { code: 'NO', name: 'Norway',         dialCode: '+47',  flag: '🇳🇴' },
  { code: 'DK', name: 'Denmark',        dialCode: '+45',  flag: '🇩🇰' },
  { code: 'FI', name: 'Finland',        dialCode: '+358', flag: '🇫🇮' },
  { code: 'KE', name: 'Kenya',          dialCode: '+254', flag: '🇰🇪' },
  { code: 'GH', name: 'Ghana',          dialCode: '+233', flag: '🇬🇭' },
  { code: 'EG', name: 'Egypt',          dialCode: '+20',  flag: '🇪🇬' },
  { code: 'BR', name: 'Brazil',         dialCode: '+55',  flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico',         dialCode: '+52',  flag: '🇲🇽' },
  { code: 'AR', name: 'Argentina',      dialCode: '+54',  flag: '🇦🇷' },
];

/** States/provinces keyed by country ISO-2 code */
export const STATES: Record<string, string[]> = {
  IN: [
    'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
    'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
    'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
    'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
    'Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh','Chandigarh',
    'Puducherry',
  ],
  US: [
    'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut',
    'Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa',
    'Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan',
    'Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire',
    'New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio',
    'Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota',
    'Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia',
    'Wisconsin','Wyoming','District of Columbia',
  ],
  GB: ['England','Scotland','Wales','Northern Ireland'],
  CA: [
    'Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador',
    'Northwest Territories','Nova Scotia','Nunavut','Ontario','Prince Edward Island',
    'Quebec','Saskatchewan','Yukon',
  ],
  AU: [
    'Australian Capital Territory','New South Wales','Northern Territory','Queensland',
    'South Australia','Tasmania','Victoria','Western Australia',
  ],
  AE: ['Abu Dhabi','Dubai','Sharjah','Ajman','Umm Al Quwain','Ras Al Khaimah','Fujairah'],
  SG: ['Central Region','East Region','North Region','North-East Region','West Region'],
  DE: [
    'Baden-Württemberg','Bavaria','Berlin','Brandenburg','Bremen','Hamburg','Hesse',
    'Lower Saxony','Mecklenburg-Vorpommern','North Rhine-Westphalia','Rhineland-Palatinate',
    'Saarland','Saxony','Saxony-Anhalt','Schleswig-Holstein','Thuringia',
  ],
  FR: [
    'Auvergne-Rhône-Alpes','Bourgogne-Franche-Comté','Brittany','Centre-Val de Loire',
    'Corsica','Grand Est','Hauts-de-France','Île-de-France','Normandy',
    'Nouvelle-Aquitaine','Occitanie','Pays de la Loire','Provence-Alpes-Côte d\'Azur',
  ],
  PK: [
    'Punjab','Sindh','Khyber Pakhtunkhwa','Balochistan','Gilgit-Baltistan',
    'Azad Kashmir','Islamabad Capital Territory',
  ],
  BD: ['Dhaka','Chittagong','Rajshahi','Khulna','Barishal','Sylhet','Rangpur','Mymensingh'],
  PH: [
    'Metro Manila','Cebu','Davao','Central Luzon','Calabarzon','Ilocos Region',
    'Western Visayas','Eastern Visayas','Northern Mindanao','Zamboanga Peninsula',
  ],
  MY: [
    'Johor','Kedah','Kelantan','Malacca','Negeri Sembilan','Pahang','Penang',
    'Perak','Perlis','Sabah','Sarawak','Selangor','Terengganu','Kuala Lumpur',
    'Labuan','Putrajaya',
  ],
  SA: [
    'Riyadh','Makkah','Madinah','Eastern Province','Qassim','Hail','Tabuk',
    'Northern Borders','Jawf','Jizan','Najran','Aseer','Bahah',
  ],
  ZA: [
    'Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga',
    'Northern Cape','North West','Western Cape',
  ],
};

/** Cities keyed by `countryCode:state` */
export const CITIES: Record<string, string[]> = {
  'IN:Maharashtra':   ['Mumbai','Pune','Nagpur','Thane','Nashik','Aurangabad','Solapur'],
  'IN:Karnataka':     ['Bengaluru','Mysuru','Hubballi','Mangaluru','Belagavi','Kalaburagi'],
  'IN:Tamil Nadu':    ['Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem','Tirunelveli'],
  'IN:Delhi':         ['New Delhi','Dwarka','Rohini','Noida (NCR)','Gurugram (NCR)','Faridabad (NCR)'],
  'IN:Telangana':     ['Hyderabad','Warangal','Nizamabad','Karimnagar','Khammam'],
  'IN:Uttar Pradesh': ['Lucknow','Kanpur','Agra','Varanasi','Meerut','Allahabad','Ghaziabad'],
  'IN:West Bengal':   ['Kolkata','Howrah','Asansol','Siliguri','Durgapur'],
  'IN:Gujarat':       ['Ahmedabad','Surat','Vadodara','Rajkot','Bhavnagar','Jamnagar'],
  'IN:Rajasthan':     ['Jaipur','Jodhpur','Udaipur','Kota','Ajmer','Bikaner'],
  'IN:Haryana':       ['Gurugram','Faridabad','Panipat','Ambala','Hisar','Rohtak'],
  'US:California':    ['Los Angeles','San Francisco','San Diego','San Jose','Sacramento','Fresno'],
  'US:New York':      ['New York City','Buffalo','Rochester','Albany','Syracuse','Yonkers'],
  'US:Texas':         ['Houston','Dallas','Austin','San Antonio','Fort Worth','El Paso'],
  'US:Florida':       ['Miami','Orlando','Tampa','Jacksonville','St. Petersburg','Fort Lauderdale'],
  'US:Illinois':      ['Chicago','Aurora','Naperville','Rockford','Joliet','Springfield'],
  'GB:England':       ['London','Manchester','Birmingham','Leeds','Sheffield','Liverpool','Bristol'],
  'GB:Scotland':      ['Edinburgh','Glasgow','Aberdeen','Dundee','Inverness'],
  'GB:Wales':         ['Cardiff','Swansea','Newport','Wrexham'],
  'CA:Ontario':       ['Toronto','Ottawa','Mississauga','Brampton','Hamilton','London'],
  'CA:British Columbia': ['Vancouver','Surrey','Burnaby','Richmond','Kelowna','Abbotsford'],
  'AU:New South Wales': ['Sydney','Newcastle','Wollongong','Maitland','Coffs Harbour'],
  'AU:Victoria':      ['Melbourne','Geelong','Ballarat','Bendigo','Shepparton'],
  'AU:Queensland':    ['Brisbane','Gold Coast','Townsville','Cairns','Sunshine Coast'],
  'AE:Dubai':         ['Dubai City','Deira','Bur Dubai','Jumeirah','Al Barsha','Downtown Dubai'],
  'AE:Abu Dhabi':     ['Abu Dhabi City','Al Ain','Al Ruwais'],
  'SG:Central Region':['Singapore (Central)'],
  'SG:East Region':   ['Singapore (East)'],
  'SG:West Region':   ['Singapore (West)'],
  'DE:Bavaria':       ['Munich','Nuremberg','Augsburg','Regensburg','Würzburg'],
  'DE:Berlin':        ['Berlin'],
  'DE:North Rhine-Westphalia': ['Cologne','Düsseldorf','Dortmund','Essen','Duisburg','Bochum'],
  'FR:Île-de-France': ['Paris','Boulogne-Billancourt','Saint-Denis','Versailles'],
  'PK:Punjab':        ['Lahore','Faisalabad','Rawalpindi','Gujranwala','Sialkot','Multan'],
  'PK:Sindh':         ['Karachi','Hyderabad','Sukkur','Larkana'],
  'BD:Dhaka':         ['Dhaka','Narayanganj','Gazipur','Manikganj'],
  'BD:Chittagong':    ['Chittagong','Cox\'s Bazar','Comilla','Feni'],
  'PH:Metro Manila':  ['Manila','Quezon City','Makati','Pasig','Taguig','Caloocan','Mandaluyong'],
  'MY:Selangor':      ['Shah Alam','Petaling Jaya','Klang','Subang Jaya','Ampang Jaya'],
  'MY:Kuala Lumpur':  ['Kuala Lumpur'],
  'SA:Riyadh':        ['Riyadh','Al Kharj','Diriyah'],
  'SA:Makkah':        ['Mecca','Jeddah','Taif'],
  'SA:Eastern Province': ['Dammam','Al Khobar','Dhahran','Al Ahsa'],
  'ZA:Gauteng':       ['Johannesburg','Pretoria','Soweto','Ekurhuleni','Tshwane'],
  'ZA:Western Cape':  ['Cape Town','Stellenbosch','George','Paarl'],
};

/** Return states for a country, or empty array */
export function getStates(countryCode: string): string[] {
  return STATES[countryCode] ?? [];
}

/** Return cities for country+state, or empty array */
export function getCities(countryCode: string, state: string): string[] {
  return CITIES[`${countryCode}:${state}`] ?? [];
}
