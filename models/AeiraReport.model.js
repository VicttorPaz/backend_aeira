const mongoose = require('mongoose');

const AeiraReportSchema = new mongoose.Schema({
  from: Date,
  to: Date,
  type: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AeiraReport', AeiraReportSchema);
