const mongoose = require('mongoose');

let isConnected = false;
let isMemoryStore = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  // 1. If explicit MONGODB_URI is provided
  if (uri && uri.trim() !== '' && !uri.includes('username:password')) {
    try {
      console.log('Connecting to configured MongoDB Atlas / Remote URI...');
      const conn = await mongoose.connect(uri.trim(), {
        serverSelectionTimeoutMS: 5000,
      });
      isConnected = true;
      isMemoryStore = false;
      console.log(`✅ MongoDB Connected to Atlas/Host: ${conn.connection.host} (DB: ${conn.connection.name})`);
      return conn;
    } catch (err) {
      console.error(`❌ MongoDB connection failed with provided MONGODB_URI: ${err.message}`);
      isConnected = false;
      throw err;
    }
  }

  // 2. Try default local MongoDB daemon
  try {
    const localUri = 'mongodb://127.0.0.1:27017/ai_interview_agent';
    const conn = await mongoose.connect(localUri, {
      serverSelectionTimeoutMS: 1500,
    });
    isConnected = true;
    isMemoryStore = false;
    console.log(`✅ Local MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (localErr) {
    // Local MongoDB not running on 27017
  }

  // 3. Fallback: In-Memory Document Store
  console.log('ℹ️  No external MONGODB_URI configured. Initializing embedded in-memory database store...');
  isConnected = true;
  isMemoryStore = true;
  console.log('✅ In-Memory Document Store ready for live mock testing.');
  return null;
};

const getDbStatus = () => {
  return {
    isConnected: isConnected,
    isMemoryStore: isMemoryStore,
    mode: isMemoryStore ? 'IN_MEMORY_STORE' : 'REAL_MONGODB',
    host: isMemoryStore ? 'in-memory' : (mongoose.connection.host || 'none'),
    name: isMemoryStore ? 'ai_interview_agent_mem' : (mongoose.connection.name || 'none'),
    statusMessage: isMemoryStore
      ? 'Running on In-Memory Store. Set MONGODB_URI in server/.env for MongoDB Atlas persistence.'
      : 'Connected to MongoDB Atlas / Local MongoDB'
  };
};

const isMemoryActive = () => isMemoryStore;

module.exports = {
  connectDB,
  getDbStatus,
  isMemoryActive
};
