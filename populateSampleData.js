const mongoose = require('mongoose');
const UserModel = require('./models/User').model;
const RecipeModel = require('./models/Recipe').model;
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for population');
};

const populate = async () => {
  await connectDB();

  // Check if data exists
  const userCount = await UserModel.countDocuments();
  if (userCount > 0) {
    console.log('Sample data already populated');
    await mongoose.connection.close();
    return;
  }

  // Sample users
  const user1 = await User.register({ name: 'John Doe', email: 'john@example.com', password: 'password123' });
  const user2 = await User.register({ name: 'Jane Smith', email: 'jane@example.com', password: 'password123' });

  // Sample recipes
  await RecipeModel.create({
    title: 'Pasta Carbonara',
    description: 'Classic Italian pasta',
    ingredients: ['Pasta', 'Eggs', 'Cheese', 'Bacon'],
    instructions: ['Boil pasta', 'Mix eggs and cheese', 'Fry bacon', 'Combine'],
    image: 'https://example.com/image1.jpg',
    userId: user1.user.id,
  });

  await RecipeModel.create({
    title: 'Chocolate Cake',
    description: 'Delicious dessert',
    ingredients: ['Flour', 'Sugar', 'Cocoa', 'Eggs'],
    instructions: ['Mix dry ingredients', 'Add wet ingredients', 'Bake at 350F'],
    image: 'https://example.com/image2.jpg',
    userId: user2.user.id,
  });

  console.log('Sample data populated');
  await mongoose.connection.close();
};

module.exports = populate;