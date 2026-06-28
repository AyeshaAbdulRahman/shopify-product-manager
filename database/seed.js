/**
 * database/seed.js
 * -----------------------------------------------------------------------
 * Optional helper script (run with `npm run seed`) that populates the
 * database with a demo admin user, a demo regular user, and a handful
 * of sample products - useful for quickly exploring the app/API/Postman
 * collection without manually creating data first.
 * -----------------------------------------------------------------------
 */

require('dotenv').config();

const { initDatabase } = require('./init');
const User = require('../models/User');
const Product = require('../models/Product');
const { hashPassword } = require('../utils/hash');
const { ROLES, PRODUCT_STATUS } = require('../config/constants');

const SAMPLE_PRODUCTS = [
  {
    title: 'Classic Cotton T-Shirt',
    description: 'A soft, breathable everyday t-shirt made from 100% organic cotton.',
    price: 19.99,
    quantity: 120,
    vendor: 'ThreadCo',
    category: 'Apparel',
    status: PRODUCT_STATUS.ACTIVE,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
  },
  {
    title: 'Leather Wallet',
    description: 'Handcrafted full-grain leather wallet with six card slots.',
    price: 49.5,
    quantity: 45,
    vendor: 'Northbound Goods',
    category: 'Accessories',
    status: PRODUCT_STATUS.ACTIVE,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600',
  },
  {
    title: 'Ceramic Pour-Over Coffee Set',
    description: 'A minimalist ceramic dripper and carafe set for the perfect cup.',
    price: 34.0,
    quantity: 0,
    vendor: 'Brewhouse Studio',
    category: 'Home & Kitchen',
    status: PRODUCT_STATUS.DRAFT,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600',
  },
  {
    title: 'Wireless Mechanical Keyboard',
    description: 'Hot-swappable wireless mechanical keyboard with RGB backlighting.',
    price: 89.99,
    quantity: 30,
    vendor: 'KeyForge',
    category: 'Electronics',
    status: PRODUCT_STATUS.ACTIVE,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600',
  },
  {
    title: 'Discontinued Canvas Backpack',
    description: 'A rugged canvas backpack, retained for record-keeping only.',
    price: 59.0,
    quantity: 0,
    vendor: 'TrailWorks',
    category: 'Bags',
    status: PRODUCT_STATUS.ARCHIVED,
    image: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600',
  },
];

async function seed() {
  await initDatabase();

  console.log('Seeding demo users...');

  const adminEmail = 'admin@example.com';
  const userEmail = 'user@example.com';
  const demoPassword = 'Password123';

  let admin = await User.findByEmail(adminEmail);
  if (!admin) {
    const hashed = await hashPassword(demoPassword);
    admin = await User.create({ name: 'Admin User', email: adminEmail, password: hashed, role: ROLES.ADMIN });
    console.log(`Created admin user: ${adminEmail} / ${demoPassword}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  let user = await User.findByEmail(userEmail);
  if (!user) {
    const hashed = await hashPassword(demoPassword);
    user = await User.create({ name: 'Regular User', email: userEmail, password: hashed, role: ROLES.USER });
    console.log(`Created regular user: ${userEmail} / ${demoPassword}`);
  } else {
    console.log(`Regular user already exists: ${userEmail}`);
  }

  console.log('Seeding sample products...');
  for (const productData of SAMPLE_PRODUCTS) {
    await Product.create(productData, admin.id);
  }
  console.log(`Created ${SAMPLE_PRODUCTS.length} sample products.`);

  console.log('Seeding complete.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
