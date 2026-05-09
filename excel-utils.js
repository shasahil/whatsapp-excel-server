const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

class ExcelUtils {
  static async createExcel(messages, fileName = 'whatsapp-messages.xlsx') {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Messages');

    // Add headers
    worksheet.columns = [
      { header: 'Timestamp', key: 'timestamp', width: 20 },
      { header: 'From', key: 'from', width: 15 },
      { header: 'To', key: 'to', width: 15 },
      { header: 'Message Type', key: 'type', width: 12 },
      { header: 'Message Content', key: 'text', width: 50 },
      { header: 'Status', key: 'status', width: 12 }
    ];

    // Style headers
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF075E54' } // WhatsApp green
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    // Add message data
    messages.forEach((msg) => {
      worksheet.addRow({
        timestamp: new Date(parseInt(msg.timestamp) * 1000).toLocaleString(),
        from: msg.from,
        to: msg.to,
        type: msg.type,
        text: msg.text?.body || '[Media/Other]',
        status: msg.status || 'received'
      });
    });

    // Auto-fit columns
    worksheet.columns.forEach((col) => {
      col.width = Math.min(col.width, 50);
    });

    // Save file
    const outputPath = path.join(process.cwd(), fileName);
    await workbook.xlsx.writeFile(outputPath);
    return outputPath;
  }

  static async appendToExcel(excelPath, newMessages) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(excelPath);
    const worksheet = workbook.getWorksheet('Messages');

    newMessages.forEach((msg) => {
      worksheet.addRow({
        timestamp: new Date(parseInt(msg.timestamp) * 1000).toLocaleString(),
        from: msg.from,
        to: msg.to,
        type: msg.type,
        text: msg.text?.body || '[Media/Other]',
        status: msg.status || 'received'
      });
    });

    await workbook.xlsx.writeFile(excelPath);
  }
}

module.exports = { ExcelUtils };
