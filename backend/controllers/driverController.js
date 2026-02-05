const Driver = require("../models/Driver");

// @desc    Get all drivers with filtering
// @route   GET /api/drivers
// @access  Public
exports.getAllDrivers = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 5 } = req.query;

    // Build filter object
    let filter = {};

    // Search filter (driver name or license number)
    if (search) {
      filter.$or = [
        { driverName: { $regex: search, $options: "i" } },
        { licenseNo: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    // Status filter
    if (status && status !== "All Statuses") {
      filter.status = status;
    }

    // Calculate pagination
    const skip = (page - 1) * parseInt(limit);

    // Get total count for pagination
    const total = await Driver.countDocuments(filter);

    // Get drivers with pagination
    const drivers = await Driver.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select("-__v")
      .populate("assignedCar", "regoNumber -_id"); // Populate only carName, exclude _id

    res.status(200).json({
      success: true,
      count: drivers.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: drivers,
    });
  } catch (error) {
    console.error("Error fetching drivers:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.getAllDriverName = async (req ,res) => {
  try {
    const drivers = await Driver.find()
      .select('driverName _id') // Explicitly select fields
      .lean();
    
      res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers
    });
  } catch (error) {
      console.error('Get getAllDriverName Error:', error);
      res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    }); 
  }
}

// @desc    Get single driver
// @route   GET /api/drivers/:id
// @access  Public
exports.getDriverById = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id).select("-__v");

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    res.status(200).json({
      success: true,
      data: driver,
    });
  } catch (error) {
    console.error("Error fetching driver:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc    Create new driver
// @route   POST /api/drivers
// @access  Public
exports.createDriver = async (req, res) => {
  try {
    const {
      driverName,
      phone,
      licenseNo,
      reference,
      startDate,
      endDate,
      assignedCar,
      weeklyRent,
      address,
      rentDay,
      status,
    } = req.body;

    console.log("req.body====>", req.body);

    // Check if driver with same license number already exists
    const existingDriver = await Driver.findOne({ licenseNo });
    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: "Driver with this license number already exists",
      });
    }

    // Calculate perDayAmount (weeklyRent / 7)
    const perDayAmount = weeklyRent / 7;

    // Parse dates and calculate totalDays
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date(new Date(start).setFullYear(start.getFullYear() + 1));
    
    // Calculate difference in days
    const timeDifference = end.getTime() - start.getTime();
    const totalDays = Math.ceil(timeDifference / (1000 * 3600 * 24)); // Convert ms to days
    
    // Calculate totalAmount
    const totalAmount = perDayAmount * totalDays;

    // Create new driver with calculated fields
    const driver = await Driver.create({
      driverName,
      phone,
      licenseNo,
      reference,
      startDate,
      endDate : new Date(new Date(start).setFullYear(start.getFullYear() + 1)),
      assignedCar,
      weeklyRent,
      perDayAmount,        // Calculated field
      totalDays,           // Calculated field
      totalAmount,         // Calculated field
      totalRemaining : totalAmount,
      totalCollected: 0,   // Initialize to 0
      periodsDues: 0,      // Initialize to 0
      address,
      rentDay,
      status: status || "Active",
    });

    res.status(201).json({
      success: true,
      message: "Driver created successfully",
      driver,
    });
  } catch (error) {
    console.error("Error creating driver:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc    Update driver
// @route   PUT /api/drivers/:id
// @access  Public
exports.updateDriver = async (req, res) => {
  try {
    const {
      driverName,
      phone,
      licenseNo,
      reference,
      startDate,
      endDate,
      assignedCar,
      weeklyRent,
      totalCollected,
      periodsDues,
      lastPayment,
      address,
      rentDay,
      status,
    } = req.body;

    // Check if driver exists
    let driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    // Check if license number is being changed and if it already exists
    if (licenseNo && licenseNo !== driver.licenseNo) {
      const existingDriver = await Driver.findOne({ licenseNo });
      if (existingDriver) {
        return res.status(400).json({
          success: false,
          message: "Driver with this license number already exists",
        });
      }
    }

        // Calculate perDayAmount (weeklyRent / 7)
    const perDayAmount = weeklyRent / 7;

    // Parse dates and calculate totalDays
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Calculate difference in days
    const timeDifference = end.getTime() - start.getTime();
    const totalDays = Math.ceil(timeDifference / (1000 * 3600 * 24)); // Convert ms to days
    
    // Calculate totalAmount
    const totalAmount = perDayAmount * totalDays;
    // Update driver
    driver = await Driver.findByIdAndUpdate(
      req.params.id,
      {
        driverName,
        phone,
        licenseNo,
        reference,
        startDate,
        endDate,
        assignedCar,
        weeklyRent,
        perDayAmount,        // Calculated field
        totalDays,           // Calculated field
        totalAmount,         // Calculated field
        totalRemaining : totalAmount,
        totalCollected,
        periodsDues,
        lastPayment,
        address,
        rentDay,
        status,
        updatedAt: Date.now(),
      },
      {
        new: true, // Return the updated document
        runValidators: true,
      }
    ).select("-__v");

    res.status(200).json({
      success: true,
      message: "Driver updated successfully",
      driver,
    });
  } catch (error) {
    console.error("Error updating driver:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc    Update payment information
// @route   PATCH /api/drivers/:id/payment
// @access  Public
exports.updatePayment = async (req, res) => {
  try {
    const { paymentAmount } = req.body;

    if (!paymentAmount || paymentAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid payment amount is required",
      });
    }

    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    // Update payment information
    driver.totalCollected += parseFloat(paymentAmount);
    driver.periodsDues = Math.max(
      0,
      driver.periodsDues - parseFloat(paymentAmount)
    );
    driver.lastPayment = Date.now();

    await driver.save();

    res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      driver,
    });
  } catch (error) {
    console.error("Error updating payment:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc    Delete driver
// @route   DELETE /api/drivers/:id
// @access  Public
exports.deleteDriver = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    await Driver.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Driver deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting driver:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};
