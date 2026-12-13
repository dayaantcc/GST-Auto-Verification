const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

const CODES = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const VALID_STATE_CODES = new Set([
    "01", "02", "03", "04", "05", "06", "07", "08", "09", "10",
    "11", "12", "13", "14", "15", "16", "17", "18", "19", "20",
    "21", "22", "23", "24", "26", "27", "29", "30", "31", "32",
    "33", "34", "35", "36", "37", "38", "97"
])

function validateGSTIN(gstin){
    if (!gstin || typeof gstin !== "string"){
        return {
            valid: false,
            message: "GSTIN is required"
        }
    }

    const normalizedGSTIN = gstin.trim().toUpperCase();

    if(!GSTIN_REGEX.test(normalizedGSTIN)){
        return {
            valid: false,
            message: "Invalid GSTIN format"
        }
    }

    const stateCode = normalizedGSTIN.substring(0, 2);

    if(!VALID_STATE_CODES.has(stateCode)){
        return {
            valid: false,
            message: "Invalid state code in GSTIN"
        }
    }

    if(!isValidGstin(normalizedGSTIN)){
        return {
            valid: false,
            message: "Invalid GSTIN checksum"
        }
    }

    return {
        valid: true,
        gstin: normalizedGSTIN,
        message: "Valid GSTIN"
    }
}



 function isValidGstin(gstin) {
  const value = (gstin ?? '').trim().toUpperCase();
  if (value.length !== 15) return false;

  let total = 0;
  for (let i = 0; i < 14; i++) {
    const index = CODES.indexOf(value[i]);
    if (index === -1) return false;
    const product = index * (i % 2 ? 2 : 1);
    total += Math.floor(product / 36) + (product % 36);
  }

  const expected = CODES[(36 - (total % 36)) % 36];
  return value[14] === expected;
}

module.exports = {
    validateGSTIN
};
