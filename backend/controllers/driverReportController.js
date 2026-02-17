const ExcelJS = require('exceljs');
const Driver = require('../models/Driver');
const Payment = require('../models/Payment');
const OverDue = require('../models/OverDue');
const CarAllocation = require('../models/CarAllocation');

exports.driverReport = async (req, res) => {
    try {
        const { driverId } = req.params;

        // Fetch driver details
        const driver = await Driver.findById(driverId);
        if (!driver) {
            return res.status(404).json({ message: 'Driver not found' });
        }

        // Fetch all payments for this driver
        const payments = await Payment.find({ assignedDriver: driverId })
            .populate('assignedCar')
            .sort({ date: -1 });
        
        // Fetch all overdue records for this driver - ONLY PAST DUES
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0); // Start of today
        
        const overdues = await OverDue.find({ 
            assignedDriver: driverId,
            dueSince: { $lt: currentDate } // Only get dues before today
        })
        .populate('assignedCar', 'regoNumber')
        .sort({ dueSince: 1 }); // Sort by oldest first
        
        if(!(overdues?.length > 0)) {
            return res.status(404).json({ message: 'report not Exist' });
        }

        // Create a new workbook
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Driver Report');

        // Set column widths
        worksheet.columns = [
            { width: 20 }, // Increased for Car Rego
            { width: 20 },
            { width: 18 },
            { width: 15 },
            { width: 20 },
            { width: 30 }
        ];

        // Add company header
        worksheet.mergeCells('A1:F1');
        const companyCell = worksheet.getCell('A1');
        companyCell.value = 'Aussi Rental Pty Ltd';
        companyCell.font = { size: 18, bold: true, color: { argb: 'FF0066CC' } };
        companyCell.alignment = { horizontal: 'center', vertical: 'middle' };
        worksheet.getRow(1).height = 30;

        // Add driver information
        worksheet.addRow([]);
        worksheet.mergeCells('A3:B3');
        worksheet.getCell('A3').value = 'Driver Report';
        worksheet.getCell('A3').font = { size: 14, bold: true };

        worksheet.addRow(['Driver Name:', driver.driverName]);
        worksheet.addRow(['Phone:', driver.phone]);
        worksheet.addRow(['License No:', driver.licenseNo]);
        
        // Show current car registration number
        const currentCarInfo = overdues[0].assignedCar 
            ? `${overdues[0].assignedCar.regoNumber}`
            : 'Not Assigned';
        worksheet.addRow(['Current Car:', currentCarInfo]);
        worksheet.addRow([]);

        // Section 1: Payment History
        const paymentHeaderRow = worksheet.addRow(['Payment History']);
        worksheet.mergeCells(`A${paymentHeaderRow.number}:F${paymentHeaderRow.number}`);
        paymentHeaderRow.font = { size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
        paymentHeaderRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF0066CC' }
        };
        paymentHeaderRow.alignment = { horizontal: 'center', vertical: 'middle' };
        paymentHeaderRow.height = 25;

        // Payment table headers
        const paymentHeaders = worksheet.addRow([
            'Date',
            'Car Registration',
            'Amount Received',
            'Payment Mode',
            'Remarks',
            ''
        ]);
        paymentHeaders.font = { bold: true };
        paymentHeaders.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE0E0E0' }
        };
        paymentHeaders.alignment = { horizontal: 'center', vertical: 'middle' };

        // Add payment data
        let totalPayments = 0;
        payments.forEach(payment => {
            const carInfo = payment.assignedCar 
                ? `${overdues[0].assignedCar.regoNumber}`
                : 'N/A';
            
            const row = worksheet.addRow([
                payment.date.toLocaleDateString('en-AU'),
                carInfo,
                payment.amountReceived,
                payment.paymentMode,
                payment.remarks || '',
                ''
            ]);
            row.getCell(3).numFmt = '$#,##0.00';
            totalPayments += payment.amountReceived;
        });

        // Add total row for payments
        const totalPaymentRow = worksheet.addRow([
            '',
            'Total Payments:',
            totalPayments,
            '',
            '',
            ''
        ]);
        totalPaymentRow.font = { bold: true };
        totalPaymentRow.getCell(3).numFmt = '$#,##0.00';
        totalPaymentRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFF4CC' }
        };

        worksheet.addRow([]);
        worksheet.addRow([]);

        // Section 2: Overdue Payments (PAST ONLY)
        const overdueHeaderRow = worksheet.addRow(['Overdue Payments (Current & Previous Cars) - Past Dues Only']);
        worksheet.mergeCells(`A${overdueHeaderRow.number}:F${overdueHeaderRow.number}`);
        overdueHeaderRow.font = { size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
        overdueHeaderRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFCC0000' }
        };
        overdueHeaderRow.alignment = { horizontal: 'center', vertical: 'middle' };
        overdueHeaderRow.height = 25;

        // Overdue table headers
        const overdueHeaders = worksheet.addRow([
            'Car Registration',
            'Due Since',
            'Overdue Amount',
            'Status',
            '',
            ''
        ]);
        overdueHeaders.font = { bold: true };
        overdueHeaders.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE0E0E0' }
        };
        overdueHeaders.alignment = { horizontal: 'center', vertical: 'middle' };

        // Add overdue data
        let totalOverdue = 0;
        overdues.forEach(overdue => {
            const carInfo = overdue.assignedCar 
                ? `${overdue.assignedCar.regoNumber}`
                : 'N/A';
            
            const isCurrentCar = overdue.assignedCar && overdues.assignedCar && 
                overdue.assignedCar._id.toString() === overdues.assignedCar._id.toString();
            
            const row = worksheet.addRow([
                carInfo,
                overdue.dueSince.toLocaleDateString('en-AU'),
                overdue.overDueAmount,
                isCurrentCar ? 'Current Car' : 'Previous Car',
                '',
                ''
            ]);
            row.getCell(3).numFmt = '$#,##0.00';
            totalOverdue = overdue.overDueAmount;
        });

        // If no overdue records found
        if (overdues.length === 0) {
            const noDataRow = worksheet.addRow([
                'No past overdue payments found',
                '',
                '',
                '',
                '',
                ''
            ]);
            worksheet.mergeCells(`A${noDataRow.number}:D${noDataRow.number}`);
            noDataRow.font = { italic: true, color: { argb: 'FF666666' } };
            noDataRow.alignment = { horizontal: 'center', vertical: 'middle' };
        }

        // Add total row for overdues
        const totalOverdueRow = worksheet.addRow([
            '',
            'Total Overdue:',
            totalOverdue,
            '',
            '',
            ''
        ]);
        totalOverdueRow.font = { bold: true };
        totalOverdueRow.getCell(3).numFmt = '$#,##0.00';
        totalOverdueRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFCCCC' }
        };

        // Add borders to all data cells
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber > 1) {
                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    };
                });
            }
        });

        // Set response headers for file download
        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=Driver_Report_${driver.driverName.replace(/\s+/g, '_')}_${Date.now()}.xlsx`
        );

        // Write to response
        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        console.error('Error generating driver report:', error);
        res.status(500).json({ 
            message: 'Error generating report', 
            error: error.message 
        });
    }
};