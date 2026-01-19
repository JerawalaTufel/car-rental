// controllers/investmentController.js
const Car = require('../models/Car');
const Payment = require('../models/Payment');
const Permit = require('../models/Permit');
const Maintenance = require('../models/Maintenance');
const Insurance = require('../models/Insurance'); 

// Get investment performance summary for all cars
const getInvestmentSummary = async (req, res) => {
    try {
        const {
        carId,
        page = 1,
        limit = 5,
        } = req.query;

        // Build filter object
        const query = {};
        if (carId) {
        query._id = carId;
        }
        const cars = await Car.find(query);

        let totalInvestment = 0;
        let totalIncome = 0;
        let vehiclePerformance = [];
        
        for (const car of cars) {
            const investmentData = await calculateInvestmentForCar(car._id);
            const incomeData = await calculateIncomeForCar(car._id);
            
            const netProfit = incomeData.totalIncome - investmentData.totalInvestment;
            const roi = investmentData.totalInvestment > 0 
                ? ((netProfit / investmentData.totalInvestment) * 100).toFixed(0)
                : 0;
            
            vehiclePerformance.push({
                carNumber: car.carNumber,
                carId: car._id,
                totalInvestment: investmentData.totalInvestment,
                totalIncome: incomeData.totalIncome,
                netProfit: netProfit,
                roi: parseInt(roi),
                profitLossStatus: netProfit >= 0 ? 'profit' : 'loss'
            });
            
            totalInvestment += investmentData.totalInvestment;
            totalIncome += incomeData.totalIncome;
        }
        
        const netProfit = totalIncome - totalInvestment;
        
        res.json({
            summary: {
                totalCars: cars.length,
                totalInvestment: totalInvestment,
                totalIncome: totalIncome,
                netProfit: netProfit
            },
            vehiclePerformance: vehiclePerformance,
            showingVehicles: vehiclePerformance.length
        });
        
    } catch (error) {
        console.error('Error getting investment summary:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Get detailed investment performance for a specific car
const getCarInvestmentDetail = async (req, res) => {
    try {
        const { carId } = req.params;
        
        const car = await Car.findById(carId);
        if (!car) {
            return res.status(404).json({ error: 'Car not found' });
        }
        
        const investmentData = await calculateInvestmentForCar(carId);
        const incomeData = await calculateIncomeForCar(carId);
        
        const netProfit = incomeData.totalIncome - investmentData.totalInvestment;
        const roi = investmentData.totalInvestment > 0 
            ? ((netProfit / investmentData.totalInvestment) * 100).toFixed(0)
            : 0;
        
        res.json({
            carInfo: {
                carNumber: car.carNumber,
                model: car.model,
                brand: car.brand,
                year: car.year,
                status: car.status
            },
            investmentBreakdown: {
                purchasePrice: investmentData.purchasePrice,
                totalPermits: investmentData.totalPermits,
                totalInsurance: investmentData.totalInsurance,
                totalMaintenance: investmentData.totalMaintenance,
                totalInvestment: investmentData.totalInvestment
            },
            income: {
                totalIncome: incomeData.totalIncome,
                paymentCount: incomeData.paymentCount
            },
            performance: {
                netProfit: netProfit,
                roi: parseInt(roi),
                profitLossStatus: netProfit >= 0 ? 'profit' : 'loss'
            },
            detailedBreakdown: {
                permits: investmentData.permits,
                insurance: investmentData.insurance,
                maintenance: investmentData.maintenance,
                payments: incomeData.payments
            }
        });
        
    } catch (error) {
        console.error('Error getting car investment detail:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Helper function to calculate investment for a car
const calculateInvestmentForCar = async (carId) => {
    try {
        // Get car purchase price
        const car = await Car.findById(carId);
        const purchasePrice = car.purchasePrice || 0;
        
        // Get all permits for this car
        const permits = await Permit.find({ assignedCar: carId });
        const totalPermits = permits.reduce((sum, permit) => sum + (permit.amount || 0), 0);
        
        // Get all insurance for this car
        const insuranceList = await Insurance.find({ assignedCar: carId });
        const totalInsurance = insuranceList.reduce((sum, ins) => sum + (ins.amount || 0), 0);
        
        // Get all maintenance for this car
        const maintenanceList = await Maintenance.find({ assignedCar: carId });
        const totalMaintenance = maintenanceList.reduce((sum, maint) => sum + (maint.amount || 0), 0);
        
        // Calculate total investment
        const totalInvestment = purchasePrice + totalPermits + totalInsurance + totalMaintenance;
        
        return {
            purchasePrice,
            totalPermits,
            totalInsurance,
            totalMaintenance,
            totalInvestment,
            permits: permits.map(p => ({
                startDate: p.startDate,
                expiryDate: p.expiryDate,
                amount: p.amount,
                notes: p.notes
            })),
            insurance: insuranceList.map(i => ({
                insuranceName: i.insuranceName,
                policyNo: i.policyNo,
                amount: i.amount,
                startDate: i.startDate,
                expiryDate: i.expiryDate
            })),
            maintenance: maintenanceList.map(m => ({
                serviceType: m.serviceType,
                date: m.date,
                amount: m.amount,
                workshopName: m.workshopName
            }))
        };
        
    } catch (error) {
        console.error('Error calculating investment:', error);
        throw error;
    }
};

// Helper function to calculate income for a car
const calculateIncomeForCar = async (carId) => {
    try {
        // Get all payments for this car
        const payments = await Payment.find({ assignedCar: carId });
        const totalIncome = payments.reduce((sum, payment) => sum + (payment.amountReceived || 0), 0);
        
        return {
            totalIncome,
            paymentCount: payments.length,
            payments: payments.map(p => ({
                date: p.date,
                amountReceived: p.amountReceived,
                paymentMode: p.paymentMode,
                remarks: p.remarks
            }))
        };
        
    } catch (error) {
        console.error('Error calculating income:', error);
        throw error;
    }
};

// Get investment performance with date range filter
const getInvestmentPerformanceWithFilter = async (req, res) => {
    try {
        const { startDate, endDate, carNumber } = req.query;
        
        let filter = {};
        let carFilter = {};
        
        if (carNumber && carNumber !== 'All Cars') {
            const car = await Car.findOne({ carNumber: carNumber });
            if (car) {
                filter.assignedCar = car._id;
                carFilter._id = car._id;
            }
        }
        
        if (startDate || endDate) {
            const dateFilter = {};
            if (startDate) dateFilter.$gte = new Date(startDate);
            if (endDate) dateFilter.$lte = new Date(endDate);
            
            // Apply date filter to payments
            filter.date = dateFilter;
        }
        
        const cars = carFilter._id ? await Car.find(carFilter) : await Car.find({});
        
        let totalInvestment = 0;
        let totalIncome = 0;
        let vehiclePerformance = [];
        
        for (const car of cars) {
            // Calculate investment with date filter if provided
            const investmentData = await calculateInvestmentForCar(car._id);
            
            // Calculate income with date filter
            let incomeFilter = { assignedCar: car._id };
            if (startDate || endDate) {
                const dateFilter = {};
                if (startDate) dateFilter.$gte = new Date(startDate);
                if (endDate) dateFilter.$lte = new Date(endDate);
                incomeFilter.date = dateFilter;
            }
            
            const payments = await Payment.find(incomeFilter);
            const carIncome = payments.reduce((sum, payment) => sum + (payment.amountReceived || 0), 0);
            
            const netProfit = carIncome - investmentData.totalInvestment;
            const roi = investmentData.totalInvestment > 0 
                ? ((netProfit / investmentData.totalInvestment) * 100).toFixed(0)
                : 0;
            
            vehiclePerformance.push({
                carNumber: car.carNumber,
                carId: car._id,
                totalInvestment: investmentData.totalInvestment,
                totalIncome: carIncome,
                netProfit: netProfit,
                roi: parseInt(roi),
                profitLossStatus: netProfit >= 0 ? 'profit' : 'loss'
            });
            
            totalInvestment += investmentData.totalInvestment;
            totalIncome += carIncome;
        }
        
        const netProfit = totalIncome - totalInvestment;
        
        res.json({
            summary: {
                totalCars: cars.length,
                totalInvestment: totalInvestment,
                totalIncome: totalIncome,
                netProfit: netProfit
            },
            vehiclePerformance: vehiclePerformance,
            showingVehicles: vehiclePerformance.length,
            filters: {
                startDate: startDate || null,
                endDate: endDate || null,
                carNumber: carNumber || 'All Cars'
            }
        });
        
    } catch (error) {
        console.error('Error getting filtered investment performance:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    getInvestmentSummary,
    getCarInvestmentDetail,
    getInvestmentPerformanceWithFilter
};