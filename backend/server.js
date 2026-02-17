const path = require("path");
require("module").Module._initPaths();
require('dotenv').config();
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, ".env") });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');

// Initialize Express
const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/cars', require('./routes/carRoutes'));
app.use('/api/drivers', require('./routes/driverRoutes'));
app.use('/api/payment',require('./routes/paymentRoutes'))
app.use('/api/insurance',require('./routes/insuranceRoutes'))
app.use('/api/permit',require('./routes/permitRoutes'))
app.use('/api/maintenance',require('./routes/maintenanceRoutes'))
app.use('/api/overDue',require('./routes/overDueRoutes'))
app.use('/api/investment', require('./routes/investmentRoutes'));
app.use('/api/car-allocation', require('./routes/CarAllocationRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/driver-report', require('./routes/driverReportRoutes'));

// Health check route
// Add this to your backend/server.js
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Backend is running',
    timestamp: new Date().toISOString(),
    port: process.env.PORT || 7869
  });
});

// Also add a simple root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Aussi Rental API Server' });
});


// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});