require('dotenv').config()
const mongoose = require('mongoose')
const User = require('../models/User')
const Incident = require('../models/Incident')
const News = require('../models/News')

async function seed() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/iris_dms'
    await mongoose.connect(uri)
    console.log('✅ Connected to MongoDB')

    await Promise.all([User.deleteMany({}), Incident.deleteMany({}), News.deleteMany({})])
    console.log('🗑️  Cleared existing data')

    const users = await User.create([
      { fullName:'Arjun Sharma', email:'arjun@gmail.com', password:'password123', mobile:'9876543210', role:'citizen', city:'Mumbai', district:'Mumbai Suburban', state:'Maharashtra', pincode:'400001', nic:'ABCDE1234F' },
      { fullName:'Priya Menon', email:'priya.ias@gov.in', password:'password123', mobile:'9988776655', role:'authority', city:'Chennai', district:'Chennai', state:'Tamil Nadu', pincode:'600001', nic:'FGHIJ5678K', designation:'District Collector', jurisdiction:'Chennai District' },
      { fullName:'Ravi Kumar', email:'ravi.ndrf@gov.in', password:'password123', mobile:'9123456780', role:'responder', city:'Delhi', district:'Central Delhi', state:'Delhi', pincode:'110001', nic:'LMNOP9012Q', department:'NDRF 4th Battalion', badgeNumber:'NDRF-4-0234' },
      { fullName:'Sneha Iyer', email:'admin@iris.gov.in', password:'admin1234', mobile:'9000000001', role:'admin', city:'New Delhi', district:'New Delhi', state:'Delhi', pincode:'110002', nic:'ADMIN00001' },
      { fullName:'Kavitha Nair', email:'kavitha@gmail.com', password:'password123', mobile:'9445566778', role:'citizen', city:'Wayanad', district:'Wayanad', state:'Kerala', pincode:'673121', nic:'KERALA1234' },
    ])
    console.log(`✅ Created ${users.length} users`)

    const [citizen, authority, responder] = [users[0], users[1], users[2]]

    const incidents = await Incident.create([
      { title:'Severe Flooding — Mumbai Suburban District', type:'Flood', severity:'critical', status:'responding', description:'Unprecedented monsoon rainfall has caused catastrophic flooding across Kurla, Sion, and Dharavi areas. Over 4,000 residents displaced. Local trains suspended. NDRF teams deployed with boats.', location:'Kurla, Mumbai', district:'Mumbai Suburban', state:'Maharashtra', lat:19.0760, lng:72.8777, affectedCount:4200, casualties:2, injured:15, reportedBy:citizen._id, verifiedBy:authority._id, assignedTo:[responder._id], needsVolunteers:true, needsSupplies:true, needsDonation:true, needsBlood:false, donationTarget:500000, donationRaised:187000, imageUrl:'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=600&q=80' },
      { title:'Cyclone Biparjoy — Coastal Gujarat', type:'Cyclone', severity:'high', status:'verified', description:'A severe cyclonic storm is approaching the Kutch and Saurashtra coasts. Evacuation of 1.5 lakh coastal residents underway. Ports closed. NDRF teams pre-positioned at strategic locations.', location:'Kutch, Gujarat', district:'Kutch', state:'Gujarat', lat:23.7337, lng:69.8597, affectedCount:150000, reportedBy:authority._id, verifiedBy:authority._id, needsVolunteers:true, needsSupplies:true, needsDonation:true, donationTarget:1000000, donationRaised:320000, imageUrl:'https://images.unsplash.com/photo-1527482937786-6608f6e14c15?w=600&q=80' },
      { title:'Flash Floods & Landslide — Wayanad, Kerala', type:'Flood', severity:'critical', status:'responding', description:'Catastrophic flash floods and landslides in Wayanad have devastated Mundakkai and Chooralmala villages. Hundreds feared dead. Army helicopters conducting rescue. National calamity declared by state government.', location:'Mundakkai, Wayanad', district:'Wayanad', state:'Kerala', lat:11.6854, lng:76.1320, affectedCount:8000, casualties:45, injured:120, displacedCount:3000, reportedBy:users[4]._id, verifiedBy:authority._id, assignedTo:[responder._id], needsVolunteers:true, needsSupplies:true, needsDonation:true, needsBlood:true, donationTarget:2000000, donationRaised:890000, imageUrl:'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=600&q=80' },
      { title:'Landslide — Chamoli District, Uttarakhand', type:'Landslide', severity:'high', status:'responding', description:'A major landslide near Joshimath has blocked NH-7 and damaged several structures. 12 persons reported missing. Army and SDRF teams conducting search and rescue operations.', location:'Joshimath, Uttarakhand', district:'Chamoli', state:'Uttarakhand', lat:30.5528, lng:79.5643, affectedCount:320, casualties:3, reportedBy:citizen._id, needsVolunteers:true, needsDonation:true, needsBlood:true, donationTarget:200000, donationRaised:45000, imageUrl:'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80' },
      { title:'Drought Alert — Bundelkhand Region', type:'Drought', severity:'medium', status:'verified', description:'Severely deficient rainfall has triggered drought conditions across 14 districts of Bundelkhand. Drinking water scarcity acute. Crop failures affecting 2 lakh farmers.', location:'Jhansi, Uttar Pradesh', district:'Jhansi', state:'Uttar Pradesh', lat:25.4484, lng:78.5685, affectedCount:200000, reportedBy:authority._id, verifiedBy:authority._id, needsSupplies:true, needsDonation:true, donationTarget:300000, donationRaised:67000, imageUrl:'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&q=80' },
      { title:'Forest Fire — Simlipal Tiger Reserve, Odisha', type:'Fire', severity:'medium', status:'reported', description:'A wildfire has broken out in the eastern section of Simlipal Tiger Reserve. Forest department and firefighters working to contain the blaze. Wildlife evacuation underway.', location:'Simlipal, Baripada', district:'Mayurbhanj', state:'Odisha', lat:21.6472, lng:86.3616, affectedCount:0, reportedBy:citizen._id, needsDonation:true, donationTarget:100000, donationRaised:0, imageUrl:'https://images.unsplash.com/photo-1518791841217-8f162f1912da?w=600&q=80' },
    ])
    console.log(`✅ Created ${incidents.length} incidents`)

    await News.create([
      { title:'NDRF Deploys 30 Teams Across Flood-Hit Maharashtra', summary:'The National Disaster Response Force has deployed 30 teams with 1,200 personnel and 50 rescue boats to assist flood victims across Mumbai, Pune, and Kolhapur districts.', location:'Mumbai', state:'Maharashtra', type:'Flood', severity:'critical', source:'NDRF Press Release', publishedBy:authority._id, imageUrl:'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=600&q=80', incident:incidents[0]._id },
      { title:'Wayanad Tragedy: Army Helicopters Rescue Stranded Villagers', summary:'Army and Air Force helicopters have airlifted over 400 survivors from flood and landslide-hit Mundakkai village. PM announces Rs 2 crore ex-gratia for each victim family.', location:'Wayanad', state:'Kerala', type:'Landslide', severity:'critical', source:'IRIS Alert System', publishedBy:authority._id, imageUrl:'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80', incident:incidents[2]._id },
      { title:'Cyclone Alert: 1.5 Lakh Evacuated from Gujarat Coasts', summary:'The IMD has issued red alert for Kutch and Saurashtra. Gujarat government completed pre-emptive evacuation of 1.5 lakh coastal residents.', location:'Kutch', state:'Gujarat', type:'Cyclone', severity:'high', source:'IMD', publishedBy:authority._id, imageUrl:'https://images.unsplash.com/photo-1527482937786-6608f6e14c15?w=600&q=80', incident:incidents[1]._id },
      { title:'PM Relief Fund: ₹50 Crore Released for Flood-Affected States', summary:'The Prime Minister National Relief Fund has released emergency funds to Maharashtra, Kerala, Gujarat, and Uttarakhand for ongoing disaster relief operations.', location:'New Delhi', state:'Delhi', type:'Flood', severity:'high', source:'PMO India', publishedBy:authority._id, imageUrl:'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=600&q=80' },
      { title:'IMD Issues Heavy Rain Warning for 12 States This Week', summary:'The India Meteorological Department has issued orange and red warnings for 12 states citing active monsoon trough. Citizens advised to stay alert.', location:'National', state:'Delhi', type:'Flood', severity:'medium', source:'IMD', publishedBy:authority._id, imageUrl:'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&q=80' },
    ])
    console.log('✅ Created news items')

    console.log('\n🎉 Database seeded successfully!\n')
    console.log('Demo credentials:')
    console.log('  Citizen:   arjun@gmail.com    / password123')
    console.log('  Authority: priya.ias@gov.in   / password123')
    console.log('  Responder: ravi.ndrf@gov.in   / password123')
    console.log('  Admin:     admin@iris.gov.in  / admin1234\n')
    process.exit(0)
  } catch(err) {
    console.error('❌ Seed failed:', err.message)
    process.exit(1)
  }
}

seed()
