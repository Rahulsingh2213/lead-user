const mongoose = require('mongoose')

const emailRecordSchema = new mongoose.Schema({
  leadId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
  trackId:        { type: String, required: true, unique: true },
  recipientEmail: { type: String, required: true },
  recipientName:  { type: String, required: true },
  sentAt:         { type: Date, default: Date.now },

  // Open tracking
  opened:         { type: Boolean, default: false },
  openedAt:       { type: Date, default: null },
  openCount:      { type: Number, default: 0 },

  // Click tracking
  clicked:        { type: Boolean, default: false },
  clickedAt:      { type: Date, default: null },
  clickCount:     { type: Number, default: 0 }
})

emailRecordSchema.index({ trackId: 1 })
emailRecordSchema.index({ leadId: 1 })

module.exports = mongoose.model('EmailRecord', emailRecordSchema)
