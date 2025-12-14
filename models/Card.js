const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema({
  listId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'List',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  position: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});


cardSchema.index({ listId: 1, position: 1 });

module.exports = mongoose.model('Card', cardSchema);