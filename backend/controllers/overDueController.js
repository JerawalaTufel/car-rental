// controllers/paymentController.js
const Payment = require('../models/Payment');
const Driver = require('../models/Driver');
const Car = require('../models/Car');

const calculateDriverOverdue = async (driver) => {
  try {
    const today = new Date();
    const startDate = new Date(driver.startDate);
    const perDayAmount = driver.perDayAmount;
    const carId = driver.assignedCar?._id;
    
    // Reset time to avoid timezone issues
    today.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);
    
    // Calculate days since start date
    const timeDiff = today.getTime() - startDate.getTime();
    const daysSinceStart = Math.max(0, Math.floor(timeDiff / (1000 * 3600 * 24)));
    
    // Find all payments for this driver AND this specific car
    const paymentFilter = { 
      assignedDriver: driver._id 
    };
    
    // Only add car filter if driver has an assigned car
    if (carId) {
      paymentFilter.assignedCar = carId;
    } else {
      // If no car assigned, only get payments with no car assigned
      paymentFilter.assignedCar = { $exists: false };
    }
    
    const payments = await Payment.find(paymentFilter).sort({ date: -1 });
    
    // Calculate total amount received for this driver for THIS specific car
    const totalReceived = payments.reduce((sum, payment) => sum + payment.amountReceived, 0);
    
    // Calculate expected amount
    const expectedAmount = daysSinceStart * perDayAmount;
    
    // Calculate overdue
    let overdueAmount = Math.max(0, expectedAmount - totalReceived);
    
    // Get last payment date for THIS specific car
    let lastPaymentDate = null;
    let overdueDays = 0;
    
    if (payments.length > 0) {
      lastPaymentDate = payments[0].date;
      const lastPaymentDateObj = new Date(lastPaymentDate);
      lastPaymentDateObj.setHours(0, 0, 0, 0);
      overdueDays = Math.floor((today - lastPaymentDateObj) / (1000 * 3600 * 24));
    } else {
      // No payments made yet for this car-driver combination
      overdueDays = daysSinceStart;
    }
    
    return {
      overdueAmount: parseFloat(overdueAmount.toFixed(2)),
      overdueDays,
      lastPaymentDate: lastPaymentDate,
      status: overdueAmount > 0 ? 'Unpaid' : 'Paid'
    };
  } catch (error) {
    console.error(`Error calculating overdue for driver ${driver._id}:`, error);
    return {
      overdueAmount: 0,
      overdueDays: 0,
      lastPaymentDate: null,
      status: 'Paid'
    };
  }
};

// Get simplified investment summary
exports.getRentOverdueList = async (req, res) => {
  try {
    // Get query parameters
    const { 
      startDate, 
      endDate, 
      driverId, 
      page = 1, 
      limit = 10 
    } = req.query;
    
    const filter = { status: 'Active' };
    
    // Apply date filters
    if (startDate) {
      filter.startDate = { $gte: new Date(startDate) };
    }
    if (endDate) {
      if (!filter.startDate) filter.startDate = {};
      filter.startDate.$lte = new Date(endDate);
    }
    
    // Apply driver filter if provided
    if (driverId) {
      filter._id = driverId;
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    const total = await Driver.countDocuments(filter);
    
    // Get drivers with pagination
    const drivers = await Driver.find(filter)
      .populate('assignedCar', 'carName carNumber')
      .sort({ driverName: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Calculate overdue for each driver
    const driversWithOverdue = await Promise.all(
      drivers.map(async (driver) => {
        const overdueData = await calculateDriverOverdue(driver);
        
        // Format the last payment date for display
        let formattedLastPayment = 'No payments yet';
        let dueSinceText = 'No payments yet';
        
        if (overdueData.lastPaymentDate) {
          const lastPaymentDate = new Date(overdueData.lastPaymentDate);
          formattedLastPayment = lastPaymentDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
          dueSinceText = `Last paid: ${formattedLastPayment}`;
        } else if (overdueData.overdueDays > 0) {
          dueSinceText = `${overdueData.overdueDays} days overdue`;
        }
        
        return {
          carName: driver.assignedCar?.carName || 'Not Assigned',
          driverName: driver.driverName,
          dueSince: dueSinceText,
          lastPaymentDate: overdueData.lastPaymentDate,
          formattedLastPayment: formattedLastPayment,
          overdueAmount: overdueData.overdueAmount,
          status: overdueData.status,
          overdueDays: overdueData.overdueDays,
          driverId: driver._id,
          carId: driver.assignedCar?._id || null
        };
      })
    );
    
    // Filter to show only unpaid drivers
    const unpaidDrivers = driversWithOverdue.filter(driver => driver.status === 'Unpaid');
    
    // Calculate summary statistics for unpaid drivers
    const totalOverdueAmount = unpaidDrivers.reduce((sum, driver) => sum + driver.overdueAmount, 0);
    const totalOverdueDays = unpaidDrivers.reduce((sum, driver) => sum + driver.overdueDays, 0);
    
    res.status(200).json({
      success: true,
      message: 'Rent overdue list retrieved successfully',
      count: unpaidDrivers.length,
      total: total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      summary: {
        totalOverdueDrivers: unpaidDrivers.length,
        totalOverdueAmount: parseFloat(totalOverdueAmount.toFixed(2)),
        averageOverdueDays: unpaidDrivers.length > 0 
          ? parseFloat((totalOverdueDays / unpaidDrivers.length).toFixed(1)) 
          : 0
      },
      data: unpaidDrivers,
      filtersApplied: {
        driverId: driverId || 'All drivers',
        startDate: startDate || 'Not applied',
        endDate: endDate || 'Not applied'
      }
    });
    
  } catch (error) {
    console.error('Error getting rent overdue list:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve rent overdue list',
      error: error.message
    });
  }
};

// Get payment history with overdue tracking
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
      .populate('driver', 'driverName phone assignedCar weeklyRent')
      .populate('car', 'carName carName')
      .sort({ date: -1 });
    
    // Format response
    const formattedPayments = payments.map(payment => ({
      _id: payment._id,
      carName: payment.car?.carName || 'N/A',
      driverName: payment.driver?.driverName || 'N/A',
      driverPhone: payment.driver?.phone || 'N/A',
      date: payment.date,
      paymentAmount: payment.paymentAmount,
      pendingAmount: payment.pendingAmount,
      paymentMode: payment.paymentMode,
      remarks: payment.remarks,
      weeklyRent: payment.driver?.weeklyRent || 0,
      status: payment.pendingAmount > 0 ? 'Partial' : 'PAID'
    }));
    
    res.status(200).json({
      success: true,
      count: formattedPayments.length,
      data: formattedPayments
    });
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment history',
      error: error.message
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
        message: 'Please provide driverId, paymentAmount, and paymentMode'
      });
    }
    
    // Get driver details
    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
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
        message: 'Car not found. Please assign a car to the driver or provide carId'
      });
    }
    
    // Calculate current overdue
    const overdueInfo = await calculateOverdueAmount(driver);
    const pendingAmount = Math.max(0, overdueInfo.overdueAmount - paymentAmount);
    
    // Create payment record
    const payment = new Payment({
      car: car._id,
      driver: driver._id,
      date: new Date(),
      paymentAmount,
      pendingAmount,
      paymentMode,
      remarks: remarks || `Payment of $${paymentAmount}`
    });
    
    await payment.save();
    
    // Update driver's last payment date and total collected
    driver.lastPayment = new Date();
    driver.totalCollected = (driver.totalCollected || 0) + paymentAmount;
    driver.periodsDues = Math.floor(pendingAmount / driver.weeklyRent);
    await driver.save();
    
    await payment.populate('driver', 'driverName phone');
    await payment.populate('car', 'carName carName');
    
    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: {
        payment,
        overdueInfo: {
          previousOverdue: overdueInfo.overdueAmount,
          amountPaid: paymentAmount,
          remainingOverdue: pendingAmount,
          nextDueDate: overdueInfo.nextDueDate
        }
      }
    });
  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({
      success: false,
      message: 'Error recording payment',
      error: error.message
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
        message: 'Driver not found'
      });
    }
    
    // Get all payments
    const payments = await Payment.find({ driver: driverId })
      .populate('car', 'carName')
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
      averagePayment: payments.length > 0 
        ? overdueInfo.totalPaid / payments.length 
        : 0,
      paymentsByMode: {
        Cash: payments.filter(p => p.paymentMode === 'Cash').length,
        Bank: payments.filter(p => p.paymentMode === 'Bank').length,
        UPI: payments.filter(p => p.paymentMode === 'UPI').length
      }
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
          status: driver.status
        },
        statistics: paymentStats,
        recentPayments: payments.slice(0, 10)
      }
    });
  } catch (error) {
    console.error('Error fetching driver payment summary:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching driver payment summary',
      error: error.message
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
        message: 'Payment not found'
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
        driver.totalCollected = driver.totalCollected - oldAmount + paymentAmount;
        await driver.save();
      }
    }
    
    await payment.populate('driver', 'driverName phone');
    await payment.populate('car', 'carName');
    
    res.status(200).json({
      success: true,
      message: 'Payment updated successfully',
      data: payment
    });
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating payment',
      error: error.message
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
        message: 'Payment not found'
      });
    }
    
    // Update driver's totalCollected
    const driver = await Driver.findById(payment.driver);
    if (driver) {
      driver.totalCollected = Math.max(0, driver.totalCollected - payment.paymentAmount);
      await driver.save();
    }
    
    await payment.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Payment deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting payment',
      error: error.message
    });
  }
};

// Get overdue alerts (drivers with overdue > certain threshold)
exports.getOverdueAlerts = async (req, res) => {
  try {
    const { threshold = 2 } = req.query; // Default: 2 weeks overdue
    
    const drivers = await Driver.find({ status: 'Active' });
    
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
          severity: overdueInfo.weeksOverdue >= 4 ? 'High' : 'Medium'
        });
      }
    }
    
    // Sort by severity and weeks overdue
    alerts.sort((a, b) => b.weeksOverdue - a.weeksOverdue);
    
    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    console.error('Error fetching overdue alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching overdue alerts',
      error: error.message
    });
  }
};
