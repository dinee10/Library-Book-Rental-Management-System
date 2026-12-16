// Usage: npm run create-admin -- <email> <password> [name]
// Creates an admin account, or promotes an existing account to admin.
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';

const [email, password, name = 'Admin'] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: npm run create-admin -- <email> <password> [name]');
  process.exit(1);
}

await connectDB();
let user = await User.findOne({ email: email.toLowerCase() });
if (user) {
  user.role = 'admin';
  user.password = password; // re-hashed by the model
  await user.save();
  console.log(`Existing account ${email} is now an admin (password updated).`);
} else {
  await User.create({ name, email, password, role: 'admin' });
  console.log(`Admin account created: ${email}`);
}
await mongoose.disconnect();
