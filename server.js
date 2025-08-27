/*
 * =============================================================================
 * --- Ozon Performance API Backend Server ---
 * =============================================================================
 *
 * Description:
 * This Node.js server acts as a secure proxy to communicate with the Ozon 
 * Performance API. It solves the CORS (Cross-Origin Resource Sharing) issue 
 * that prevents direct browser-to-API calls. Your frontend application will 
 * make requests to this server, which will then securely forward them to Ozon's
 * API with the necessary authentication headers.
 *
 * Author: Gemini
 * Version: 1.0.0
 *
 * --- SETUP INSTRUCTIONS ---
 * 1.  Install Dependencies:
 * In your terminal, in the same directory as this file, run:
 * npm install express axios cors dotenv
 *
 * 2.  Create a .env File:
 * Create a file named `.env` in the same directory. This file will securely
 * store your API keys. Add the following lines to it, replacing the
 * placeholders with your actual Ozon credentials:
 *
 * OZON_CLIENT_ID="YOUR_CLIENT_ID_HERE"
 * OZON_API_KEY="YOUR_API_KEY_HERE"
 * PORT=3000
 *
 * 3.  Run the Server:
 * In your terminal, run:
 * node server.js
 *
 * 4.  Update Frontend Code:
 * In your HTML file's <script> section, change the API calls to point to
 * this local server. For example, change:
 * fetch('https://api-performance.ozon.ru/api/v1/campaigns', ...)
 * to:
 * fetch('http://localhost:3000/api/campaigns', ...)
 *
 * =============================================================================
 */

// --- 1. Import necessary libraries ---
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config(); // Loads environment variables from a .env file

// --- 2. Initialize the application ---
const app = express();
const PORT = process.env.PORT || 3000; // Use port from .env or default to 3000

// --- 3. Configure Middleware ---
app.use(cors()); // Enable CORS for all routes, allowing your frontend to connect
app.use(express.json()); // Enable the server to parse JSON request bodies

// --- 4. Load Ozon API Credentials from .env file ---
// This is a secure way to handle secrets, never hardcode them in your code.
const OZON_CLIENT_ID = process.env.OZON_CLIENT_ID;
const OZON_API_KEY = process.env.OZON_API_KEY;
const OZON_API_BASE_URL = 'https://api-performance.ozon.ru';

// --- 5. Health Check and API Key Validation ---
// A simple check to ensure the server is running and keys are loaded.
if (!OZON_CLIENT_ID || !OZON_API_KEY) {
    console.error("错误：请在 .env 文件中设置 OZON_CLIENT_ID 和 OZON_API_KEY");
    process.exit(1); // Stop the server if keys are missing
}

// --- 6. Define API Routes ---

/**
 * @route   GET /
 * @desc    Server health check route.
 * @access  Public
 */
app.get('/', (req, res) => {
    res.send('Ozon API 后端代理服务正在运行！');
});

app.get('/test', (req, res) => {
    res.send('Test route is working correctly!');
});

/**
 * @route   GET /api/campaigns
 * @desc    获取广告活动列表 (Fetch a list of advertising campaigns)
 * @access  Private (proxied to Ozon)
 */
app.get('/api/campaigns', async (req, res) => {
    console.log('收到获取广告活动的请求, 查询参数:', req.query);

    try {
        // Prepare the request to Ozon's API using GET and query parameters
        const ozonResponse = await axios.get(
            `${OZON_API_BASE_URL}/performance/v1/campaigns`,
            {
                params: req.query, // Forward query parameters from frontend to Ozon
                headers: {
                    'Client-Id': OZON_CLIENT_ID,
                    'Api-Key': OZON_API_KEY,
                },
            }
        );

        // Forward Ozon's successful response back to the frontend
        res.json(ozonResponse.data);

    } catch (error) {
        const errorMsg = error.response ? JSON.stringify(error.response.data) : error.message;
        console.error('调用 Ozon API 时出错:', errorMsg);
        
        // Forward Ozon's error response back to the frontend for better debugging
        if (error.response) {
            res.status(error.response.status).json(error.response.data);
        } else {
            res.status(500).json({ message: '服务器内部错误' });
        }
    }
});

/**
 * --- PLACEHOLDER FOR OTHER ROUTES ---
 * You can add more routes here to handle other Ozon API endpoints
 * following the same pattern as the '/api/campaigns' route.
 */

/*
// Example for creating a campaign
app.post('/api/campaign/create', async (req, res) => {
    // ... implementation similar to fetchCampaigns ...
    // const ozonResponse = await axios.post(`${OZON_API_BASE_URL}/api/v1/campaign`, ...);
});

// Example for fetching statistics
app.post('/api/statistics', async (req, res) => {
    // ... implementation similar to fetchCampaigns ...
    // const ozonResponse = await axios.post(`${OZON_API_BASE_URL}/api/v1/statistics`, ...);
});
*/


// --- 7. Start the server ---
app.listen(PORT, () => {
    console.log(`服务器已启动，正在监听端口 http://localhost:${PORT}`);
    console.log('API 密钥已成功加载。');
});
