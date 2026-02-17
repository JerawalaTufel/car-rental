// controllers/paymentController.js
const Payment = require("../models/Payment");
const Driver = require("../models/Driver");
const Car = require("../models/Car");
const OverDue = require('../models/OverDue'); // Adjust path as needed

// Get payment history with overdue tracking
const RENT_DAY_MAP = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

const emptyPaidResult = () => ({
  completedWeeks: 0,
  expectedAmount: 0,
  overdueAmount: 0,
  overdueWeeks: 0,
  lastPaymentDate: null,
  status: "Paid",
});

// exports.getRentOverdueList = async (req, res) => {
//   try {
//     const { startDate, endDate, driverId, page = 1, limit = 10 } = req.query;

//     // Build query filter
//     const filter = {};

//     // Filter by driver if provided
//     if (driverId) {
//       filter.assignedDriver = driverId;
//     }

//     // Filter by date range if provided
//     if (startDate || endDate) {
//       filter.dueSince = {};
//       if (startDate) {
//         filter.dueSince.$gte = new Date(startDate);
//       }
//       if (endDate) {
//         filter.dueSince.$lte = new Date(endDate);
//       }
//     }

//     // Get current date
//     const currentDate = new Date();
//     currentDate.setHours(0, 0, 0, 0); // Reset time to start of day

//     // Calculate pagination
//     const skip = (page - 1) * limit;

//     // Aggregate overdue records grouped by driver and car
//     const overdueList = await OverDue.aggregate([
//       {
//         $match: filter
//       },
//       {
//         // Only consider records where dueSince is <= current date
//         $match: {
//           dueSince: { $lte: currentDate }
//         }
//       },
//       {
//         // Sort by dueSince to get records in order
//         $sort: { dueSince: 1 }
//       },
//       {
//         // Group by driver and car to get the latest overdue info
//         $group: {
//           _id: {
//             assignedDriver: "$assignedDriver",
//             assignedCar: "$assignedCar"
//           },
//           lastDueSince: { $last: "$dueSince" },
//           totalOverdueAmount: { $last: "$overDueAmount" },
//           recordCount: { $sum: 1 }
//         }
//       },
//       {
//         // Lookup driver details - FIX: Use _id.assignedDriver
//         $lookup: {
//           from: "drivers",
//           localField: "_id.assignedDriver",
//           foreignField: "_id",
//           as: "driverInfo"
//         }
//       },
//       {
//         // Lookup car details - FIX: Use _id.assignedCar
//         $lookup: {
//           from: "cars",
//           localField: "_id.assignedCar",
//           foreignField: "_id",
//           as: "carInfo"
//         }
//       },
//       {
//         $unwind: {
//           path: "$driverInfo",
//           preserveNullAndEmptyArrays: true
//         }
//       },
//       {
//         $unwind: {
//           path: "$carInfo",
//           preserveNullAndEmptyArrays: true
//         }
//       },
//       {
//         // Project the final structure
//         $project: {
//           _id: 0,
//           assignedDriver: "$_id.assignedDriver",
//           assignedCar: "$_id.assignedCar",
//           driverName: "$driverInfo.driverName",
//           registrationNumber: "$carInfo.regoNumber",
//           dueSince: "$lastDueSince",
//           overDueAmount: "$totalOverdueAmount",
//           weeksOverdue: "$recordCount",
//           status: {
//             $cond: {
//               if: { $gt: ["$totalOverdueAmount", 0] },
//               then: "Unpaid",
//               else: "Paid"
//             }
//           }
//         }
//       },
//       {
//         $sort: { dueSince: -1 }
//       },
//       {
//         $facet: {
//           metadata: [
//             { $count: "total" },
//             { 
//               $addFields: { 
//                 page: parseInt(page), 
//                 limit: parseInt(limit),
//                 totalPages: { 
//                   $ceil: { 
//                     $divide: ["$total", parseInt(limit)] 
//                   } 
//                 }
//               } 
//             }
//           ],
//           data: [
//             { $skip: skip },
//             { $limit: parseInt(limit) }
//           ]
//         }
//       }
//     ]);

//     const result = {
//       success: true,
//       data: overdueList[0].data,
//       pagination: overdueList[0].metadata[0] || { 
//         total: 0, 
//         page: parseInt(page), 
//         limit: parseInt(limit),
//         totalPages: 0 
//       }
//     };

//     res.status(200).json(result);

//   } catch (error) {
//     console.error("Error fetching rent overdue list:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//       error: error.message,
//     });
//   }
// };


exports.getRentOverdueList = async (req, res) => {
  try {
    const { startDate, endDate, driverId, page = 1, limit = 10 } = req.query;

    // Build query filter
    const filter = {};

    // Filter by driver if provided
    if (driverId) {
      filter.assignedDriver = driverId;
    }

    // Filter by date range if provided
    if (startDate || endDate) {
      filter.dueSince = {};
      if (startDate) {
        filter.dueSince.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.dueSince.$lte = new Date(endDate);
      }
    }

    // Get current date
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0); // Reset time to start of day

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Aggregate overdue records grouped by driver and car
    const overdueList = await OverDue.aggregate([
      {
        $match: filter
      },
      {
        // Only consider records where dueSince is <= current date
        $match: {
          dueSince: { $lte: currentDate }
        }
      },
      {
        // Sort by dueSince to get records in order
        $sort: { dueSince: 1 }
      },
      {
        // Group by driver and car to get the latest overdue info
        $group: {
          _id: {
            assignedDriver: "$assignedDriver",
            assignedCar: "$assignedCar"
          },
          lastDueSince: { $last: "$dueSince" },
          totalOverdueAmount: { $last: "$overDueAmount" }, // Changed back to $last
          recordCount: { $sum: 1 }
        }
      },
      {
        // Lookup payments for this driver and car combination
        $lookup: {
          from: "payments",
          let: { 
            driverId: "$_id.assignedDriver", 
            carId: "$_id.assignedCar" 
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$assignedDriver", "$$driverId"] },
                    { $eq: ["$assignedCar", "$$carId"] }
                  ]
                }
              }
            },
            {
              $group: {
                _id: null,
                totalPaid: { $sum: "$amountReceived" }
              }
            }
          ],
          as: "paymentInfo"
        }
      },
      {
        // Lookup driver details
        $lookup: {
          from: "drivers",
          localField: "_id.assignedDriver",
          foreignField: "_id",
          as: "driverInfo"
        }
      },
      {
        // Lookup car details
        $lookup: {
          from: "cars",
          localField: "_id.assignedCar",
          foreignField: "_id",
          as: "carInfo"
        }
      },
      {
        $unwind: {
          path: "$driverInfo",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $unwind: {
          path: "$carInfo",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        // Add field to calculate total payments
        $addFields: {
          totalPaid: {
            $ifNull: [
              { $arrayElemAt: ["$paymentInfo.totalPaid", 0] },
              0
            ]
          }
        }
      },
      {
        // Project the final structure
        $project: {
          _id: 0,
          assignedDriver: "$_id.assignedDriver",
          assignedCar: "$_id.assignedCar",
          driverName: "$driverInfo.driverName",
          registrationNumber: "$carInfo.regoNumber",
          dueSince: "$lastDueSince",
          totalOverdueAmount: "$totalOverdueAmount",
          totalPaid: "$totalPaid",
          overDueAmount: {
            $subtract: ["$totalOverdueAmount", "$totalPaid"]
          },
          weeksOverdue: "$recordCount",
          status: {
            $cond: {
              if: { 
                $gt: [
                  { $subtract: ["$totalOverdueAmount", "$totalPaid"] }, 
                  0
                ] 
              },
              then: "Unpaid",
              else: "Paid"
            }
          }
        }
      },
      {
        $sort: { dueSince: -1 }
      },
      {
        $facet: {
          metadata: [
            { $count: "total" },
            { 
              $addFields: { 
                pageValue: parseInt(page), 
                limitValue: parseInt(limit),
                totalPages: { 
                  $ceil: { 
                    $divide: ["$total", parseInt(limit)] 
                  } 
                }
              } 
            }
          ],
          data: [
            { $skip: skip },
            { $limit: parseInt(limit) }
          ]
        }
      }
    ]);

    const { total, pageValue, limitValue, totalPages } = overdueList[0].metadata[0];

    const result = {
      success: true,
      data: overdueList[0].data,
      total,
      currentPage: pageValue,
      limit: limitValue,
      totalPages
    };

    res.status(200).json(result);

  } catch (error) {
    console.error("Error fetching rent overdue list:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.getPaymentHistory = async (req, res) => {
  try {
    const { driverId, carId, startDate, endDate, paymentMode } = req.query;

    // Build query
    const query = {};
    if (driverId) query.driver = driverId;
    if (carId) query.car = carId;
    if (paymentMode) query.paymentMode = paymentMode;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Get payments
    const payments = await Payment.find(query)
      .populate("driver", "driverName phone assignedCar weeklyRent")
      .populate("car", "regoNumber")
      .sort({ date: -1 });

    // Format response
    const formattedPayments = payments.map((payment) => ({
      _id: payment._id,
      carName: payment.car?.regoNumber || "N/A",
      driverName: payment.driver?.driverName || "N/A",
      driverPhone: payment.driver?.phone || "N/A",
      date: payment.date,
      paymentAmount: payment.paymentAmount,
      pendingAmount: payment.pendingAmount,
      paymentMode: payment.paymentMode,
      remarks: payment.remarks,
      weeklyRent: payment.driver?.weeklyRent || 0,
      status: payment.pendingAmount > 0 ? "Partial" : "PAID",
    }));

    res.status(200).json({
      success: true,
      count: formattedPayments.length,
      data: formattedPayments,
    });
  } catch (error) {
    console.error("Error fetching payment history:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching payment history",
      error: error.message,
    });
  }
};

// Record a new payment
exports.recordPayment = async (req, res) => {
  try {
    const { driverId, carId, paymentAmount, paymentMode, remarks } = req.body;

    // Validate required fields
    if (!driverId || !paymentAmount || !paymentMode) {
      return res.status(400).json({
        success: false,
        message: "Please provide driverId, paymentAmount, and paymentMode",
      });
    }

    // Get driver details
    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    // Get car if carId provided, otherwise use driver's assigned car
    let car;
    if (carId) {
      car = await Car.findById(carId);
    } else if (driver.assignedCar) {
      car = await Car.findOne({ carName: driver.assignedCar });
    }

    if (!car) {
      return res.status(404).json({
        success: false,
        message:
          "Car not found. Please assign a car to the driver or provide carId",
      });
    }

    // Calculate current overdue
    const overdueInfo = await calculateOverdueAmount(driver);
    const pendingAmount = Math.max(
      0,
      overdueInfo.overdueAmount - paymentAmount
    );

    // Create payment record
    const payment = new Payment({
      car: car._id,
      driver: driver._id,
      date: new Date(),
      paymentAmount,
      pendingAmount,
      paymentMode,
      remarks: remarks || `Payment of $${paymentAmount}`,
    });

    await payment.save();

    // Update driver's last payment date and total collected
    driver.lastPayment = new Date();
    driver.totalCollected = (driver.totalCollected || 0) + paymentAmount;
    driver.periodsDues = Math.floor(pendingAmount / driver.weeklyRent);
    await driver.save();

    await payment.populate("driver", "driverName phone");
    await payment.populate("car", "regoNumber");

    res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      data: {
        payment,
        overdueInfo: {
          previousOverdue: overdueInfo.overdueAmount,
          amountPaid: paymentAmount,
          remainingOverdue: pendingAmount,
          nextDueDate: overdueInfo.nextDueDate,
        },
      },
    });
  } catch (error) {
    console.error("Error recording payment:", error);
    res.status(500).json({
      success: false,
      message: "Error recording payment",
      error: error.message,
    });
  }
};

// Get driver payment summary
exports.getDriverPaymentSummary = async (req, res) => {
  try {
    const { driverId } = req.params;

    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    // Get all payments
    const payments = await Payment.find({ driver: driverId })
      .populate("car", "regoNumber")
      .sort({ date: -1 });

    // Calculate overdue
    const overdueInfo = await calculateOverdueAmount(driver);

    // Payment statistics
    const paymentStats = {
      totalPayments: payments.length,
      totalPaid: overdueInfo.totalPaid,
      totalDue: overdueInfo.totalRentDue,
      overdueAmount: overdueInfo.overdueAmount,
      weeksOverdue: overdueInfo.weeksOverdue,
      lastPaymentDate: driver.lastPayment,
      nextDueDate: overdueInfo.nextDueDate,
      averagePayment:
        payments.length > 0 ? overdueInfo.totalPaid / payments.length : 0,
      paymentsByMode: {
        Cash: payments.filter((p) => p.paymentMode === "Cash").length,
        Bank: payments.filter((p) => p.paymentMode === "Bank").length,
        UPI: payments.filter((p) => p.paymentMode === "UPI").length,
      },
    };

    res.status(200).json({
      success: true,
      data: {
        driver: {
          _id: driver._id,
          driverName: driver.driverName,
          phone: driver.phone,
          assignedCar: driver.assignedCar,
          weeklyRent: driver.weeklyRent,
          rentDay: driver.rentDay,
          status: driver.status,
        },
        statistics: paymentStats,
        recentPayments: payments.slice(0, 10),
      },
    });
  } catch (error) {
    console.error("Error fetching driver payment summary:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching driver payment summary",
      error: error.message,
    });
  }
};

// Update payment
exports.updatePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentAmount, paymentMode, remarks } = req.body;

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Store old amount to update driver's totalCollected
    const oldAmount = payment.paymentAmount;

    // Update payment
    if (paymentAmount) payment.paymentAmount = paymentAmount;
    if (paymentMode) payment.paymentMode = paymentMode;
    if (remarks !== undefined) payment.remarks = remarks;

    await payment.save();

    // Update driver's totalCollected
    if (paymentAmount && paymentAmount !== oldAmount) {
      const driver = await Driver.findById(payment.driver);
      if (driver) {
        driver.totalCollected =
          driver.totalCollected - oldAmount + paymentAmount;
        await driver.save();
      }
    }

    await payment.populate("driver", "driverName phone");
    await payment.populate("car", "carName");

    res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Error updating payment:", error);
    res.status(500).json({
      success: false,
      message: "Error updating payment",
      error: error.message,
    });
  }
};

// Delete payment
exports.deletePayment = async (req, res) => {
  try {
    const { id } = req.params;

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Update driver's totalCollected
    const driver = await Driver.findById(payment.driver);
    if (driver) {
      driver.totalCollected = Math.max(
        0,
        driver.totalCollected - payment.paymentAmount
      );
      await driver.save();
    }

    await payment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Payment deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting payment:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting payment",
      error: error.message,
    });
  }
};

// Get overdue alerts (drivers with overdue > certain threshold)
exports.getOverdueAlerts = async (req, res) => {
  try {
    const { threshold = 2 } = req.query; // Default: 2 weeks overdue

    const drivers = await Driver.find({ status: "Active" });

    const alerts = [];

    for (const driver of drivers) {
      const overdueInfo = await calculateOverdueAmount(driver);

      if (overdueInfo.weeksOverdue >= threshold) {
        alerts.push({
          driverId: driver._id,
          driverName: driver.driverName,
          phone: driver.phone,
          carName: driver.assignedCar,
          overdueAmount: overdueInfo.overdueAmount,
          weeksOverdue: overdueInfo.weeksOverdue,
          dueSince: overdueInfo.dueSince,
          severity: overdueInfo.weeksOverdue >= 4 ? "High" : "Medium",
        });
      }
    }

    // Sort by severity and weeks overdue
    alerts.sort((a, b) => b.weeksOverdue - a.weeksOverdue);

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts,
    });
  } catch (error) {
    console.error("Error fetching overdue alerts:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching overdue alerts",
      error: error.message,
    });
  }
};
