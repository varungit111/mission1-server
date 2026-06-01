const express = require("express");
const cors = require("cors");
const multer = require("multer");
const axios = require("axios");
require("dotenv").config();

const app = express();
const upload = multer();

app.use(cors());

app.get("/", (req, res) => {
    res.send("Turners backend is running");
});

app.post("/api/predict", upload.single("image"), async (req, res) => {
    try {
    if (!req.file) {
        return res.status(400).json({
        error: "No image uploaded",
        });
    }

    const azureResponse = await axios.post(
    process.env.AZURE_PREDICTION_URL,
    req.file.buffer,
    {
    headers: {
        "Prediction-Key": process.env.AZURE_PREDICTION_KEY,
        "Content-Type": req.file.mimetype,
    },
    }
);

    const predictions = azureResponse.data.predictions;

    const bestPrediction = predictions[0];

    res.json({
        vehicleType: bestPrediction.tagName,
        probability: bestPrediction.probability,
        predictions: predictions,
    });
    } catch (error) {
    console.error(error.response?.data || error.message);

    res.status(500).json({
        error: "Prediction failed. Check Azure key and URL.",
    });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});