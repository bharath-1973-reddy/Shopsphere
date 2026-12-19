// Usage:  npm run seed            -> wipes products/categories, inserts sample data, creates demo users
//         npm run seed:destroy    -> wipes products/categories/users
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

// Deterministic placeholder photos (same seed -> same image). Replace with Cloudinary uploads later.
const img = (seed, n = 1) =>
  Array.from({ length: n }, (_, i) => ({ url: `https://picsum.photos/seed/${seed}-${i}/900/900`, publicId: '' }));

const categories = [
  { name: 'Electronics', description: 'Phones, audio and smart gadgets', image: 'https://picsum.photos/seed/cat-electronics/600/400' },
  { name: 'Fashion', description: 'Clothing, shoes and accessories', image: 'https://picsum.photos/seed/cat-fashion/600/400' },
  { name: 'Home & Living', description: 'Decor, kitchen and furniture', image: 'https://picsum.photos/seed/cat-home/600/400' },
  { name: 'Beauty', description: 'Skincare and grooming essentials', image: 'https://picsum.photos/seed/cat-beauty/600/400' },
  { name: 'Sports & Fitness', description: 'Gear for training and the outdoors', image: 'https://picsum.photos/seed/cat-sports/600/400' },
  { name: 'Books & Stationery', description: 'Reads, notebooks and desk gear', image: 'https://picsum.photos/seed/cat-books/600/400' },
];

// [name, categoryName, brand, price, mrp, stock, rating, reviews, featured, trending, tags]
const rows = [
  ['Aurora Wireless Headphones', 'Electronics', 'Sonique', 4999, 7999, 40, 4.6, 312, 1, 1, ['audio', 'bluetooth']],
  ['Pulse Smartwatch Series 5', 'Electronics', 'Zenith', 6499, 9999, 25, 4.4, 198, 1, 1, ['wearable', 'fitness']],
  ['Nova 5G Smartphone 128GB', 'Electronics', 'Nova', 18999, 22999, 15, 4.5, 540, 1, 0, ['phone', '5g']],
  ['Bolt 20000mAh Power Bank', 'Electronics', 'Voltix', 1799, 2499, 120, 4.3, 876, 0, 1, ['charging']],
  ['Echo Mini Bluetooth Speaker', 'Electronics', 'Sonique', 2499, 3499, 0, 4.2, 143, 0, 0, ['audio', 'portable']],
  ['Urban Denim Jacket', 'Fashion', 'Threadline', 2799, 3999, 35, 4.3, 87, 1, 0, ['men', 'jacket']],
  ['Classic White Sneakers', 'Fashion', 'Stride', 2299, 3299, 60, 4.5, 421, 1, 1, ['shoes', 'unisex']],
  ['Floral Summer Dress', 'Fashion', 'Bloom', 1599, 2499, 28, 4.1, 64, 0, 1, ['women', 'dress']],
  ['Leather Crossbody Bag', 'Fashion', 'Threadline', 3299, 4999, 18, 4.4, 109, 0, 0, ['bag', 'women']],
  ['Minimalist Analog Watch', 'Fashion', 'Zenith', 3999, 5999, 22, 4.6, 233, 0, 1, ['watch']],
  ['Ceramic Table Lamp', 'Home & Living', 'Hearth', 1899, 2699, 45, 4.4, 76, 1, 0, ['lighting', 'decor']],
  ['Non-stick Cookware Set (5 pc)', 'Home & Living', 'Hearth', 3499, 5499, 30, 4.5, 390, 0, 1, ['kitchen']],
  ['Ergonomic Office Chair', 'Home & Living', 'Sitwell', 8999, 12999, 12, 4.3, 154, 1, 0, ['furniture', 'office']],
  ['Cotton Bedsheet Set (King)', 'Home & Living', 'Hearth', 1299, 1999, 80, 4.2, 267, 0, 0, ['bedding']],
  ['Vitamin C Face Serum 30ml', 'Beauty', 'Glowly', 699, 999, 150, 4.5, 1020, 1, 1, ['skincare']],
  ['Beard Grooming Kit', 'Beauty', 'Mane', 1199, 1799, 55, 4.2, 98, 0, 0, ['grooming', 'men']],
  ['Hydrating Sunscreen SPF 50', 'Beauty', 'Glowly', 499, 699, 200, 4.4, 640, 0, 1, ['skincare', 'sun']],
  ['Non-slip Yoga Mat 6mm', 'Sports & Fitness', 'Flexa', 899, 1499, 90, 4.4, 321, 1, 0, ['yoga']],
  ['Adjustable Dumbbell Pair (20kg)', 'Sports & Fitness', 'IronCore', 4299, 5999, 20, 4.5, 187, 0, 1, ['strength']],
  ['Pro Running Shoes', 'Sports & Fitness', 'Stride', 3799, 5499, 42, 4.6, 456, 1, 1, ['shoes', 'running']],
  ['Hardcover Dotted Notebook (A5)', 'Books & Stationery', 'Papyrus', 349, 499, 250, 4.7, 512, 0, 1, ['notebook']],
  ['Clean Code: A Handbook', 'Books & Stationery', 'Prentice', 899, 1199, 70, 4.8, 903, 1, 0, ['programming', 'book']],
  ['Gel Pen Set (12 colours)', 'Books & Stationery', 'Papyrus', 249, 349, 300, 4.3, 211, 0, 0, ['pens']],
  ['LED Desk Lamp with Dimmer', 'Home & Living', 'Hearth', 1099, 1599, 65, 4.3, 174, 0, 0, ['lighting', 'study']],
];

async function run() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set (copy .env.example to .env)');
  await mongoose.connect(process.env.MONGO_URI);
  const destroyOnly = process.argv.includes('--destroy');

  await Promise.all([Product.deleteMany(), Category.deleteMany()]);
  if (destroyOnly) {
    await User.deleteMany();
    console.log('All users, products and categories removed.');
    return;
  }

  const cats = await Category.create(categories); // create() runs the slug hook
  const byName = Object.fromEntries(cats.map((c) => [c.name, c._id]));

  // Sequential create so the unique-slug hook sees earlier products.
  for (const [i, r] of rows.entries()) {
    const [name, cat, brand, price, mrp, stock, rating, numReviews, f, t, tags] = r;
    await Product.create({
      name, brand, price, mrp, tags, rating, numReviews,
      category: byName[cat],
      countInStock: stock,
      isFeatured: !!f,
      isTrending: !!t,
      images: img(`p${i}`, 3),
      description: `${name} by ${brand}. Built for everyday use with reliable quality, thoughtful design and great value. Backed by a 1-year warranty and 7-day easy returns.`,
    });
  }

  // Demo accounts (development only!)
  for (const u of [
    { name: 'Admin User', email: 'admin@shopsphere.dev', password: 'Admin@12345', role: 'admin' },
    { name: 'Demo Customer', email: 'demo@shopsphere.dev', password: 'Demo@12345', role: 'customer' },
  ]) {
    if (!(await User.exists({ email: u.email }))) await User.create(u);
  }

  console.log(`Seeded ${cats.length} categories and ${rows.length} products.`);
  console.log('Admin: admin@shopsphere.dev / Admin@12345   Customer: demo@shopsphere.dev / Demo@12345');
}

run()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
