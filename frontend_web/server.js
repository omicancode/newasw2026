const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ganti URL dengan URL API Gateway / API Step Function LKS Anda.
const API_GATEWAY_URL = process.env.LOGISTICS_API_URL || 'https://api-gateway.amazonaws.com/prod/track';

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Proxy Request ke Serverless AWS 
app.post('/api/update-status', async (req, res) => {
    try {
        const response = await axios.post(API_GATEWAY_URL, req.body);
        res.status(200).json(response.data);
    } catch (error) {
        res.status(500).json({ error: "Gagal menyambung ke Sistem Logistik Serverless AWS", details: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Logistics Frontend UI running on port ${PORT}`);
});
