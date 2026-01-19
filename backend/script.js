const mongoose = require("mongoose");
require("dotenv").config();
const User = require("./models/User"); // Adjust the path if your User.js is in a different location

// Create Admin User
const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/car_rental_db");
    console.log("✓ Connected to MongoDB");

    // Check if admin user already exists
    const existingUser = await User.findOne({ email: "admin@gmail.com" });
    
    if (existingUser) {
      console.log("⚠ Admin user already exists!");
      await mongoose.connection.close();
      return;
    }

    // Create new admin user
    const adminUser = new User({
      firstName: "Admin",
      lastName: "User",
      email: "admin@gmail.com",
      password: "admin", // Note: In production, hash this password with bcrypt!
    });

    await adminUser.save();
    console.log("✓ Admin user created successfully!");
    console.log("User details:", {
      firstName: adminUser.firstName,
      lastName: adminUser.lastName,
      email: adminUser.email,
    });

  } catch (error) {
    console.error("✗ Error creating admin user:", error.message);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log("✓ Database connection closed");
  }
};

// Run the script
createAdminUser();