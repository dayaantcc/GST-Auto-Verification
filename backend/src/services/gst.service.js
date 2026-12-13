const gstModel = require('../models/gst.model');
const gstProvider = require('../providers/gst.provider');
const { validateGSTIN } = require('../validators/gst.validator');

async function verifyGSTIN(gstin) {
    const validation = validateGSTIN(gstin);

    if (!validation.valid) {
        const error = new Error(validation.message);
        error.statusCode = 400;
        throw error;
    }

    const normalizedGSTIN = validation.gstin;

    const existingData = await gstModel.findByGSTIN(normalizedGSTIN);

    if (existingData) {
        return { source: 'cache', data: existingData };
    }

    const details = await gstProvider.fetchGSTDetails(normalizedGSTIN);

    const savedRecord = await gstModel.insertGSTData(details);

    return { source: 'external_api', data: savedRecord };
}

module.exports = { verifyGSTIN };
