const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema({
  vehicleNumber: String,
  entryTime: Date,
  exitTime: Date,
  status: String,
});

module.exports = mongoose.model("Vehicle", vehicleSchema);
