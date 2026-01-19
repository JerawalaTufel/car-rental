const mongoose = require('mongoose');

const connectDB = async () => {
 try {
    const uri = process.env.MONGODB_URI;

    // ✅ Hard fail with clear debug info if missing
    if (!uri) {
      console.error("❌ MONGODB_URI is undefined.");
      console.error("📂 __dirname:", __dirname);
      const envPath = path.join(__dirname, ".env");
      console.error("📄 Expected .env at:", envPath);
      console.error("📄 .env exists:", fs.existsSync(envPath));
      process.exit(1);
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;