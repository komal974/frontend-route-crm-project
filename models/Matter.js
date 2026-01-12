const mongoose = require('mongoose');

const matterSchema = new mongoose.Schema({
  title: { type: String, required: true },
  client: { type: String, required: true },
  practice_area: { type: String, required: true },
  status: { type: String, enum: ['Open', 'On Hold', 'Closed'], default: 'Open' },
  jurisdiction: String,
  description: String,
  assigned_to: [{ type: String }],
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Matter', matterSchema);
