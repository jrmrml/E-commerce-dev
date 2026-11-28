const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/userModel');
const Product = require('./models/productModel');
const Order = require('./models/orderModel');

dotenv.config();

const users = [
  { name: 'Admin User', email: 'admin@example.com', password: 'Admin@123', isAdmin: true },
  { name: 'John Doe', email: 'john@example.com', password: 'John@123' },
  { name: 'Jane Doe', email: 'jane@example.com', password: 'Jane@123' },
];

const sampleProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    description: 'Premium over-ear headphones with active noise cancellation and 30-hour battery life.',
    brand: 'SoundMax',
    category: 'Electronics',
    price: 129.99,
    countInStock: 25,
    rating: 4.5,
    numReviews: 12,
  },
  {
    name: 'Running Shoes - Men',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    description: 'Lightweight and breathable running shoes with superior cushioning for long-distance runs.',
    brand: 'SpeedStep',
    category: 'Sports',
    price: 89.99,
    countInStock: 40,
    rating: 4.0,
    numReviews: 8,
  },
  {
    name: 'Stainless Steel Water Bottle',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400',
    description: 'Keeps drinks cold for 24 hours and hot for 12 hours. BPA-free, eco-friendly.',
    brand: 'HydroLife',
    category: 'Home & Kitchen',
    price: 24.99,
    countInStock: 100,
    rating: 4.8,
    numReviews: 20,
  },
  {
    name: 'Leather Crossbody Bag',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400',
    description: 'Handcrafted genuine leather crossbody bag with adjustable strap and multiple compartments.',
    brand: 'LuxCarry',
    category: 'Fashion',
    price: 149.99,
    countInStock: 15,
    rating: 4.3,
    numReviews: 6,
  },
  {
    name: 'Smart Fitness Watch',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    description: 'Track steps, heart rate, sleep, and more. Water resistant with GPS.',
    brand: 'FitPulse',
    category: 'Electronics',
    price: 199.99,
    countInStock: 30,
    rating: 4.6,
    numReviews: 18,
  },
  {
    name: 'Yoga Mat - Non-Slip',
    image: 'https://images.unsplash.com/photo-1601925228870-f507a1b1030c?w=400',
    description: 'Eco-friendly non-slip yoga mat with carrying strap. 6mm thick for extra comfort.',
    brand: 'ZenFlex',
    category: 'Sports',
    price: 39.99,
    countInStock: 60,
    rating: 4.2,
    numReviews: 14,
  },
  {
    name: 'Coffee Maker - 12 Cup',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400',
    description: 'Programmable coffee maker with built-in grinder and thermal carafe.',
    brand: 'BrewMaster',
    category: 'Home & Kitchen',
    price: 79.99,
    countInStock: 20,
    rating: 4.4,
    numReviews: 10,
  },
  {
    name: 'Classic Aviator Sunglasses',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400',
    description: 'UV400 protection with polarized lenses. Timeless aviator design.',
    brand: 'SunShield',
    category: 'Fashion',
    price: 59.99,
    countInStock: 50,
    rating: 3.9,
    numReviews: 7,
  },
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

   const createdUsers = await User.create(users);
    const adminUser = createdUsers[0]._id;

    const products = sampleProducts.map((p) => ({ ...p, user: adminUser }));
    await Product.insertMany(products);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') destroyData();
else importData();
