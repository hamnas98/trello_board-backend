const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    default: 'Project Board'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Board', boardSchema);