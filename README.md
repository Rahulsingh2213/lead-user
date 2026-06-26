# LeadFlow — Automated Lead Management & Email Tracking System

React (frontend) + Node.js/Express (backend) + MongoDB (database)

---

## Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18   |
| Backend  | Node.js + Express |
| Database | MongoDB Atlas (free tier works) |
| Email    | Nodemailer + Gmail App Password |
| AI       | Anthropic Claude API |

---

## Quick Start

### 1. Clone / unzip the project

```bash
cd leadflow-react
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Set up MongoDB Atlas (free)

1. Go to https://mongodb.com/atlas → create a free cluster
2. Click **Connect** → **Drivers** → copy the connection string
3. Replace `<password>` with your DB user password

### 4. Set up Gmail App Password (for sending emails)

1. Enable 2-Step Verification on your Google account
2. Go to **Google Account → Security → App Passwords**
3. Generate a new app password for "Mail"
4. Copy the 16-character password

### 5. Get Anthropic API key

1. Go to https://console.anthropic.com
2. Create an API key

### 6. Configure environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
MONGODB_URI=mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/leadflow
PORT=5000
CLIENT_URL=http://localhost:3000

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_FROM=your_gmail@gmail.com

ANTHROPIC_API_KEY=sk-ant-your_key_here

# Where the tracked link in the email redirects to:
TRACKED_REDIRECT_URL=https://your-website.com
```

### 7. Run in development

```bash
# From the root leadflow-react/ folder:
npm run dev
```

This starts:
- **React** on http://localhost:3000
- **Express** on http://localhost:5000

---

## How it works

### Lead submission flow
```
User fills form → POST /api/leads/submit
  → Runs AI classification (Anthropic)
  → Saves lead to MongoDB
  → Creates email tracking record in MongoDB
  → Sends personalized HTML email via Nodemailer
  → Returns result to React
```

### Email open tracking
Each email contains a 1×1 transparent GIF pixel:
```
<img src="http://yourserver.com/api/track/open/:trackId">
```
When the email client loads the image → GET `/api/track/open/:trackId` → MongoDB update.

### Link click tracking
The CTA button in the email points to:
```
http://yourserver.com/api/track/click/:trackId
```
When clicked → records click in MongoDB → redirects user to `TRACKED_REDIRECT_URL`.

---

## Deploy to production

### Option A: Railway (easiest, free tier)

1. Push code to GitHub
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Add environment variables in Railway dashboard
4. Set `NODE_ENV=production` — Express will serve the React build
5. Run `npm run build` as the build command

### Option B: Render

1. Push to GitHub
2. Create a **Web Service** on https://render.com
3. Build command: `cd client && npm install && npm run build && cd ../server && npm install`
4. Start command: `cd server && node index.js`
5. Add environment variables

### Option C: VPS (Ubuntu)

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and install
git clone your-repo && cd leadflow-react
npm run install:all
cd client && npm run build

# Run with PM2
npm install -g pm2
cd ../server
NODE_ENV=production pm2 start index.js --name leadflow
pm2 save && pm2 startup
```

---

## Project structure

```
leadflow-react/
├── client/                  # React frontend
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js           # Main app + navigation
│       ├── index.js         # React entry point
│       ├── index.css        # All styles
│       ├── components/
│       │   ├── CaptureForm.js   # Lead submission form
│       │   ├── LeadsPage.js     # All leads table
│       │   ├── EmailsPage.js    # Email open/click tracking
│       │   └── DashboardPage.js # Analytics + charts
│       └── utils/
│           ├── api.js       # Fetch helpers
│           └── toast.js     # Toast notifications
│
└── server/                  # Express backend
    ├── index.js             # Server entry + MongoDB connection
    ├── models/
    │   ├── Lead.js          # MongoDB Lead schema
    │   └── EmailRecord.js   # MongoDB EmailRecord schema
    └── routes/
        ├── leads.js         # POST /api/leads/submit, GET /api/leads
        └── track.js         # Open pixel, click redirect, stats
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/leads/submit` | Submit lead, trigger email + AI |
| GET  | `/api/leads` | Fetch all leads |
| GET  | `/api/track/open/:trackId` | Email open pixel |
| GET  | `/api/track/click/:trackId` | Click tracker + redirect |
| GET  | `/api/track/emails` | All email records |
| GET  | `/api/track/stats` | Aggregated dashboard stats |
