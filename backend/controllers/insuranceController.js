// controllers/insuranceController.js
const Insurance = require('../models/Insurance');
const Car = require('../models/Car');

// Get all insurances for the logged-in user
exports.getAllInsurances = async (req, res) => {
  try {
    const {
      carId,
      page = 1,
      limit = 5,
    } = req.query;

    // Build filter object
    const filter = {};
    if (carId) filter.assignedCar = carId;

    // Calculate pagination
    const skip = (page - 1) * limit;
    const total = await Insurance.countDocuments(filter);

    // Get insurances with pagination
    const insurances = await Insurance.find(filter)
      .populate('assignedCar', 'regoNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: insurances.length,
      total: total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: insurances
    });
  } catch (error) {
    console.error('Error fetching insurances:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching insurances',
      error: error.message
    });
  }
};

// Get insurances by car ID
exports.getInsurancesByCar = async (req, res) => {
  try {
    const insurances = await Insurance.find({ 
      carId: req.params.carId,
      userId: req.user.id 
    })
    .populate('carId', 'name model year')
    .sort({ startDate: -1 });
    
    res.status(200).json({
      success: true,
      count: insurances.length,
      data: insurances
    });
  } catch (error) {
    console.error('Error fetching insurances:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching insurances',
      error: error.message
    });
  }
};

// Get a single insurance by ID
exports.getInsuranceById = async (req, res) => {
  try {
    const insurance = await Insurance.findById(req.params.id);
    
    if (!insurance) {
      return res.status(404).json({
        success: false,
        message: 'Insurance not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: insurance
    });
  } catch (error) {
    console.error('Error fetching insurance:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching insurance',
      error: error.message
    });
  }
};

// Create a new insurance
exports.createInsurance = async (req, res) => {
  try {
    const { assignedCar, insuranceName, policyNo, amount, startDate, expiryDate, notes } = req.body;
    
    // Validate required fields
    if (!assignedCar || !insuranceName || !policyNo || !amount || !startDate || !expiryDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }
    
    // Verify that the car belongs to the user
    const car = await Car.findOne({ _id: assignedCar });
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found'
      });
    }
    
    // Validate dates
    if (new Date(expiryDate) <= new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'Expiry date must be after start date'
      });
    }
    
    const insurance = new Insurance({
      assignedCar,
      insuranceName,
      policyNo,
      amount,
      startDate,
      expiryDate,
      notes,
    });
    
    await insurance.save();
    await insurance.populate('assignedCar', 'regoNumber model year');
    
    res.status(201).json({
      success: true,
      message: 'Insurance created successfully',
      data: insurance
    });
  } catch (error) {
    console.error('Error creating insurance:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Insurance policy number already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating insurance',
      error: error.message
    });
  }
};

// Update an insurance
exports.updateInsurance = async (req, res) => {
  try {
    const { assignedCar, insuranceName, policyNo, amount, startDate, expiryDate, notes } = req.body;
    
    // If carId is being updated, verify it belongs to the user
    if (assignedCar) {
      const car = await Car.findOne({ _id: assignedCar});
      if (!car) {
        return res.status(404).json({
          success: false,
          message: 'Car not found'
        });
      }
    }
    
    // Validate dates if both are provided
    if (startDate && expiryDate && new Date(expiryDate) <= new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'Expiry date must be after start date'
      });
    }
    
    const insurance = await Insurance.findOneAndUpdate(
      { _id: req.params.id },
      { assignedCar, insuranceName, policyNo, amount, startDate, expiryDate, notes },
      { new: true, runValidators: true }
    ).populate('assignedCar', 'regoNumber');
    
    if (!insurance) {
      return res.status(404).json({
        success: false,
        message: 'Insurance not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Insurance updated successfully',
      data: insurance
    });
  } catch (error) {
    console.error('Error updating insurance:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Insurance policy number already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating insurance',
      error: error.message
    });
  }
};

// Delete an insurance
exports.deleteInsurance = async (req, res) => {
  try {
    const insurance = await Insurance.findOneAndDelete({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    
    if (!insurance) {
      return res.status(404).json({
        success: false,
        message: 'Insurance not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Insurance deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting insurance:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting insurance',
      error: error.message
    });
  }
};

// Get expiring insurances (within next 30 days)
exports.getExpiringInsurances = async (req, res) => {
  try {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    
    const expiringInsurances = await Insurance.find({
      userId: req.user.id,
      expiryDate: {
        $gte: today,
        $lte: thirtyDaysFromNow
      }
    })
    .populate('carId', 'name model year')
    .sort({ expiryDate: 1 });
    
    res.status(200).json({
      success: true,
      count: expiringInsurances.length,
      data: expiringInsurances
    });
  } catch (error) {
    console.error('Error fetching expiring insurances:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching expiring insurances',
      error: error.message
    });
  }
};

// Get expired insurances
exports.getExpiredInsurances = async (req, res) => {
  try {
    const today = new Date();
    
    const expiredInsurances = await Insurance.find({
      userId: req.user.id,
      expiryDate: { $lt: today }
    })
    .populate('carId', 'name model year')
    .sort({ expiryDate: -1 });
    
    res.status(200).json({
      success: true,
      count: expiredInsurances.length,
      data: expiredInsurances
    });
  } catch (error) {
    console.error('Error fetching expired insurances:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching expired insurances',
      error: error.message
    });
  }
};

// Get active insurances
exports.getActiveInsurances = async (req, res) => {
  try {
    const today = new Date();
    
    const activeInsurances = await Insurance.find({
      userId: req.user.id,
      startDate: { $lte: today },
      expiryDate: { $gte: today }
    })
    .populate('carId', 'name model year')
    .sort({ expiryDate: 1 });
    
    res.status(200).json({
      success: true,
      count: activeInsurances.length,
      data: activeInsurances
    });
  } catch (error) {
    console.error('Error fetching active insurances:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching active insurances',
      error: error.message
    });
  }
};