import mongoose from "mongoose";

let isConnected = false;

/**
 * Optimized for AWS Lambda & Serverless Offline
 */
const connectDb = async () => {
  // If already connected, return the existing connection
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Ensure we have a URI. Defaulting to localhost if .env is missing.
  const mongoUri = process.env.MONGODB_URL;

  if (!mongoUri) {
    console.error("❌ MONGODB_URL is not defined in environment variables.");
    return null;
  }

  try {
    console.log("🔗 Attempting to connect to MongoDB...");

    // Basic connection options optimized for Serverless
    const options = {
      dbName: "foodway",
      serverSelectionTimeoutMS: 5000, // Fail after 5s instead of hanging
      maxPoolSize: 1, // Keep it low for Lambda to save resources
      family: 4,      // Force IPv4 (helps with DNS resolution issues)
    };

    const db = await mongoose.connect(mongoUri, options);
    
    isConnected = db.connections[0].readyState === 1;
    console.log("✅ MongoDB connected successfully.");
    
    return mongoose.connection;
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    
    // In serverless, it's better to throw the error so the handler
    // can catch it and return a proper 500 response immediately.
    throw error; 
  }
};

export default connectDb;