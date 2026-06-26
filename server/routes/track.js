const express = require('express')
const router = express.Router()
const path = require('path')
const EmailRecord = require('../models/EmailRecord')

// ── GET /api/track/open/:trackId ───────────────────────────────────────
// Called by 1x1 pixel in email — records open event
router.get('/open/:trackId', async (req, res) => {
  try {
    const { trackId } = req.params

    await EmailRecord.findOneAndUpdate(
      { trackId },
      {
        $set:  { opened: true, openedAt: new Date() },
        $inc:  { openCount: 1 }
      }
    )
  } catch (err) {
    console.error('Open track error:', err.message)
  }

  // Always return 1x1 transparent GIF
  const pixel = Buffer.from(
    'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    'base64'
  )
  res.writeHead(200, {
    'Content-Type':   'image/gif',
    'Content-Length': pixel.length,
    'Cache-Control':  'no-store, no-cache, must-revalidate, private'
  })
  res.end(pixel)
})

// ── GET /api/track/click/:trackId ──────────────────────────────────────
// Called when user clicks the link in email — records click, then redirects
router.get('/click/:trackId', async (req, res) => {
  let redirectUrl = process.env.TRACKED_REDIRECT_URL || process.env.CLIENT_URL || 'http://localhost:3000'

  try {
    const { trackId } = req.params

    // Also mark as opened if not already (clicking implies opening)
    await EmailRecord.findOneAndUpdate(
      { trackId },
      {
        $set:  {
          clicked:   true,
          clickedAt: new Date(),
          opened:    true,
          openedAt:  new Date()
        },
        $inc: { clickCount: 1, openCount: 0 }
      }
    )
  } catch (err) {
    console.error('Click track error:', err.message)
  }

  res.redirect(redirectUrl)
})

// ── GET /api/track/emails ──────────────────────────────────────────────
// Returns all email records for the dashboard
router.get('/emails', async (req, res) => {
  try {
    const emails = await EmailRecord.find()
      .populate('leadId', 'name email company ai')
      .sort({ sentAt: -1 })
      .limit(200)
    res.json(emails)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ── GET /api/track/stats ───────────────────────────────────────────────
// Aggregated stats for the dashboard
router.get('/stats', async (req, res) => {
  try {
    const [leadCount, emailStats] = await Promise.all([
      require('../models/Lead').countDocuments(),
      EmailRecord.aggregate([
        {
          $group: {
            _id:         null,
            totalSent:   { $sum: 1 },
            totalOpened: { $sum: { $cond: ['$opened', 1, 0] } },
            totalClicked:{ $sum: { $cond: ['$clicked', 1, 0] } }
          }
        }
      ])
    ])

    const stats = emailStats[0] || { totalSent: 0, totalOpened: 0, totalClicked: 0 }

    res.json({
      totalLeads:    leadCount,
      totalSent:     stats.totalSent,
      totalOpened:   stats.totalOpened,
      openRate:      stats.totalSent ? Math.round(stats.totalOpened  / stats.totalSent * 100) : 0,
      totalClicked:  stats.totalClicked,
      clickRate:     stats.totalSent ? Math.round(stats.totalClicked / stats.totalSent * 100) : 0
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
