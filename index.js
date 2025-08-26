require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const populateSampleData = require('./populateSampleData');

const app = express();
app.use(express.json());

// Connect DB and populate sample data
const startServer = async () => {
  try {
    await connectDB();
    await populateSampleData(); // Call populate function
  } catch (err) {
    console.error('Startup error:', err);
    process.exit(1);
  }

  // Routes
  app.use('/api/users', require('./routes/userRoutes'));
  app.use('/api/recipes', require('./routes/recipeRoutes'));

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

startServer();