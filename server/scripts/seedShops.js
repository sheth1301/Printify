const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Shop = require('../models/Shop');
const { db } = require('../config/firebase');

const DEMO_OWNER = {
  name: 'Demo Shop Owner',
  email: 'demo-owner@printtech.local',
  password: 'demo1234',
  phone: '9999999999',
  role: 'shopOwner',
};

const DEMO_SHOPS = [
  {
    name: 'PrintMaster Hub',
    address: 'Shop 4, MG Road, Near Bus Stand',
    phone: '9876500001',
    hours: '8:00 AM - 9:00 PM',
    status: 'open',
    queueTime: 5,
    distance: 0.3,
    rating: 4.8,
    reviews: 124,
    services: ['B&W Print', 'Color Print', 'Xerox', 'Binding', 'Lamination'],
    location: { type: 'Point', coordinates: [72.8777, 19.076] },
  },
  {
    name: 'QuickPrint Express',
    address: '12, Station Road, Opp. Park',
    phone: '9876500002',
    hours: '9:00 AM - 8:00 PM',
    status: 'busy',
    queueTime: 18,
    distance: 0.7,
    rating: 4.5,
    reviews: 89,
    services: ['B&W Print', 'Color Print', 'Spiral Binding'],
    location: { type: 'Point', coordinates: [72.8789, 19.0781] },
  },
  {
    name: 'The Copy Center',
    address: 'Basement, City Mall, Ring Road',
    phone: '9876500003',
    hours: '10:00 AM - 10:00 PM',
    status: 'open',
    queueTime: 10,
    distance: 1.2,
    rating: 4.7,
    reviews: 201,
    services: ['B&W Print', 'Color Print', 'Xerox', 'ID Card Print'],
    location: { type: 'Point', coordinates: [72.8795, 19.0792] },
  },
  {
    name: 'InkZone Print Shop',
    address: 'Plot 9B, Industrial Area',
    phone: '9876500004',
    hours: '9:00 AM - 6:00 PM',
    status: 'closed',
    queueTime: 0,
    distance: 1.8,
    rating: 4.2,
    reviews: 55,
    services: ['B&W Print', 'Xerox'],
    location: { type: 'Point', coordinates: [72.8804, 19.0804] },
  },
  {
    name: 'DigitalPrint Pro',
    address: '42, College Road, Block C',
    phone: '9876500005',
    hours: '7:00 AM - 11:00 PM',
    status: 'open',
    queueTime: 3,
    distance: 2.1,
    rating: 4.9,
    reviews: 312,
    services: ['B&W Print', 'Color Print', 'Xerox', 'Poster Print', 'Binding', 'Lamination'],
    location: { type: 'Point', coordinates: [72.8812, 19.0811] },
  },
  {
    name: 'FastCopy Solutions',
    address: 'Unit 7, Sector 5, Near Temple',
    phone: '9876500006',
    hours: '9:00 AM - 7:00 PM',
    status: 'busy',
    queueTime: 22,
    distance: 2.9,
    rating: 4.3,
    reviews: 77,
    services: ['B&W Print', 'Color Print', 'Xerox', 'Binding'],
    location: { type: 'Point', coordinates: [72.8821, 19.0823] },
  },
];

async function seedShops() {
  // 1. Seed MongoDB if MONGO_URI is set
  if (process.env.MONGO_URI) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      let owner = await User.findOne({ email: DEMO_OWNER.email });
      if (!owner) {
        owner = await User.create(DEMO_OWNER);
        console.log(`Created MongoDB demo owner: ${owner.email}`);
      }
      for (const shopData of DEMO_SHOPS) {
        await Shop.findOneAndUpdate(
          { name: shopData.name },
          { ...shopData, owner: owner._id },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        console.log(`Upserted MongoDB shop: ${shopData.name}`);
      }
      console.log('Demo shops seeded into MongoDB successfully.');
    } catch (err) {
      console.warn('MongoDB Seeding skipped/failed:', err.message);
    }
  }

  // 2. Seed Firebase Firestore if db is initialized
  if (db) {
    try {
      for (const shopData of DEMO_SHOPS) {
        const docId = shopData.name.toLowerCase().replace(/[^\w]+/g, '-');
        await db.collection('shops').doc(docId).set(
          {
            ...shopData,
            shopId: docId,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
        console.log(`Upserted Firestore shop: ${shopData.name}`);
      }
      console.log('✅ Demo shops seeded into Firebase Firestore successfully.');
    } catch (err) {
      console.warn('Firestore Seeding notice:', err.message);
    }
  } else {
    console.log('💡 Notice: Skipping Firestore seeding until server/.env is created with your Firebase credentials.');
  }
}

seedShops()
  .catch((error) => {
    console.error('Failed to seed shops:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });
