const gstService = require('../services/gst.service');

async function verifyGSTIN(req, res) {
    try {
        const { gstin } = req.body ?? {};

        if (!gstin) {
            return res.status(400).json({ error: 'GSTIN is required' });
        }

        const result = await gstService.verifyGSTIN(gstin);
        
        return res.status(200).json(result);

    } catch (error) {
        res.status(error.statusCode || 500).json({ error: error.message });
    }
}

module.exports = {
    verifyGSTIN
};

