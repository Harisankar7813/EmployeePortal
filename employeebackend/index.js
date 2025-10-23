const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');
const cors = require('cors');
const { sendPayslipEmail } = require('./sendMail');
const app = express();
const PORT = 3000; // Change if needed

// Middleware
app.use(cors());
app.use(bodyParser.json());

// =============================
// Payslip PDF Email API
// =============================


// =============================
// SAP OData Base Configuration
// =============================
const SAP_BASE_URL = 'http://AZKTLDS5CP.kcloud.com:8000/sap/opu/odata/SAP/ZHS_EMPLOYEE_PORTAL_ODATA_SRV';

// Basic Auth (if required by your SAP system)
const SAP_USERNAME = 'K901674';
const SAP_PASSWORD = 'Harisankar18';

// =============================
// Employee Login API
// =============================
app.post('/emplogin', async (req, res) => {
    try {
        const { Pernr, Password } = req.body;

        if (!Pernr || !Password) {
            return res.status(400).json({ error: 'Pernr and Password are required' });
        }

        const odataUrl = `${SAP_BASE_URL}/ZHS_EMPLOYEE_LOGINSet(Pernr='${Pernr}',Password='${Password}')?$format=json`;

        const response = await axios.get(odataUrl, {
            auth: { username: SAP_USERNAME, password: SAP_PASSWORD },
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        return res.json(response.data);
    } catch (error) {
        console.error('Error calling SAP OData:', error.message);
        return res.status(500).json({ error: 'Failed to fetch data from SAP' });
    }
});

// =============================
// Employee Profile API
// =============================
app.post('/empprofile', async (req, res) => {
    try {
        const { Pernr } = req.body;

        if (!Pernr) {
            return res.status(400).json({ error: 'Pernr is required' });
        }

        const odataUrl = `${SAP_BASE_URL}/ZHS_EMPLOYEE_PROFILESet?$filter=Pernr eq '${Pernr}'&$format=json`;

        const response = await axios.get(odataUrl, {
            auth: { username: SAP_USERNAME, password: SAP_PASSWORD },
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        const profileData = response.data?.d?.results || [];
        return res.json(profileData);
    } catch (error) {
        console.error('Error fetching profile from SAP:', error.message);
        return res.status(500).json({ error: 'Failed to fetch profile data from SAP' });
    }
});

// =============================
// Employee Leave Request API
// =============================
app.post('/empleave', async (req, res) => {
    try {
        const { Pernr } = req.body;

        if (!Pernr) {
            return res.status(400).json({ error: 'Pernr is required' });
        }

        // Use the new OData entity set and filter by Pernr
        const odataUrl = `${SAP_BASE_URL}/ZHS_EMPLOYEE_LEAVE_REQUEST001Set?$filter=Pernr eq '${Pernr}'&$format=json`;

        const response = await axios.get(odataUrl, {
            auth: { username: SAP_USERNAME, password: SAP_PASSWORD },
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        // Map SAP OData fields to match frontend expectation
        const leaveData = (response.data?.d?.results || []).map(item => ({
            Pernr: item.Pernr || '',
            Sdate: item.Sdate || '',
            Edate: item.Edate || '',
            Category: item.Category || '',
            Descrip: item.Descrip || '',
            Qtype: item.Qtype || '',
            Qtime: item.Qtime || '',
            QStart: item.QStart || '',
            QEnd: item.QEnd || ''
        }));
        return res.json(leaveData);
    } catch (error) {
        console.error('Error fetching leave request from SAP:', error.message);
        return res.status(500).json({ error: 'Failed to fetch leave request data from SAP' });
    }
});

// =============================
// Employee Payslip Display API
// =============================
app.post('/emppayslip', async (req, res) => {
    try {
        const { EmpId } = req.body;

        if (!EmpId) {
            return res.status(400).json({ error: 'EmpId is required' });
        }

        // Use the new OData entity set and filter by EmpId
        const odataUrl = `${SAP_BASE_URL}/ZHS_EMPLOYEE_PAYSLIPSet?$filter=EmpId eq '${EmpId}'&$format=json`;

        const response = await axios.get(odataUrl, {
            auth: { username: SAP_USERNAME, password: SAP_PASSWORD },
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        // Map SAP OData fields to match frontend expectation
        const payslipData = (response.data?.d?.results || []).map(item => ({
            EmpId: item.EmpId || '',
            CompanyCode: item.CompanyCode || '',
            CostCenter: item.CostCenter || '',
            Stell: item.Stell || '',
            Name: item.Name || '',
            Gender: item.Gender || '',
            Nationality: item.Nationality || '',
            PscaleGroup: item.PscaleGroup || '',
            PsLevel: item.PsLevel || '',
            Amount: item.Amount || '',
            WageType: item.WageType || '',
            CurrencyKey: item.CurrencyKey || '',
            WorkingHours: item.WorkingHours || ''
        }));
        return res.json(payslipData);
    } catch (error) {
        console.error('Error fetching payslip data from SAP:', error.message);
        return res.status(500).json({ error: 'Failed to fetch payslip data from SAP' });
    }
});

// =============================
// Payslip PDF Download API
// =============================
app.post('/emppayslip-pdf', async (req, res) => {
    try {
        const { EmpId } = req.body;
        if (!EmpId) {
            return res.status(400).json({ error: 'EmpId is required' });
        }
        const pdfUrl = `${SAP_BASE_URL}/ZHS_PAYSLIP_PDF_EMPSet('${EmpId}')/$value`;
        const response = await axios.get(pdfUrl, {
            auth: { username: SAP_USERNAME, password: SAP_PASSWORD },
            responseType: 'arraybuffer',
            headers: {
                'Content-Type': 'application/pdf',
                'Accept': 'application/pdf'
            }
        });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="Payslip_${EmpId}.pdf"`);
        return res.send(response.data);
    } catch (error) {
        console.error('Error downloading payslip PDF:', error.message);
        return res.status(500).json({ error: 'Failed to download payslip PDF from SAP' });
    }
});

app.post('/emppayslip-send-email', async (req, res) => {
    try {
        const { EmpId, email } = req.body;
        if (!EmpId || !email) {
            return res.status(400).json({ error: 'EmpId and email are required' });
        }
        // Fetch PDF from SAP
        const pdfUrl = `${SAP_BASE_URL}/ZHS_PAYSLIP_PDF_EMPSet('${EmpId}')/$value`;
        const response = await axios.get(pdfUrl, {
            auth: { username: SAP_USERNAME, password: SAP_PASSWORD },
            responseType: 'arraybuffer',
            headers: {
                'Content-Type': 'application/pdf',
                'Accept': 'application/pdf'
            }
        });
        // Send email
        await sendPayslipEmail({
            to: email,
            pdfBuffer: response.data,
            empId: EmpId
        });
        return res.json({ success: true });
    } catch (error) {
        console.error('Error sending payslip PDF email:', error.message);
        return res.status(500).json({ error: 'Failed to send payslip PDF email' });
    }
});


// =============================
// Start Server
// =============================
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
