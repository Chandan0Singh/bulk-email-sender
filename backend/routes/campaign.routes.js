const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload.middleware");

const {
    extractExcelData,
    sendTestEmail,
    sendCampaign
} = require("../controllers/campaign.controller");

router.post(
    "/preview",
    upload.single("file"),
    extractExcelData
);


router.post(
    "/test-email",
    sendTestEmail
);

router.post(
    "/send",
    sendCampaign
);


module.exports = router;