# BulkMailer 📧

**BulkMailer** is a full-stack bulk email sending application that allows users to upload Excel files, extract recipient information, preview email lists, and send personalized bulk emails using the Brevo API.

Built with Next.js, React, Node.js, Express.js, MongoDB, and Brevo.

## 🚀 Features

- **Excel Upload:** Upload `.xlsx` and `.xls` files containing recipient information.
- **Automatic Data Extraction:** Extract recipient names, company names, and email addresses.
- **Email Validation:** Validate email addresses and identify invalid entries.
- **Duplicate Detection:** Automatically filter duplicate email addresses.
- **Recipient Preview:** Review recipient information before sending campaigns.
- **Personalized Emails:** Use dynamic placeholders like `{{name}}` and `{{company}}`.
- **Bulk Email Sending:** Send personalized emails using the Brevo transactional email API.
- **Campaign Results:** View successful and failed email requests.
- **Test Email:** Send a test email before launching a campaign.

## 🛠️ Tech Stack

### Frontend
- Next.js
- React.js
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Multer
- XLSX

### Email Service
- Brevo API

## 📁 Project Structure

```text
bulk-email-sender/
│
├── frontend/
│   ├── app/
│   ├── public/
│   ├── package.json
│   └── package-lock.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── app.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

Follow these steps to run BulkMailer locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Chandan0Singh/bulk-email-sender.git

cd bulk-email-sender
```

### 2. Setup Backend

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
BREVO_SENDER_NAME=BulkMailer
```

Start the backend server:

```bash
npm start
```

The backend will run at:

```text
http://localhost:5000
```

### 3. Setup Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the development server:

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

## 📊 Excel File Format

Prepare your Excel file with the following columns in the first worksheet:

| Name | Company | Email |
|---|---|---|
| Rahul | ABC Technologies | rahul@example.com |
| Amit | XYZ Solutions | amit@example.com |
| Priya | Digital Services | priya@example.com |

**Note:** The first row should contain the column headers. The application reads recipient information from the first worksheet.

## ✉️ Email Personalization

You can personalize your email content using dynamic placeholders.

Example:

```text
Hello {{name}},

I hope you are doing well.

I wanted to share some updates with {{company}}.

Best Regards,
BulkMailer Team
```

The application replaces these placeholders with the corresponding recipient information.

## 🔐 Environment Variables

Never upload your actual `.env` or `.env.local` files to GitHub.

Use the example environment files:

- `backend/.env.example`
- `frontend/.env.example`

Keep your MongoDB credentials and Brevo API key private.

## 📌 Important Notes

- A verified sender email is required in Brevo.
- Configure your MongoDB connection before starting the backend.
- Email sending is subject to Brevo account limits and policies.
- Successful API acceptance does not guarantee inbox delivery.
- Only send emails to recipients who have consented to receive them.

## 👨‍💻 Author

**Chandan Singh**

- GitHub: [Chandan0Singh](https://github.com/Chandan0Singh)
- LinkedIn: [Chandan Singh](https://www.linkedin.com/in/chandansingh0/)

---

⭐ If you find this project useful, consider giving it a star!