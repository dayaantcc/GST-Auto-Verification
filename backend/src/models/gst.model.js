const pool = require('../config/db');

async function findByGSTIN(gstin){
    const query = 'SELECT * FROM gst_data WHERE gstin = $1 and expiry_date > NOW()';

    const result = await pool.query(query, [gstin]);
    return result.rows[0];
}

async function insertGSTData(gstData) {
    const query = `
        INSERT INTO gst_data (
            gstin, legal_name, trade_name, status, taxpayer_type,
            registration_date, cancellation_date, state_code,
            address, city, pincode, expiry_date
        ) VALUES (
            $1, $2, $3, $4, $5,
            $6, $7, $8,
            $9, $10, $11, NOW() + INTERVAL '1 day'
        )
            ON CONFLICT (gstin) DO UPDATE SET
            legal_name = EXCLUDED.legal_name,
            trade_name = EXCLUDED.trade_name,
            status = EXCLUDED.status,
            taxpayer_type = EXCLUDED.taxpayer_type,
            registration_date = EXCLUDED.registration_date,
            cancellation_date = EXCLUDED.cancellation_date,
            state_code = EXCLUDED.state_code,
            address = EXCLUDED.address,
            city = EXCLUDED.city,
            pincode = EXCLUDED.pincode,
            expiry_date = NOW() + INTERVAL '1 day'
            RETURNING *;
    `;

    const values = [
        gstData.gstin,
        gstData.legal_name,
        gstData.trade_name,
        gstData.status,
        gstData.taxpayer_type,
        gstData.registration_date,
        gstData.cancellation_date,
        gstData.state_code,
        gstData.address,
        gstData.city,
        gstData.pincode
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
}

module.exports = {
    findByGSTIN,
    insertGSTData
};