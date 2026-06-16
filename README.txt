╔══════════════════════════════════════════════════════════════╗
║      BELIGHT NEXUS AI — v7.0 COMPLETE REBUILD               ║
║      "The AI Workforce for Modern Businesses"               ║
║      Founder: Idris Adeyinka Aderemi                        ║
║      Email:   adeyinka846@gmail.com                         ║
╚══════════════════════════════════════════════════════════════╝

!! CRITICAL SETUP AFTER DEPLOY — DO THESE OR AI WON'T WORK !!
═══════════════════════════════════════════════════════════════

STEP 1 — Add Anthropic API Key to Netlify (REQUIRED for all AI)
──────────────────────────────────────────────────────────────
1. Go to app.netlify.com → your site → Site Settings
2. Click "Environment Variables" → "Add a variable"
3. Key:   ANTHROPIC_API_KEY
4. Value: your key from console.anthropic.com/settings/keys
5. Click Save → Trigger Redeploy (Deploys tab → Trigger deploy)

Without this key: Agent Chat shows errors, AI Audit uses fallback,
Social Generator fails. This is the ONLY setup required.

STEP 2 — Supabase URL Configuration (REQUIRED for auth)
────────────────────────────────────────────────────────
1. supabase.com → your project → Authentication → URL Configuration
2. Site URL: https://belightnexusai.netlify.app
3. Redirect URLs: https://belightnexusai.netlify.app/**
4. Save changes

STEP 3 — Confirm email OFF (for instant signup)
─────────────────────────────────────────────────
Authentication → Providers → Email → "Confirm email" toggle: OFF → Save

═══════════════════════════════════════════════════════════════
 FILES (13 total — deploy the FULL folder including netlify/)
═══════════════════════════════════════════════════════════════
marketing.html          Public homepage — world-facing, SEO, live AI chat
auth.html               Login / Register / Forgot Password (cloud auth)
index.html              Smart router → marketing (new) or dashboard (logged in)
dashboard.html          Client command center
agents.html             All 13 AI agents with filter and deploy modal
agent.html              AI Agent Chat — 7 specialist agents, powered by Claude
audit.html              Free AI Business Audit + custom blueprint generator
social.html             Growth Engine + Outreach Tracker (FOUNDER ONLY)
404.html                Custom not-found page
nexus.js                Core system (Supabase auth, nav, notifications, feedback)
netlify.toml            Netlify config (routes / to marketing, proxies /api/claude)
netlify/functions/claude.js   Claude API proxy (REQUIRED — do not delete)
README.txt              This file

═══════════════════════════════════════════════════════════════
 HOW ROUTING WORKS
═══════════════════════════════════════════════════════════════
belightnexusai.netlify.app/          → marketing.html (public)
belightnexusai.netlify.app/login     → auth.html
belightnexusai.netlify.app/signup    → auth.html
belightnexusai.netlify.app/dashboard → dashboard.html (requires login)
belightnexusai.netlify.app/agents    → agents.html (requires login)
belightnexusai.netlify.app/api/claude → Netlify function (Claude proxy)

═══════════════════════════════════════════════════════════════
 FOUNDER ACCESS
═══════════════════════════════════════════════════════════════
Sign in with adeyinka846@gmail.com
→ Nav shows: Dashboard · Agents · Chat · Audit · 📣 Growth · 🌐 Public
→ Dashboard shows your founder goals board (internal roadmap)
→ social.html accessible (all other users redirected to dashboard)
→ Growth Engine: generate content for 6 platforms + outreach tracker
→ Sidebar shows "Founder Only" section

═══════════════════════════════════════════════════════════════
 DEPLOY TO NETLIFY
═══════════════════════════════════════════════════════════════
1. Download belight-nexus-v7.zip
2. Go to app.netlify.com → your site → Deploys tab
3. Drag and drop the ZIP file
4. Wait 30 seconds for deployment
5. Add ANTHROPIC_API_KEY in Site Settings → Environment Variables
6. Trigger redeploy
7. Visit belightnexusai.netlify.app — marketing page loads immediately

© 2025 Belight Nexus AI. All rights reserved.
