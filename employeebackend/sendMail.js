const nodemailer = require('nodemailer');

// Configure your Gmail SMTP credentials
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'mhari.sankar10@gmail.com', // Your Gmail address
    pass: 'zjld lkma twjv smtx' // Use an App Password, not your Gmail password
  }
});

async function sendPayslipEmail({ to, pdfBuffer, empId }) {
  return transporter.sendMail({
    from: 'mhari.sankar10@gmail.com',
    to,
    subject: `Your SAP Payslip PDF (${empId})`,
    text: 'Please find attached your payslip PDF.',
    attachments: [
      {
        filename: `Payslip_${empId}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf'
      }
    ]
  });
}

module.exports = { sendPayslipEmail };
