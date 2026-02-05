// controllers/permitController.js
const Permit = require('../models/Permit');
const Car = require('../models/Car');

// Get all permits for the logged-in user
exports.getAllPermits = async (req, res) => {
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
    const total = await Permit.countDocuments(filter);

    // Get insurances with pagination
    const permit = await Permit.find(filter)
      .populate('assignedCar', 'regoNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: permit.length,
      total: total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: permit
    });
  } catch (error) {
    console.error('Error fetching permits:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching permits',
      error: error.message
    });
  }
};

// Get permits by car ID
exports.getPermitsByCar = async (req, res) => {
  try {
    const permits = await Permit.find({ 
      carId: req.params.carId,
      userId: req.user.id 
    })
    .populate('carId', 'name model year')
    .sort({ startDate: -1 });
    
    res.status(200).json({
      success: true,
      count: permits.length,
      data: permits
    });
  } catch (error) {
    console.error('Error fetching permits:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching permits',
      error: error.message
    });
  }
};

// Get a single permit by ID
exports.getPermitById = async (req, res) => {
  try {
    const permit = await Permit.findById(req.params.id);
    
    if (!permit) {
      return res.status(404).json({
        success: false,
        message: 'Permit not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: permit
    });
  } catch (error) {
    console.error('Error fetching permit:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching permit',
      error: error.message
    });
  }
};

// Create a new permit
exports.createPermit = async (req, res) => {
  try {
    const { assignedCar, startDate, expiryDate, amount, notes } = req.body;
    
    // Validate required fields
    if (!assignedCar || !startDate || !expiryDate || !amount) {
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
    
    const permit = new Permit({
      assignedCar,
      startDate,
      expiryDate,
      amount,
      notes,
    });
    
    await permit.save();
    await permit.populate('assignedCar', 'regoNumber');
    
    res.status(201).json({
      success: true,
      message: 'Permit created successfully',
      data: permit
    });
  } catch (error) {
    console.error('Error creating permit:', error);
    
    res.status(500).json({
      success: false,
      message: 'Error creating permit',
      error: error.message
    });
  }
};

// Update a permit
exports.updatePermit = async (req, res) => {
  try {
    const { assignedCar, startDate, expiryDate, amount, notes } = req.body;
    
    // If carId is being updated, verify it belongs to the user
    if (assignedCar) {
      const car = await Car.findOne({ _id: assignedCar });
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
    
    const permit = await Permit.findOneAndUpdate(
      { _id: req.params.id },
      { assignedCar, startDate, expiryDate, amount, notes },
      { new: true, runValidators: true }
    ).populate('assignedCar', 'regoNumber');
    
    if (!permit) {
      return res.status(404).json({
        success: false,
        message: 'Permit not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Permit updated successfully',
      data: permit
    });
  } catch (error) {
    console.error('Error updating permit:', error);
    
    res.status(500).json({
      success: false,
      message: 'Error updating permit',
      error: error.message
    });
  }
};

// Delete a permit
exports.deletePermit = async (req, res) => {
  try {
    const permit = await Permit.findOneAndDelete({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    
    if (!permit) {
      return res.status(404).json({
        success: false,
        message: 'Permit not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Permit deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting permit:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting permit',
      error: error.message
    });
  }
};

// Get expiring permits (within next 30 days)
exports.getExpiringPermits = async (req, res) => {
  try {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    
    const expiringPermits = await Permit.find({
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
      count: expiringPermits.length,
      data: expiringPermits
    });
  } catch (error) {
    console.error('Error fetching expiring permits:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching expiring permits',
      error: error.message
    });
  }
};

// Get expired permits
exports.getExpiredPermits = async (req, res) => {
  try {
    const today = new Date();
    
    const expiredPermits = await Permit.find({
      userId: req.user.id,
      expiryDate: { $lt: today }
    })
    .populate('carId', 'name model year')
    .sort({ expiryDate: -1 });
    
    res.status(200).json({
      success: true,
      count: expiredPermits.length,
      data: expiredPermits
    });
  } catch (error) {
    console.error('Error fetching expired permits:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching expired permits',
      error: error.message
    });
  }
};

// Get active permits
exports.getActivePermits = async (req, res) => {
  try {
    const today = new Date();
    
    const activePermits = await Permit.find({
      userId: req.user.id,
      startDate: { $lte: today },
      expiryDate: { $gte: today }
    })
    .populate('carId', 'name model year')
    .sort({ expiryDate: 1 });
    
    res.status(200).json({
      success: true,
      count: activePermits.length,
      data: activePermits
    });
  } catch (error) {
    console.error('Error fetching active permits:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching active permits',
      error: error.message
    });
  }
};