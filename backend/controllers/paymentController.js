const Payment = require("../models/Payment");
const Car = require("../models/Car");
const Driver = require("../models/Driver");
const mongoose = require("mongoose");

// @desc    Add a new payment
// @route   POST /api/payments
// @access  Public
exports.addPayment = async (req, res) => {
  try {
    const {
      assignedCar,
      assignedDriver,
      date,
      amountReceived,
      remarks,
      paymentMode,
    } = req.body;

    console.log("req.body=====>",req.body);
    
    // Validate required fields
    if (!assignedCar || !assignedDriver || !amountReceived || !paymentMode) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide assignedCar, assignedDriver, amountReceived , paymentMode",
      });
    }

    // Validate car exists
    const car = await Car.findById(assignedCar);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found",
      });
    }

    // Validate driver exists
    const driver = await Driver.findById(assignedDriver);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    // Create payment
    const payment = new Payment({
      assignedCar,
      assignedDriver,
      date: date || Date.now(),
      amountReceived,
      paymentMode: paymentMode || "Cash",
      remarks: remarks || "",
      paymentMode
    });

    await payment.save();

    res.status(201).json({
      success: true,
      message: "Payment added successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Error in addPayment:", error);
    res.status(500).json({
      success: false,
      message: "Error adding payment",
      error: error.message,
    });
  }
};

// @desc    Get all payments with optional filters
// @route   GET /api/payments?driverId=xxx&carId=xxx&startDate=xxx&endDate=xxx&paymentMode=xxx
// @access  Public
exports.getAllPayments = async (req, res) => {
  try {
    const {
      driverId,
      carId,
      endDate,
      paymentMode,
      page = 1,
      limit = 5,
    } = req.query;

    // Build filter object
    const filter = {};

    if (driverId) filter.assignedDriver = driverId;
    if (carId) filter.assignedCar = carId;
    if (paymentMode) filter.paymentMode = paymentMode;

    // Date range filter
    if (endDate) {
      filter.date = {};
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const total = await Payment.countDocuments(filter);

    // Get payments
    const payments = await Payment.find(filter)
      .populate("assignedCar", "regoNumber")
      .populate("assignedDriver", "driverName")
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: payments.length,
      total: total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: payments,
    });
  } catch (error) {
    console.error("Error in getAllPayments:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching payments",
      error: error.message,
    });
  }
};

// @desc    Get payment by ID
// @route   GET /api/payments/:id
// @access  Public
exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      // .populate("car")
      // .populate("driver");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    console.error("Error in getPaymentById:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching payment",
      error: error.message,
    });
  }
};

// @desc    Update payment
// @route   PUT /api/payments/:id
// @access  Public
exports.updatePayment = async (req, res) => {
  try {
    const {
      assignedCar,
      assignedDriver,
      date,
      amountReceived,
      remarks,
      paymentMode,
    } = req.body;

    // Check if payment exists
    const existingPayment = await Payment.findById(req.params.id);
    if (!existingPayment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Build update object
    const updateData = {};
    if (assignedCar) {
      const car = await Car.findById(assignedCar);
      if (!car) {
        return res
          .status(404)
          .json({ success: false, message: "Car not found" });
      }
      updateData.car = assignedCar;
    }
    if (assignedDriver) {
      const driver = await Driver.findById(assignedDriver);
      if (!driver) {
        return res
          .status(404)
          .json({ success: false, message: "Driver not found" });
      }
      updateData.driver = assignedDriver;
    }

    // Update payment
    const payment = await Payment.findByIdAndUpdate(req.params.id, {
      assignedCar,
      assignedDriver,
      date: date || Date.now(),
      amountReceived,
      paymentMode: paymentMode || "Cash",
      remarks: remarks || "",
      paymentMode
    }, {
      new: true,
      runValidators: true,
    }).populate("assignedCar assignedDriver");

    res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Error in updatePayment:", error);
    res.status(500).json({
      success: false,
      message: "Error updating payment",
      error: error.message,
    });
  }
};

// @desc    Delete payment
// @route   DELETE /api/payments/:id
// @access  Public
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment deleted successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Error in deletePayment:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting payment",
      error: error.message,
    });
  }
};

// @desc    Get payment summary for a driver
// @route   GET /api/payments/driver/:driverId/summary
// @access  Public
exports.getDriverPaymentSummary = async (req, res) => {
  try {
    const { driverId } = req.params;

    // Validate driver exists
    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    const summary = await Payment.aggregate([
      { $match: { driver: new mongoose.Types.ObjectId(driverId) } },
      {
        $group: {
          _id: "$driver",
          totalPaid: { $sum: "$paymentAmount" },
          totalPending: { $sum: "$pendingAmount" },
          paymentCount: { $sum: 1 },
        },
      },
    ]);

    const result = summary[0] || {
      totalPaid: 0,
      totalPending: 0,
      paymentCount: 0,
    };

    res.status(200).json({
      success: true,
      data: {
        driverId: driverId,
        driverName: driver.name,
        ...result,
      },
    });
  } catch (error) {
    console.error("Error in getDriverPaymentSummary:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching payment summary",
      error: error.message,
    });
  }
};

// @desc    Get all drivers for dropdown
// @route   GET /api/drivers
// @access  Public
exports.getAllDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find({ isActive: true }).select(
      "name phone email"
    );
    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
    });
  } catch (error) {
    console.error("Error in getAllDrivers:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching drivers",
      error: error.message,
    });
  }
};

// @desc    Get all cars for dropdown
// @route   GET /api/cars
// @access  Public
exports.getAllCars = async (req, res) => {
  try {
    const cars = await Car.find({ isActive: true }).select(
      "name model plateNumber registrationNumber"
    );
    res.status(200).json({
      success: true,
      count: cars.length,
      data: cars,
    });
  } catch (error) {
    console.error("Error in getAllCars:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching cars",
      error: error.message,
    });
  }
};

// @desc    Get weekly payments report
// @route   GET /api/payments/report/weekly
// @access  Public
exports.getWeeklyReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate
      ? new Date(startDate)
      : new Date(new Date().setDate(new Date().getDate() - 7));
    const end = endDate ? new Date(endDate) : new Date();

    const report = await Payment.aggregate([
      {
        $match: {
          date: { $gte: start, $lte: end },
        },
      },
      {
        $lookup: {
          from: "drivers",
          localField: "driver",
          foreignField: "_id",
          as: "driverInfo",
        },
      },
      {
        $unwind: "$driverInfo",
      },
      {
        $group: {
          _id: "$driver",
          driverName: { $first: "$driverInfo.name" },
          totalPaid: { $sum: "$paymentAmount" },
          totalPending: { $sum: "$pendingAmount" },
          paymentCount: { $sum: 1 },
          payments: { $push: "$$ROOT" },
        },
      },
      {
        $sort: { totalPaid: -1 },
      },
    ]);

    res.status(200).json({
      success: true,
      startDate: start,
      endDate: end,
      data: report,
    });
  } catch (error) {
    console.error("Error in getWeeklyReport:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching weekly report",
      error: error.message,
    });
  }
};
