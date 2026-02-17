// controllers/maintenanceController.js
const Maintenance = require('../models/Maintenance');
const Car = require('../models/Car');

// Get all maintenance records for the logged-in user
exports.getAllMaintenance = async (req, res) => {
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
    const total = await Maintenance.countDocuments(filter);

    // Get maintenance with pagination
    const maintenance = await Maintenance.find(filter)
      .populate('assignedCar', 'regoNumber')
      .populate('driverName', 'driverName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: maintenance.length,
      total: total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: maintenance
    });
  } catch (error) {
    console.error('Error fetching maintenance records:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maintenance records',
      error: error.message
    });
  }
};

// Get maintenance records by car ID
exports.getMaintenanceByCar = async (req, res) => {
  try {
    const maintenanceRecords = await Maintenance.find({ 
      carId: req.params.carId,
      userId: req.user.id 
    })
    .populate('carId', 'name model year')
    .sort({ date: -1 });
    
    res.status(200).json({
      success: true,
      count: maintenanceRecords.length,
      data: maintenanceRecords
    });
  } catch (error) {
    console.error('Error fetching maintenance records:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maintenance records',
      error: error.message
    });
  }
};

// Get a single maintenance record by ID
exports.getMaintenanceById = async (req, res) => {
  try {
    const maintenance = await Maintenance.findById(req.params.id);
    
    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance record not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: maintenance
    });
  } catch (error) {
    console.error('Error fetching maintenance record:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maintenance record',
      error: error.message
    });
  }
};

// Create a new maintenance record
exports.createMaintenance = async (req, res) => {
  try {
    const { assignedCar, serviceType, date, amount, workshopName, notes,driverName } = req.body;
    
    // Validate required fields
    if (!assignedCar || !serviceType || !date || !amount) {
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
    
    const maintenance = new Maintenance({
      assignedCar,
      driverName,
      serviceType,
      date,
      amount,
      workshopName,
      notes,
    });
    
    await maintenance.save();
    await maintenance.populate('assignedCar', 'regoNumber');
    
    res.status(201).json({
      success: true,
      message: 'Maintenance record created successfully',
      data: maintenance
    });
  } catch (error) {
    console.error('Error creating maintenance record:', error);
    
    res.status(500).json({
      success: false,
      message: 'Error creating maintenance record',
      error: error.message
    });
  }
};

// Update a maintenance record
exports.updateMaintenance = async (req, res) => {
  try {
    const { assignedCar, serviceType, date, amount, workshopName, notes,driverName } = req.body;
    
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
    
    const maintenance = await Maintenance.findOneAndUpdate(
      { _id: req.params.id },
      { assignedCar, serviceType, date, amount, workshopName, notes,driverName },
      { new: true, runValidators: true }
    ).populate('assignedCar', 'regoNumber');
    
    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance record not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Maintenance record updated successfully',
      data: maintenance
    });
  } catch (error) {
    console.error('Error updating maintenance record:', error);
    
    res.status(500).json({
      success: false,
      message: 'Error updating maintenance record',
      error: error.message
    });
  }
};

// Delete a maintenance record
exports.deleteMaintenance = async (req, res) => {
  try {
    const maintenance = await Maintenance.findOneAndDelete({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    
    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance record not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Maintenance record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting maintenance record:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting maintenance record',
      error: error.message
    });
  }
};

// Get maintenance records by service type
exports.getMaintenanceByServiceType = async (req, res) => {
  try {
    const { serviceType } = req.params;
    
    const maintenanceRecords = await Maintenance.find({
      userId: req.user.id,
      serviceType: new RegExp(serviceType, 'i') // Case-insensitive search
    })
    .populate('carId', 'name model year')
    .sort({ date: -1 });
    
    res.status(200).json({
      success: true,
      count: maintenanceRecords.length,
      data: maintenanceRecords
    });
  } catch (error) {
    console.error('Error fetching maintenance records by service type:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maintenance records',
      error: error.message
    });
  }
};

// Get maintenance records by date range
exports.getMaintenanceByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide startDate and endDate'
      });
    }
    
    const maintenanceRecords = await Maintenance.find({
      userId: req.user.id,
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    })
    .populate('carId', 'name model year')
    .sort({ date: -1 });
    
    res.status(200).json({
      success: true,
      count: maintenanceRecords.length,
      data: maintenanceRecords
    });
  } catch (error) {
    console.error('Error fetching maintenance records by date range:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maintenance records',
      error: error.message
    });
  }
};

// Get recent maintenance records (last 30 days)
exports.getRecentMaintenance = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentMaintenance = await Maintenance.find({
      userId: req.user.id,
      date: { $gte: thirtyDaysAgo }
    })
    .populate('carId', 'name model year')
    .sort({ date: -1 });
    
    res.status(200).json({
      success: true,
      count: recentMaintenance.length,
      data: recentMaintenance
    });
  } catch (error) {
    console.error('Error fetching recent maintenance records:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent maintenance records',
      error: error.message
    });
  }
};

// Get maintenance summary (total spent, count by service type)
exports.getMaintenanceSummary = async (req, res) => {
  try {
    const { carId } = req.query;
    
    const matchQuery = { userId: req.user.id };
    if (carId) {
      matchQuery.carId = mongoose.Types.ObjectId(carId);
    }
    
    const summary = await Maintenance.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$serviceType',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          averageAmount: { $avg: '$amount' }
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    const totalSpent = summary.reduce((acc, item) => acc + item.totalAmount, 0);
    const totalRecords = summary.reduce((acc, item) => acc + item.count, 0);
    
    res.status(200).json({
      success: true,
      data: {
        summary,
        totalSpent,
        totalRecords
      }
    });
  } catch (error) {
    console.error('Error fetching maintenance summary:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching maintenance summary',
      error: error.message
    });
  }
};
