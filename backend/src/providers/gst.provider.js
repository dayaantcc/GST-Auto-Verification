const axios = require('axios');

async function fetchGSTDetails(gstin) {
    try {
        const response = await axios.get(
            `${process.env.GST_API_BASE_URL}/gstin/${gstin}`,
            {
                headers: { 'x-api-key': process.env.GSTIN_API_KEY },
                timeout: 5000
            }
        );

        const data = response.data;
        const result = data.data ?? data;

        return {
            gstin: result.gstin,
            legal_name: result.legal_name,
            trade_name: result.trade_name,
            status: result.status,
            taxpayer_type: result.taxpayer_type,
            registration_date: result.registration_date,
            cancellation_date: result.cancellation_date,
            state_code: result.state_code,
            address: result.address,
            city: result.city,
            pincode: result.pincode
        };
    } catch (error) {
        const status = error.response?.status;

        if (status === 401 || status === 403) {
            throw Object.assign(new Error('GST API authentication or access failed'), { statusCode: 502 });
        }
        if (status === 404) {
            throw Object.assign(new Error('GSTIN not found'), { statusCode: 404 });
        }
        if (status === 429) {
            throw Object.assign(new Error('Too many requests'), { statusCode: 429 });
        }

        throw Object.assign(new Error('Failed to fetch GST details'), { statusCode: 502 });
    }
}

module.exports = { fetchGSTDetails };
