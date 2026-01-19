// routes/investmentRoutes.js
const express = require('express');
const router = express.Router();
const investmentController = require('../controllers/investmentController');

// Get investment performance summary for all cars
router.get('/summary', investmentController.getInvestmentSummary);

// Get detailed investment performance for a specific car
router.get('/car/:carId', investmentController.getCarInvestmentDetail);

// Get investment performance with filters
router.get('/performance', investmentController.getInvestmentPerformanceWithFilter);

module.exports = router;