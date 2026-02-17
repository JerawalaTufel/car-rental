const CarAllocation = require("../models/CarAllocation");
const OverDue = require('../models/OverDue'); // Adjust path as needed

exports.createCarAllocation = async (req, res) => {
  try {
    const {
      assignedDriver,
      startDate,
      endDate,
      assignedCar,
      weeklyRent,
      notes,
      rentDay,
      status,
    } = req.body;

    const today = new Date();

    /* 🔹 STEP 1: Close ALL existing active allocations */
    await CarAllocation.updateMany(
      {
        assignedDriver,
        assignedCar,
        endDate: { $gte: today }, // still active or future
      },
      {
        $set: {
          endDate: today
        },
      }
    );

    // Calculate perDayAmount (weeklyRent / 7)
    const perDayAmount = weeklyRent / 7;

    // Parse dates and calculate totalDays
    const start = new Date(startDate);
    const end = endDate 
      ? new Date(endDate) 
      : new Date(new Date(start).setFullYear(start.getFullYear() + 1));

    // Calculate difference in days
    const timeDifference = end.getTime() - start.getTime();
    const totalDays = Math.ceil(timeDifference / (1000 * 3600 * 24));

    // Calculate totalAmount
    const totalAmount = perDayAmount * totalDays;

    // Create new car allocation
    const driver = await CarAllocation.create({
      assignedDriver,
      startDate,
      endDate: endDate 
        ? endDate 
        : new Date(new Date(start).setFullYear(start.getFullYear() + 1)),
      assignedCar,
      weeklyRent,
      perDayAmount,
      totalDays,
      totalAmount,
      notes,
      rentDay,
      status: status || "Active",
    });

    // Calculate and create overdue records
    await createOverdueRecords({
      assignedCar,
      assignedDriver,
      startDate: start,
      endDate: end,
      rentDay,
      weeklyRent
    });

    res.status(201).json({
      success: true,
      message: "Car Allocation created successfully",
      driver,
    });
  } catch (error) {
    console.error("Error creating car allocation:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Helper function to create overdue records
const createOverdueRecords = async ({
  assignedCar,
  assignedDriver,
  startDate,
  endDate,
  rentDay,
  weeklyRent
}) => {
  try {

    // Map day names to numbers (0 = Sunday, 1 = Monday, etc.)
    const dayMap = {
      'Sunday': 0,
      'Monday': 1,
      'Tuesday': 2,
      'Wednesday': 3,
      'Thursday': 4,
      'Friday': 5,
      'Saturday': 6
    };

    const targetDay = dayMap[rentDay];
    if (targetDay === undefined) {
      throw new Error('Invalid rentDay provided');
    }

    // Find the first rent day occurrence
    let currentDate = new Date(startDate);
    
    // Move to the first occurrence of rentDay
    while (currentDate.getDay() !== targetDay) {
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // If the first occurrence is the same as start date, move to next week
    if (currentDate.getTime() === startDate.getTime()) {
      currentDate.setDate(currentDate.getDate() + 7);
    }

    const overdueRecords = [];
    let weekCount = 1;

    // Generate overdue records for each week until endDate
    while (currentDate <= endDate) {
      const overdueRecord = {
        assignedCar,
        assignedDriver,
        dueSince: new Date(currentDate),
        overDueAmount: weeklyRent * weekCount
      };

      overdueRecords.push(overdueRecord);

      // Move to next week
      currentDate.setDate(currentDate.getDate() + 7);
      weekCount++;
    }

    // Insert all overdue records
    if (overdueRecords.length > 0) {
      await OverDue.insertMany(overdueRecords);
      console.log(`Created ${overdueRecords.length} overdue records`);
    }

    return overdueRecords;
  } catch (error) {
    console.error('Error creating overdue records:', error);
    throw error;
  }
};

exports.getAllCarAllocation = async (req, res) => {
  try {
    const { driverId, carId, page = 1, limit = 5 } = req.query;
    let filter = {};

    if (driverId) {
      filter.assignedDriver = driverId;
    }

    if (carId) {
      filter.assignedCar = carId;
    }

    const skip = (page - 1) * limit;
    const total = await CarAllocation.countDocuments(filter);

    // Get maintenance with pagination
    const CarAllocationDetails = await CarAllocation.find(filter)
      .populate("assignedCar", "regoNumber")
      .populate("assignedDriver", "driverName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: CarAllocationDetails.length,
      total: total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: CarAllocationDetails,
    });
  } catch (error) {
    console.error("Error fetching CarAllocation records:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching CarAllocation records",
      error: error.message,
    });
  }
};
