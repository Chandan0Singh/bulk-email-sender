
const XLSX = require("xlsx");
const { sendEmail } = require("../services/brevo.service");

const extractExcelData = (req, res) => {
    try {

        // 1. Check uploaded file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded"
            });
        }

        console.log("Uploaded file:", req.file.originalname);

        // 2. Read Excel file
        const workbook = XLSX.read(req.file.buffer, {
            type: "buffer"
        });

        // 3. Get first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        if (!worksheet) {
            return res.status(400).json({
                success: false,
                message: "Excel sheet is empty"
            });
        }

        // 4. Convert Excel into JavaScript array
        const rows = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: "",
            raw: false
        });

        if (rows.length < 2) {
            return res.status(400).json({
                success: false,
                message: "Excel file contains no recipient data"
            });
        }

        // 5. Prepare recipient arrays
        const recipients = [];
        const invalidRows = [];
        const seenEmails = new Set();

        // 6. Extract data (skip header row)
        for (let i = 1; i < rows.length; i++) {

            const row = rows[i];

            const name = String(row[0] || "").trim();
            const company = String(row[1] || "").trim();
            const email = String(row[2] || "").trim().toLowerCase();

            // Skip empty rows
            if (!name && !company && !email) {
                continue;
            }

            // Validate email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(email)) {
                invalidRows.push({
                    row: i + 1,
                    name,
                    company,
                    email,
                    reason: "Invalid email address"
                });

                continue;
            }

            // Check duplicate emails
            if (seenEmails.has(email)) {
                invalidRows.push({
                    row: i + 1,
                    name,
                    company,
                    email,
                    reason: "Duplicate email address"
                });

                continue;
            }

            seenEmails.add(email);

            // Add valid recipient
            recipients.push({
                name,
                company,
                email
            });

            // Maximum recipients
            if (recipients.length > 10000) {
                return res.status(400).json({
                    success: false,
                    message: "Maximum 10,000 recipients allowed"
                });
            }
        }

        // 7. Send response
        return res.status(200).json({
            success: true,
            message: "Excel file processed successfully",

            summary: {
                totalRecipients: recipients.length,
                invalidCount: invalidRows.length,
                fileName: req.file.originalname
            },

            recipients,
            invalidRows
        });

    } catch (error) {

        console.error("Excel extraction error:", error);

        return res.status(500).json({
            success: false,
            message: "Error extracting Excel data",
            error: error.message
        });
    }
};

const sendTestEmail = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Recipient email is required"
            });
        }

        const response = await sendEmail({
            to: {
                email,
                name: "Test User"
            },
            subject: "BulkMailer Test Email",
            htmlContent: `
                <h2>Hello!</h2>
                <p>Your Brevo integration is working.</p>
                <p>This is your first test email from BulkMailer.</p>
            `
        });

        return res.status(200).json({
            success: true,
            message: "Test email sent successfully",
            messageId: response.body?.messageId
        });

    } catch (error) {
        console.error(
            "Brevo email error:",
            error.response?.body || error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to send test email",
            error: error.response?.body || error.message
        });
    }
};


const sendCampaign = async (req, res) => {
    try {
        const { recipients, subject, content } = req.body;

        // Validate input
        if (!Array.isArray(recipients) || recipients.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide recipients."
            });
        }

        if (recipients.length > 10000) {
            return res.status(400).json({
                success: false,
                message: "Maximum 10,000 recipients allowed."
            });
        }

        if (!subject || !subject.trim() || !content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Subject and email content are required."
            });
        }

        // Escape HTML to prevent unwanted HTML injection
        const escapeHTML = (value) =>
            String(value ?? "").replace(/[&<>"']/g, (char) => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]);

        const sent = [];
        const failed = [];

        // Send emails one by one
        for (const recipient of recipients) {
            const email = String(recipient.email || "").trim().toLowerCase();

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                failed.push({
                    email: recipient.email || "",
                    reason: "Invalid email address"
                });
                continue;
            }

            // Personalize message
            const personalizedContent = content
                .replace(/{{\s*name\s*}}/gi, escapeHTML(recipient.name || "there"))
                .replace(/{{\s*company\s*}}/gi, escapeHTML(recipient.company || "your company"));

            // Convert plain text into HTML
            const htmlContent = `
                <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                    ${escapeHTML(personalizedContent).replace(/\n/g, "<br>")}
                </div>
            `;

            try {
                const response = await sendEmail({
                    to: {
                        email,
                        name: recipient.name || email
                    },
                    subject: subject.trim(),
                    htmlContent
                });

                sent.push({
                    email,
                    messageId: response.messageId || null
                });

            } catch (error) {
                failed.push({
                    email,
                    reason: error.message || "Email sending failed"
                });
            }
        }

        return res.status(200).json({
            success: failed.length === 0,
            message: "Campaign processing completed.",
            summary: {
                total: recipients.length,
                sent: sent.length,
                failed: failed.length
            },
            sent,
            failed
        });

    } catch (error) {
        console.error("Campaign sending error:", error);

        return res.status(500).json({
            success: false,
            message: "Campaign sending failed.",
            error: error.message
        });
    }
};


module.exports = {
    extractExcelData,
    sendTestEmail,
    sendCampaign
};

