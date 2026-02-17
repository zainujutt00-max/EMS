const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('❌ MONGO_URI is not set in .env file');
    console.error('Please set MONGO_URI in backend/.env (e.g. mongodb://localhost:27017/nexus-ems)');
    throw new Error('MONGO_URI is not configured');
  }

  try {
    const conn = await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    console.log(`✓ MongoDB connected: ${conn.connection.host}`);
    console.log(`✓ Database: ${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error(`❌ Error connecting to MongoDB: ${err.message}`);
    console.error('Please ensure:');
    console.error('  1. MongoDB is running (check with: Get-Service MongoDB)');
    console.error('  2. MONGO_URI in .env is correct');
    console.error('  3. Network/firewall allows connection to MongoDB');
    throw err;
  }
};

// Handle MongoDB connection events
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err.message || err);
  // Don't crash - let the app continue and handle reconnection
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected. Mongoose will attempt to reconnect automatically.');
  // Mongoose will automatically try to reconnect
});

mongoose.connection.on('reconnected', () => {
  console.log('✓ MongoDB reconnected successfully');
});

mongoose.connection.on('connecting', () => {
  console.log('🔄 Attempting to connect to MongoDB...');
});

// Set connection options to prevent crashes on disconnect
mongoose.set('strictQuery', false);

// Don't crash on MongoDB errors - handle gracefully
mongoose.connection.on('error', (err) => {
  // Log but don't throw - prevents app crash
  if (process.env.NODE_ENV === 'development') {
    console.error('MongoDB Error Details:', err);
  }
});

module.exports = connectDB;
