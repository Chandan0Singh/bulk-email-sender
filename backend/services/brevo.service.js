
const sendEmail = async ({ to, subject, htmlContent }) => {
    try {
        if (!process.env.BREVO_API_KEY) {
            throw new Error("BREVO_API_KEY is missing from .env");
        }

        if (!process.env.BREVO_SENDER_EMAIL) {
            throw new Error("BREVO_SENDER_EMAIL is missing from .env");
        }

        const response = await fetch(
            "https://api.brevo.com/v3/smtp/email",
            {
                method: "POST",
                headers: {
                    "accept": "application/json",
                    "api-key": process.env.BREVO_API_KEY,
                    "content-type": "application/json"
                },
                body: JSON.stringify({
                    sender: {
                        name: process.env.BREVO_SENDER_NAME || "BulkMailer",
                        email: process.env.BREVO_SENDER_EMAIL
                    },
                    to: [
                        {
                            email: to.email,
                            name: to.name || to.email
                        }
                    ],

                    replyTo: {
                        email: process.env.BREVO_REPLY_TO_EMAIL,
                        name: process.env.BREVO_REPLY_TO_NAME || "StackCraft Support"
                    },

                    subject,
                    htmlContent
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || JSON.stringify(result)
            );
        }

        return result;

    } catch (error) {
        console.error("Brevo Service Error:", error.message);
        throw error;
    }
};

module.exports = { sendEmail };
