require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const campaignRoutes = require("./routes/campaign.routes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.use("/api/campaigns", campaignRoutes);


app.get('/', (req,res) => {
    res.send('API is running...');
})

app.use((req, res, next) => {
    res.status(404).json({ message: 'Route not found' });
})

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI, {
    dbName: 'emailsender',
}).then(() => {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((error) => {
    console.error('Error connecting to MongoDB:', error);
})