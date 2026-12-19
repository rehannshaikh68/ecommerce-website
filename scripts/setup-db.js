// One-time database setup for a fresh MongoDB Atlas database.
//
//   MONGO_URI="mongodb+srv://..." node scripts/setup-db.js
//   MONGO_URI="mongodb+srv://..." node scripts/setup-db.js --from-live
//
// --from-live copies the product catalogue from the alwaysdata deployment
// instead of inserting the built-in sample products.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../backend/config/db.js';
import User from '../backend/models/User.js';
import Product from '../backend/models/Product.js';

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@electromart.com').toLowerCase().trim();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@12345';
const fromLive = process.argv.includes('--from-live');
const LIVE_API = 'https://manav-jariwala.alwaysdata.net/mern/api/products';

const SAMPLE_PRODUCTS = [
  { name: 'Samsung Galaxy S25', description: 'Flagship Android smartphone with premium performance.', price: 74999, category: 'Mobiles', brand: 'Samsung', stock: 15, image: 'https://placehold.co/600x450?text=Galaxy+S25', rating: 4.6 },
  { name: 'Apple MacBook Air M4', description: 'Lightweight laptop for work, study and creative tasks.', price: 99999, category: 'Laptops', brand: 'Apple', stock: 8, image: 'https://placehold.co/600x450?text=MacBook+Air', rating: 4.8 },
  { name: 'Sony WH-1000XM6', description: 'Wireless noise-cancelling headphones.', price: 34999, category: 'Headphones', brand: 'Sony', stock: 12, image: 'https://placehold.co/600x450?text=Sony+Headphones', rating: 4.7 },
  { name: 'Logitech G502 X', description: 'High-performance gaming mouse.', price: 8999, category: 'Gaming', brand: 'Logitech', stock: 25, image: 'https://placehold.co/600x450?text=G502+X', rating: 4.5 },
  { name: 'Dell 27-inch Monitor', description: '27-inch Full HD monitor for office and entertainment.', price: 15999, category: 'Monitors', brand: 'Dell', stock: 10, image: 'https://placehold.co/600x450?text=Dell+Monitor', rating: 4.3 },
  { name: 'JBL Flip 7', description: 'Portable Bluetooth speaker with powerful sound.', price: 11999, category: 'Speakers', brand: 'JBL', stock: 20, image: 'https://placehold.co/600x450?text=JBL+Flip+7', rating: 4.5 }
];

await connectDB();

const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
const admin = await User.findOne({ email: ADMIN_EMAIL });
if (admin) {
  admin.role = 'admin';
  admin.password = passwordHash;
  admin.active = true;
  await admin.save();
  console.log(`Admin updated: ${ADMIN_EMAIL}`);
} else {
  await User.create({ name: 'Admin', email: ADMIN_EMAIL, password: passwordHash, role: 'admin' });
  console.log(`Admin created: ${ADMIN_EMAIL}`);
}
if (ADMIN_EMAIL !== 'admin@electromart.com') {
  console.log('Warning: the app treats admin@electromart.com as the primary admin. Keep that email for user management to work.');
}

const productCount = await Product.countDocuments();
if (productCount > 0) {
  console.log(`Products already present (${productCount}), nothing inserted.`);
} else {
  let products = SAMPLE_PRODUCTS;
  if (fromLive) {
    try {
      const response = await fetch(LIVE_API);
      if (!response.ok) throw new Error(`live API returned ${response.status}`);
      const live = await response.json();
      if (Array.isArray(live) && live.length) {
        products = live.map((p) => ({
          name: p.name,
          description: p.description || '',
          price: p.price,
          category: p.category,
          brand: p.brand || '',
          image: p.image || '',
          stock: p.stock,
          rating: p.rating || 0,
          active: p.active !== false
        }));
        console.log(`Copied ${products.length} products from the live site.`);
      }
    } catch (error) {
      console.log(`Could not copy the live catalogue (${error.message}). Using the built-in sample products.`);
    }
  }
  await Product.insertMany(products);
  console.log(`Inserted ${products.length} products.`);
}

const localImages = await Product.countDocuments({ image: { $regex: '^/uploads/' } });
if (localImages) {
  console.log(`${localImages} product(s) still point at /uploads/... files. Re-upload those images in the admin panel so they are stored in MongoDB.`);
}

await mongoose.disconnect();
console.log('Done.');
