const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const Anthropic = require('@anthropic-ai/sdk')
const nodemailer = require('nodemailer')
const Lead = require('../models/Lead')
const EmailRecord = require('../models/EmailRecord')

// ── Email transporter ──────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

// ── AI Classification ──────────────────────────────────────────────────
async function classifyLead(requirement, name) {
  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const msg = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: `Analyze this lead requirement. Respond ONLY with a JSON object, no markdown, no backticks:
{"category":"<one of: AI Automation, Web Development, Mobile App, Data Analytics, Consulting, E-commerce, Support, Other>","priority":"<High|Medium|Low>","confidence":<60-95>,"summary":"<15 words max about what they need>","tags":["tag1","tag2"]}

Lead from ${name}: "${requirement}"`
      }]
    })
    const text = msg.content[0].text.replace(/```json|```/g, '').trim()
    return JSON.parse(text)
  } catch (err) {
    console.error('AI classification error:', err.message)
    return { category: 'General Inquiry', priority: 'Medium', confidence: 70, summary: 'New lead submitted.', tags: [] }
  }
}

// ── Build email HTML ───────────────────────────────────────────────────
function buildEmailHtml({ name, requirement, trackId, appUrl }) {
  const firstName = name.split(' ')[0]
  const trackPixel = `${appUrl}/api/track/open/${trackId}`
  const trackLink  = `${appUrl}/api/track/click/${trackId}`
  const shortReq   = requirement.length > 120 ? requirement.slice(0, 120) + '…' : requirement

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f3;padding:40px 20px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;border:1px solid #e5e5e3;overflow:hidden">
        <!-- Header -->
        <tr>
          <td style="background:#2a78d6;padding:28px 36px">
            <div style="font-size:20px;font-weight:600;color:#ffffff;letter-spacing:-0.3px">LeadFlow</div>
            <div style="font-size:13px;color:rgba(255,255,255,0.75);margin-top:2px">Automated Lead Management</div>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:32px 36px">
            <p style="font-size:22px;font-weight:500;color:#0b0b0b;margin:0 0 8px">Hi ${firstName},</p>
            <p style="font-size:15px;color:#52514e;line-height:1.7;margin:0 0 20px">
              Thank you for reaching out to us. We've received your requirement and our team will review it shortly.
            </p>
            <!-- Requirement box -->
            <div style="background:#f5f5f3;border-left:3px solid #2a78d6;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:24px">
              <div style="font-size:11px;font-weight:600;color:#898781;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px">Your Requirement</div>
              <div style="font-size:14px;color:#0b0b0b;line-height:1.6">"${shortReq}"</div>
            </div>
            <!-- CTA -->
            <p style="font-size:14px;color:#52514e;line-height:1.7;margin:0 0 24px">
              While you wait, feel free to explore what we offer:
            </p>
            <a href="${trackLink}" style="display:inline-block;background:#2a78d6;color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:8px;font-size:14px;font-weight:500">
              Learn more about our services →
            </a>
            <p style="font-size:13px;color:#898781;margin-top:28px;line-height:1.6">
              We typically respond within 24 hours. Feel free to reply to this email if you have any questions.
            </p>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f5f5f3;padding:20px 36px;border-top:1px solid #e5e5e3">
            <p style="font-size:12px;color:#898781;margin:0">Regards, <strong>The LeadFlow Team</strong></p>
            <p style="font-size:11px;color:#b4b2a9;margin:6px 0 0">You received this because you submitted a form on our website.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
  <!-- 1x1 tracking pixel -->
  <img src="${trackPixel}" width="1" height="1" style="display:none" alt="">
</body>
</html>`
}

// ── POST /api/leads/submit ─────────────────────────────────────────────
router.post('/submit', async (req, res) => {
  try {
    const { name, email, phone, company, requirement } = req.body

    if (!name || !email || !phone || !requirement) {
      return res.status(400).json({ error: 'Name, email, phone and requirement are required.' })
    }

    // 1. Run AI classification in parallel with saving
    const [aiResult] = await Promise.all([classifyLead(requirement, name)])

    // 2. Save lead to MongoDB
    const lead = await Lead.create({
      name, email, phone,
      company: company || '',
      requirement,
      ai: {
        category:   aiResult.category,
        priority:   aiResult.priority,
        confidence: aiResult.confidence,
        summary:    aiResult.summary,
        tags:       aiResult.tags || []
      }
    })

    // 3. Create email tracking record
    const trackId = uuidv4()
    const emailRecord = await EmailRecord.create({
      leadId:         lead._id,
      trackId,
      recipientEmail: email,
      recipientName:  name
    })

    // 4. Send personalized email
    const appUrl = process.env.CLIENT_URL?.replace(':3000', ':5000') || 'http://localhost:5000'
    const html   = buildEmailHtml({ name, requirement, trackId, appUrl })

    await transporter.sendMail({
      from:    `"LeadFlow" <${process.env.EMAIL_FROM}>`,
      to:      email,
      subject: `We received your requirement, ${name.split(' ')[0]}`,
      html
    })

    res.json({
      success:  true,
      leadId:   lead._id,
      trackId:  emailRecord.trackId,
      aiResult: aiResult
    })

  } catch (err) {
    console.error('Submit error:', err)
    res.status(500).json({ error: err.message || 'Server error' })
  }
})

// ── GET /api/leads ─────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 }).limit(200)
    res.json(leads)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
