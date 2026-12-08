// Seeds 4 hubs (one non-operational), a demo customer and a demo agent.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Mumbai Andheri Hub', city: 'Mumbai', pincode: '400058', isOperational: true },
    { name: 'Delhi Okhla Hub', city: 'Delhi', pincode: '110020', isOperational: true },
    { name: 'Pune Hinjewadi Hub', city: 'Pune', pincode: '411057', isOperational: false },
  ]);

  const users = [
    { name: 'Demo Customer', email: 'customer@swiftparcel.test', password: 'customer123', phone: '9876543210', role: 'customer' },
    { name: 'Demo Agent', email: 'agent@swiftparcel.test', password: 'agent123', phone: '9876500000', role: 'agent' },
  ];
  for (const u of users) {
    await Customer.deleteOne({ email: u.email });
    await Customer.create({ ...u, password: await bcrypt.hash(u.password, 10) });
  }
  console.log('[SEED] Hubs and demo users created');
  console.log('  customer@swiftparcel.test / customer123');
  console.log('  agent@swiftparcel.test    / agent123');
  await mongoose.disconnect();
}

seed().catch((e) => { console.error(e); process.exit(1); });
