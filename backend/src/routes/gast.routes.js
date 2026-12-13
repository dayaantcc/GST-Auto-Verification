const express = require("express");

const router = express.Router();

const gstController = require("../controllers/gst.controller");

router.post("/verify", gstController.verifyGSTIN);

module.exports = router; 