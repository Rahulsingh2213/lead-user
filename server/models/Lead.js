const mongoose = require('mongoose')

const leadSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  email:       { type: String, required: true },
  phone:       { type: String, required: true },
  company:     { type: String, default: '' },
  requirement: { type: String, required: true },
  createdAt:   { type: Date, default: Date.now },

  // AI Classification
  ai: {
    category:   { type: String, default: null },
    priority:   { type: String, enum: ['High', 'Medium', 'Low', null], default: null },
    confidence: { type: Number, default: null },
    summary:    { type: String, default: null },
    tags:       { type: [String], default: [] }
  }
})

module.exports = mongoose.model('Lead', leadSchema)
