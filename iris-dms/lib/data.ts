// Types
export type DisasterSeverity = 'critical' | 'high' | 'medium' | 'low'
export type DisasterType = 'Flood' | 'Cyclone' | 'Earthquake' | 'Landslide' | 'Fire' | 'Drought' | 'Tsunami'
export type IncidentStatus = 'reported' | 'verified' | 'responding' | 'resolved'
export type ContributionType = 'donation' | 'volunteer' | 'supplies' | 'shelter' | 'blood'

export interface Incident {
  id: string
  title: string
  type: DisasterType
  location: string
  district: string
  state: string
  severity: DisasterSeverity
  status: IncidentStatus
  description: string
  reportedBy: string
  reportedAt: string
  daysAgo: string
  lat: number
  lng: number
  affectedCount: number
  imageUrl: string
  needsVolunteers: boolean
  needsSupplies: boolean
  needsDonation: boolean
  needsBlood: boolean
  donationTarget: number
  donationRaised: number
}

export interface NewsItem {
  id: string
  title: string
  summary: string
  content: string
  location: string
  state: string
  type: DisasterType
  severity: DisasterSeverity
  publishedAt: string
  daysAgo: string
  imageUrl: string
  source: string
}

export interface ContributionOption {
  type: ContributionType
  label: string
  icon: string
  description: string
}

export const contributionOptions: ContributionOption[] = [
  { type: 'donation', label: 'Donate Funds', icon: '💰', description: 'Contribute money directly to relief operations' },
  { type: 'volunteer', label: 'Volunteer', icon: '🙋', description: 'Register as an on-ground volunteer for rescue & relief' },
  { type: 'supplies', label: 'Donate Supplies', icon: '📦', description: 'Send food, clothing, medicines, or other essentials' },
  { type: 'shelter', label: 'Offer Shelter', icon: '🏠', description: 'Open your home or facility to displaced families' },
  { type: 'blood', label: 'Donate Blood', icon: '🩸', description: 'Register at a nearby blood bank or camp' },
]

export const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh',
]

export const districtsByState: Record<string, string[]> = {
  'Maharashtra': ['Mumbai City', 'Mumbai Suburban', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli', 'Tirunelveli'],
  'Delhi': ['Central Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi', 'New Delhi'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Malappuram', 'Wayanad'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Kutch', 'Gandhinagar'],
  'West Bengal': ['Kolkata', 'Howrah', 'Darjeeling', 'Jalpaiguri', 'North 24 Parganas'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Puri', 'Balasore', 'Ganjam', 'Kendrapara'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Chamoli', 'Pithoragarh', 'Tehri Garhwal'],
  'Assam': ['Guwahati', 'Dibrugarh', 'Jorhat', 'Silchar', 'Nagaon'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Bikaner', 'Kota', 'Ajmer'],
}

// India-based incidents
export const incidents: Incident[] = [
  {
    id: 'INC-001',
    title: 'Severe Flooding — Mumbai Suburban District',
    type: 'Flood',
    location: 'Kurla, Mumbai',
    district: 'Mumbai Suburban',
    state: 'Maharashtra',
    severity: 'critical',
    status: 'responding',
    description: 'Unprecedented monsoon rainfall has caused catastrophic flooding across Kurla, Sion, and Dharavi areas. Over 4,000 residents displaced. Local trains suspended. NDRF teams deployed.',
    reportedBy: 'Arjun Sharma',
    reportedAt: '2024-07-28T08:30:00Z',
    daysAgo: '2 days ago',
    lat: 19.0760,
    lng: 72.8777,
    affectedCount: 4200,
    imageUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=600&q=80',
    needsVolunteers: true, needsSupplies: true, needsDonation: true, needsBlood: false,
    donationTarget: 500000, donationRaised: 187000,
  },
  {
    id: 'INC-002',
    title: 'Cyclone Biparjoy — Coastal Gujarat',
    type: 'Cyclone',
    location: 'Kutch, Gujarat',
    district: 'Kutch',
    state: 'Gujarat',
    severity: 'high',
    status: 'verified',
    description: 'A severe cyclonic storm is approaching the Kutch and Saurashtra coasts. Evacuation of 1.5 lakh coastal residents underway. Ports closed. NDRF teams pre-positioned.',
    reportedBy: 'Gujarat SDMA',
    reportedAt: '2024-07-27T14:00:00Z',
    daysAgo: '3 days ago',
    lat: 23.7337,
    lng: 69.8597,
    affectedCount: 150000,
    imageUrl: 'https://images.unsplash.com/photo-1527482937786-6608f6e14c15?w=600&q=80',
    needsVolunteers: true, needsSupplies: true, needsDonation: true, needsBlood: false,
    donationTarget: 1000000, donationRaised: 320000,
  },
  {
    id: 'INC-003',
    title: 'Landslide — Chamoli District, Uttarakhand',
    type: 'Landslide',
    location: 'Joshimath, Uttarakhand',
    district: 'Chamoli',
    state: 'Uttarakhand',
    severity: 'high',
    status: 'responding',
    description: 'A major landslide near Joshimath has blocked NH-7 and damaged several structures. 12 persons reported missing. Army and SDRF teams conducting search and rescue.',
    reportedBy: 'Uttarakhand SDMA',
    reportedAt: '2024-07-26T06:15:00Z',
    daysAgo: '4 days ago',
    lat: 30.5528,
    lng: 79.5643,
    affectedCount: 320,
    imageUrl: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80',
    needsVolunteers: true, needsSupplies: false, needsDonation: true, needsBlood: true,
    donationTarget: 200000, donationRaised: 45000,
  },
  {
    id: 'INC-004',
    title: 'Forest Fire — Simlipal, Odisha',
    type: 'Fire',
    location: 'Simlipal, Baripada',
    district: 'Mayurbhanj',
    state: 'Odisha',
    severity: 'medium',
    status: 'responding',
    description: 'A wildfire has broken out in the Simlipal Tiger Reserve. Forest department and firefighters working to contain the blaze. Wildlife evacuation underway.',
    reportedBy: 'Odisha Forest Dept.',
    reportedAt: '2024-07-25T11:00:00Z',
    daysAgo: '5 days ago',
    lat: 21.6472,
    lng: 86.3616,
    affectedCount: 0,
    imageUrl: 'https://images.unsplash.com/photo-1518791841217-8f162f1912da?w=600&q=80',
    needsVolunteers: false, needsSupplies: false, needsDonation: true, needsBlood: false,
    donationTarget: 100000, donationRaised: 28000,
  },
  {
    id: 'INC-005',
    title: 'Earthquake — Manipur',
    type: 'Earthquake',
    location: 'Imphal, Manipur',
    district: 'Imphal West',
    state: 'Manipur',
    severity: 'low',
    status: 'resolved',
    description: 'A magnitude 4.1 earthquake was recorded near Imphal. Minor structural cracks reported in older buildings. No casualties confirmed. IMD monitoring aftershocks.',
    reportedBy: 'IMD Seismology',
    reportedAt: '2024-07-24T03:22:00Z',
    daysAgo: '6 days ago',
    lat: 24.8170,
    lng: 93.9368,
    affectedCount: 40,
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
    needsVolunteers: false, needsSupplies: false, needsDonation: false, needsBlood: false,
    donationTarget: 0, donationRaised: 0,
  },
  {
    id: 'INC-006',
    title: 'Flash Floods — Wayanad, Kerala',
    type: 'Flood',
    location: 'Mundakkai, Wayanad',
    district: 'Wayanad',
    state: 'Kerala',
    severity: 'critical',
    status: 'responding',
    description: 'Catastrophic flash floods and landslides in Wayanad have devastated Mundakkai and Chooralmala villages. Hundreds feared dead. Army helicopters conducting rescue. National calamity declared.',
    reportedBy: 'Kerala SDMA',
    reportedAt: '2024-07-30T05:00:00Z',
    daysAgo: '1 day ago',
    lat: 11.6854,
    lng: 76.1320,
    affectedCount: 8000,
    imageUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=600&q=80',
    needsVolunteers: true, needsSupplies: true, needsDonation: true, needsBlood: true,
    donationTarget: 2000000, donationRaised: 890000,
  },
  {
    id: 'INC-007',
    title: 'Drought Alert — Bundelkhand Region',
    type: 'Drought',
    location: 'Jhansi, Uttar Pradesh',
    district: 'Jhansi',
    state: 'Uttar Pradesh',
    severity: 'medium',
    status: 'verified',
    description: 'Severely deficient rainfall has triggered drought conditions across 14 districts of Bundelkhand. Drinking water scarcity acute. Crop failures affecting 2 lakh farmers.',
    reportedBy: 'UP Agriculture Dept.',
    reportedAt: '2024-07-20T10:00:00Z',
    daysAgo: '10 days ago',
    lat: 25.4484,
    lng: 78.5685,
    affectedCount: 200000,
    imageUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&q=80',
    needsVolunteers: false, needsSupplies: true, needsDonation: true, needsBlood: false,
    donationTarget: 300000, donationRaised: 67000,
  },
]

export const newsItems: NewsItem[] = [
  {
    id: 'NEWS-001',
    title: 'NDRF Deploys 30 Teams Across Flood-Hit Maharashtra',
    summary: 'The National Disaster Response Force has deployed 30 teams with 1,200 personnel and 50 rescue boats to assist flood victims across Mumbai, Pune, and Kolhapur districts.',
    content: '',
    location: 'Mumbai',
    state: 'Maharashtra',
    type: 'Flood',
    severity: 'critical',
    publishedAt: '2024-07-28',
    daysAgo: '2 days ago',
    imageUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=600&q=80',
    source: 'IRIS Alert System',
  },
  {
    id: 'NEWS-002',
    title: 'Cyclone Alert: 1.5 Lakh Evacuated from Gujarat Coasts',
    summary: 'The IMD has issued a red alert for Kutch and Saurashtra. The Gujarat government has completed pre-emptive evacuation of 1.5 lakh coastal residents.',
    content: '',
    location: 'Kutch',
    state: 'Gujarat',
    type: 'Cyclone',
    severity: 'high',
    publishedAt: '2024-07-27',
    daysAgo: '3 days ago',
    imageUrl: 'https://images.unsplash.com/photo-1527482937786-6608f6e14c15?w=600&q=80',
    source: 'IMD',
  },
  {
    id: 'NEWS-003',
    title: 'Wayanad Tragedy: Army Helicopters Rescue Stranded Villagers',
    summary: 'Army and Air Force helicopters have airlifted over 400 survivors from flood and landslide-hit Mundakkai village. PM announces Rs 2 crore ex-gratia.',
    content: '',
    location: 'Wayanad',
    state: 'Kerala',
    type: 'Landslide',
    severity: 'critical',
    publishedAt: '2024-07-30',
    daysAgo: '1 day ago',
    imageUrl: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80',
    source: 'IRIS Alert System',
  },
  {
    id: 'NEWS-004',
    title: 'PM Relief Fund: ₹50 Crore Released for Flood-Affected States',
    summary: 'The Prime Minister National Relief Fund has released emergency funds to Maharashtra, Kerala, Gujarat, and Uttarakhand to support ongoing disaster relief operations.',
    content: '',
    location: 'New Delhi',
    state: 'Delhi',
    type: 'Flood',
    severity: 'high',
    publishedAt: '2024-07-26',
    daysAgo: '4 days ago',
    imageUrl: 'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=600&q=80',
    source: 'PMO India',
  },
  {
    id: 'NEWS-005',
    title: 'IMD Issues Heavy Rain Warning for 12 States This Week',
    summary: 'The India Meteorological Department has issued orange and red warnings for 12 states citing active monsoon trough. Citizens advised to stay indoors.',
    content: '',
    location: 'National',
    state: 'Delhi',
    type: 'Flood',
    severity: 'medium',
    publishedAt: '2024-07-25',
    daysAgo: '5 days ago',
    imageUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&q=80',
    source: 'IMD',
  },
  {
    id: 'NEWS-006',
    title: 'IRIS Platform Processes 1,200+ Citizen Reports This Month',
    summary: 'The IRIS disaster management platform has processed over 1,200 verified citizen reports this monsoon season, enabling faster NDRF deployment.',
    content: '',
    location: 'National',
    state: 'Delhi',
    type: 'Flood',
    severity: 'low',
    publishedAt: '2024-07-24',
    daysAgo: '6 days ago',
    imageUrl: 'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=600&q=80',
    source: 'IRIS Team',
  },
]

export const emergencyContacts = [
  { name: 'National Emergency Number', number: '112', icon: '🚨' },
  { name: 'NDRF Control Room', number: '011-24363260', icon: '⛑️' },
  { name: 'Police', number: '100', icon: '🚔' },
  { name: 'Ambulance', number: '108', icon: '🚑' },
  { name: 'Fire Brigade', number: '101', icon: '🔥' },
  { name: 'Disaster Management Helpline', number: '1078', icon: '📞' },
  { name: 'Coast Guard', number: '1554', icon: '⛵' },
  { name: 'Child Helpline', number: '1098', icon: '👶' },
]
