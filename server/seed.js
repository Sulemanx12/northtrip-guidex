const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Place = require('./models/Place');
const PriceReport = require('./models/PriceReport');
const { calculateMedian } = require('./utils/median');

dotenv.config();

// Realistic Pakistani budget stay & food image sets
const STAY_IMAGES = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=900&q=80',
];

const FOOD_IMAGES = [
  'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80',
];

const SAMPLE_PLACES = [
  // --- MURREE (Stay & Food across all 3 seasons) ---
  { name: 'Pine View Guest House', destination: 'Murree', type: 'stay', season: 'Winter Snow', description: 'Simple heated rooms near Kashmir Point with parking and hot water.', reports: [3200, 3500, 3600, 3800, 15000] },
  { name: 'Misty Pines Budget Rooms', destination: 'Murree', type: 'stay', season: 'Summer Peak', description: 'Clean family guest house near Ayubia chairlift away from Mall Road traffic.', reports: [4000, 4200, 4500, 18000] },
  { name: 'Lower Mall Economy Inn', destination: 'Murree', type: 'stay', season: 'Off-Season', description: 'Quiet off-season rooms for students and small groups at flat weekday rates.', reports: [2200, 2500, 2700] },
  { name: 'Mall Road Chai & Paratha', destination: 'Murree', type: 'food', season: 'Winter Snow', description: 'Hot aloo paratha, omelette, and doodh patti in the cold fog.', reports: [400, 500, 550] },
  { name: 'Pindi Point Karahi Dhaba', destination: 'Murree', type: 'food', season: 'Summer Peak', description: 'Fresh chicken karahi, tandoori roti, and mint raita for groups.', reports: [650, 750, 800] },
  { name: 'Kashmir Point Tea Stall', destination: 'Murree', type: 'food', season: 'Off-Season', description: 'Budget roadside breakfast and evening pakoras with valley seating.', reports: [350, 420, 480] },

  // --- NATHIA GALI (Stay & Food across all 3 seasons) ---
  { name: 'Cedar Ridge Budget Lodge', destination: 'Nathia Gali', type: 'stay', season: 'Winter Snow', description: 'Warm timber rooms overlooking snow-covered pines with heater backup.', reports: [3400, 3600, 3800, 4000, 22000] },
  { name: 'Ayubia Trackside Rest House', destination: 'Nathia Gali', type: 'stay', season: 'Summer Peak', description: 'Simple hillside rooms close to Pipeline Track with morning tea.', reports: [4500, 4800, 5200, 19000] },
  { name: 'Green Meadows Guest Rooms', destination: 'Nathia Gali', type: 'stay', season: 'Off-Season', description: 'Peaceful budget rooms ideal for quiet autumn study or weekend trips.', reports: [2400, 2600, 2900] },
  { name: 'Patli Gali Shinwari', destination: 'Nathia Gali', type: 'food', season: 'Winter Snow', description: 'Hot mutton karahi, fresh naan, and Kashmiri chai right off the main road.', reports: [700, 850, 900] },
  { name: 'Dunga Gali BBQ Corner', destination: 'Nathia Gali', type: 'food', season: 'Summer Peak', description: 'Charcoal seekh kebabs, tikka, and fresh salad near the main stop.', reports: [600, 700, 750] },
  { name: 'Galyat Local Dhaba', destination: 'Nathia Gali', type: 'food', season: 'Off-Season', description: 'Daal mash, chicken handi, and steaming chai at local traveler rates.', reports: [450, 520, 600] },

  // --- NARAN (Stay & Food across all 3 seasons) ---
  { name: 'Saif-ul-Malook Base Inn', destination: 'Naran', type: 'stay', season: 'Winter Snow', description: 'Heated stone rooms for early-season snow trips with generator backup.', reports: [3500, 3900, 4100] },
  { name: 'Kunhar River Retreat', destination: 'Naran', type: 'stay', season: 'Summer Peak', description: 'Riverside cabins steps away from the glacial stream in Naran Bazaar.', reports: [4500, 5000, 5200, 18000] },
  { name: 'Bazaar View Guest House', destination: 'Naran', type: 'stay', season: 'Off-Season', description: 'Clean double beds with hot water and parking at low shoulder-season rates.', reports: [2500, 2800, 3000] },
  { name: 'Naran Bazar Soup & Chai', destination: 'Naran', type: 'food', season: 'Winter Snow', description: 'Hot chicken corn soup, paratha rolls, and Kashmiri chai.', reports: [400, 480, 550] },
  { name: 'Kunhar Trout House', destination: 'Naran', type: 'food', season: 'Summer Peak', description: 'Fresh grilled Kunhar rainbow trout served with chutney and crisp fries.', reports: [900, 1100, 1200] },
  { name: 'Valley Desi Karahi Stop', destination: 'Naran', type: 'food', season: 'Off-Season', description: 'Desi ghee karahi, tandoori roti, and qehwa along the river road.', reports: [600, 700, 750] },

  // --- KAGHAN (Stay & Food across all 3 seasons) ---
  { name: 'Kaghan Ridge Guest Rooms', destination: 'Kaghan', type: 'stay', season: 'Winter Snow', description: 'Simple heated rooms on the main highway with mountain valley views.', reports: [2900, 3200, 3500] },
  { name: 'Shogran Road Cabins', destination: 'Kaghan', type: 'stay', season: 'Summer Peak', description: 'Family-friendly wooden cabins near the jeep track turn-off.', reports: [4200, 4600, 5000, 16500] },
  { name: 'Cloudcrest Economy Cottages', destination: 'Kaghan', type: 'stay', season: 'Off-Season', description: 'Quiet wooden cottages nestled above the cloud line with basic breakfast.', reports: [2400, 2800, 3200] },
  { name: 'Kaghan Highway Chai Dhaba', destination: 'Kaghan', type: 'food', season: 'Winter Snow', description: 'Steaming doodh patti, daal fry, and fresh chapati for road travelers.', reports: [380, 450, 520] },
  { name: 'Kaghan River Trout Grill', destination: 'Kaghan', type: 'food', season: 'Summer Peak', description: 'Fresh river trout and fries served outdoors by the valley stream.', reports: [850, 950, 1100] },
  { name: 'Kaghan Valley Trout & Karahi', destination: 'Kaghan', type: 'food', season: 'Off-Season', description: 'Fresh karahi, desi roti, and evening qehwa along the main bazaar.', reports: [650, 750, 800] },
];

const runSeed = async () => {
  await connectDB();

  let demoUser = await User.findOne({ email: 'demo@northtrip.pk' });
  if (!demoUser) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('demo1234', salt);
    demoUser = await User.create({
      name: 'Demo Traveler',
      email: 'demo@northtrip.pk',
      password: hashedPassword,
    });
  }

  await PriceReport.deleteMany({});
  await Place.deleteMany({});

  let stayIdx = 0;
  let foodIdx = 0;

  for (const item of SAMPLE_PLACES) {
    const isStay = item.type === 'stay';
    const imageUrl = isStay
      ? STAY_IMAGES[stayIdx++ % STAY_IMAGES.length]
      : FOOD_IMAGES[foodIdx++ % FOOD_IMAGES.length];

    const place = await Place.create({
      name: item.name,
      destination: item.destination,
      type: item.type,
      season: item.season,
      description: item.description,
      imageUrl,
      mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(item.destination + ' Pakistan')}`,
      medianPricePkr: calculateMedian(item.reports),
      reportCount: item.reports.length,
      createdBy: demoUser._id,
    });

    await PriceReport.insertMany(
      item.reports.map((pricePkr, i) => ({
        place: place._id,
        user: demoUser._id,
        pricePkr,
        season: item.season,
        note: pricePkr >= 12000 ? 'Outlier spike / agent overcharge' : `Verified traveler report #${i + 1}`,
      }))
    );
  }

  console.log(`Seed complete! Added ${SAMPLE_PLACES.length} places (all 24 filter combos covered).`);
  await mongoose.disconnect();
  process.exit(0);
};

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});