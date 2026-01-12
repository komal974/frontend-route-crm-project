const mongoose = require('mongoose');
const taskSchema = new mongoose.Schema({
  matter_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Matter' },
  template_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Template' },
  task_name: String,
  offset_days: Number,
  due_date: Date,
  role: String,
  owner: String,
  status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
  mandatory: Boolean,
  created_at: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Task', taskSchema);