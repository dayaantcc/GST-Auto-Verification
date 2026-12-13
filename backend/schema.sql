CREATE TABLE IF NOT EXISTS gst_data (
    gstin varchar(15) PRIMARY KEY,
    legal_name text,
    trade_name text,
    status text,
    taxpayer_type text,
    registration_date date,
    cancellation_date date,
    state_code text,
    address text,
    city text,
    pincode text,
    expiry_date timestamptz NOT NULL
);
