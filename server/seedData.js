const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/user');
const MenuItem = require('./models/MenuItem');

dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@restaurant.com',
    password: 'admin123',
    phone: '07700900000',
    role: 'admin',
  },
  {
    name: 'Staff Member',
    email: 'staff@restaurant.com',
    password: 'staff123',
    phone: '07700900001',
    role: 'staff',
  },
  {
    name: 'John Customer',
    email: 'customer@example.com',
    password: 'customer123',
    phone: '07700900002',
    role: 'customer',
  },
];

const menuItems = [
  {
    name: 'Vegetable Samosa',
    description: 'Crispy pastry filled with spiced potatoes and peas',
    price: 4.95,
    category: 'starter',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500',
    vegetarian: true,
    spiceLevel: 'mild',
  },
  {
    name: 'Chicken Tikka Masala',
    description: 'Tender chicken pieces in a creamy tomato sauce',
    price: 12.95,
    category: 'main',
    imageUrl: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500',
    vegetarian: false,
    spiceLevel: 'medium',
  },
  {
    name: 'Lamb Rogan Josh',
    description: 'Aromatic lamb curry with traditional spices',
    price: 14.95,
    category: 'main',
    imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500',
    vegetarian: false,
    spiceLevel: 'hot',
  },
  {
    name: 'Paneer Tikka',
    description: 'Grilled cottage cheese with peppers and onions',
    price: 8.95,
    category: 'starter',
    imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=500',
    vegetarian: true,
    spiceLevel: 'mild',
  },
  {
    name: 'Garlic Naan',
    description: 'Soft flatbread topped with garlic and butter',
    price: 3.50,
    category: 'bread',
    imageUrl: 'https://images.unsplash.com/photo-1589301773859-bb024d3f69cd?w=500',
    vegetarian: true,
    spiceLevel: 'mild',
  },
  {
    name: 'Pilau Rice',
    description: 'Fragrant basmati rice with cumin and spices',
    price: 3.95,
    category: 'rice',
    imageUrl: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=500',
    vegetarian: true,
    spiceLevel: 'mild',
  },
  {
    name: 'Biryani',
    description: 'Layered rice dish with meat and aromatic spices',
    price: 13.95,
    category: 'rice',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500',
    vegetarian: false,
    spiceLevel: 'medium',
  },
  {
    name: 'Gulab Jamun',
    description: 'Sweet milk dumplings in rose syrup',
    price: 4.50,
    category: 'dessert',
    imageUrl: 'https://images.unsplash.com/photo-1627308595186-0d6aca6094ac?w=500',
    vegetarian: true,
    spiceLevel: 'mild',
  },
  {
    name: 'Mango Lassi',
    description: 'Refreshing yogurt drink with mango',
    price: 3.50,
    category: 'drink',
    imageUrl: 'https://images.unsplash.com/photo-1605870445919-838d190e8e1b?w=500',
    vegetarian: true,
    spiceLevel: 'mild',
  },
  {
    name: 'Vindaloo',
    description: 'Fiery curry with vinegar and hot spices',
    price: 13.50,
    category: 'main',
    imageUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500',
    vegetarian: false,
    spiceLevel: 'very hot',
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany();
    await MenuItem.deleteMany();
    console.log('Database cleared');

    // Create users one by one to trigger password hashing
    for (const userData of users) {
      await User.create(userData);
    }
    console.log('Users seeded');

    // Create menu items
    await MenuItem.insertMany(menuItems);
    console.log('Menu items seeded');

    console.log('Database seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();