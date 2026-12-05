const mongoose = require('mongoose');
const { connectDatabase, closeDatabase } = require('./config/database');
const Product = require('./models/Product');
const User = require('./models/User');

const initialProducts = [
  {
    name: 'Gomitas KÉFIRÚ - Mango',
    flavor: 'Mango',
    description: 'Pulpa natural de mango y cultivos vivos de kéfir.',
    price: 12000,
    stock: 50
  },
  {
    name: 'Gomitas KÉFIRÚ - Uva',
    flavor: 'Uva',
    description: 'Pulpa natural de uva y cultivos vivos de kéfir.',
    price: 12000,
    stock: 50
  },
  {
    name: 'Gomitas KÉFIRÚ - Fresa',
    flavor: 'Fresa',
    description: 'Pulpa natural de fresa y cultivos vivos de kéfir.',
    price: 12000,
    stock: 50
  }
];

async function seedDatabase() {
  if (await Product.countDocuments() === 0) {
    await Product.insertMany(initialProducts);
    console.log('Seeded the initial KÉFIRÚ catalog.');
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@kefiru.com').toLowerCase();
  const existingAdmin = await User.findOne({ email });
  if (!existingAdmin) {
    await User.create({
      name: 'Administrador KÉFIRÚ',
      email,
      password: process.env.ADMIN_PASSWORD || 'Admin123*',
      role: 'admin'
    });
    console.log(`Seeded admin account: ${email}`);
  }
}

if (require.main === module) {
  require('dotenv').config();
  connectDatabase()
    .then(seedDatabase)
    .catch((error) => {
      console.error('Database seed failed:', error);
      process.exitCode = 1;
    })
    .finally(async () => {
      if (mongoose.connection.readyState !== 0) {
        await closeDatabase();
      }
    });
}

module.exports = { initialProducts, seedDatabase };
