const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../src/models/User');

async function main() {
  const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/appointments';
  await mongoose.connect(MONGO, { autoIndex: false });
  const businesses = await User.find({ role: 'business' }).select('_id email name').lean();
  console.log(`Found ${businesses.length} business(es):`);
  businesses.forEach((b) => console.log(b));
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
