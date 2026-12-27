const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Use environment variable with fallback for local development
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant-db';

    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;