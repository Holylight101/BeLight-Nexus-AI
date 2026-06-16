# Belight Nexus AI — GitHub + Netlify Setup Guide

## Step 1: Create GitHub Repository

1. Go to **github.com** → Sign in → Click **"New"** (green button)
2. Repository name: `belight-nexus-ai`
3. Description: `The AI Workforce for Modern Businesses — Belight Nexus AI Platform`
4. Set to **Public** (so Netlify can connect for free)
5. Do NOT tick "Add README" (we already have files)
6. Click **"Create repository"**

---

## Step 2: Push Files to GitHub

After creating the repo, GitHub shows you commands. Use these exact commands:

```bash
cd belight-nexus-ai   # your project folder
git init
git add .
git commit -m "🚀 Belight Nexus AI v7.0 — Initial deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/belight-nexus-ai.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

---

## Step 3: Connect Netlify to GitHub

1. Go to **app.netlify.com**
2. Click **"Add new site"** → **"Import an existing project"**
3. Click **"GitHub"**
4. Authorize Netlify to access GitHub
5. Search for and select **belight-nexus-ai**
6. Build settings (auto-detected from netlify.toml):
   - Build command: *(leave empty)*
   - Publish directory: `.`
7. Click **"Deploy site"**

---

## Step 4: Set Site Name

1. Go to **Site Settings** → **General**
2. Click **"Change site name"**
3. Set to: `belightnexusai`
4. Your URL becomes: `https://belightnexusai.netlify.app`

---

## Step 5: Add AI API Key (REQUIRED for all AI features)

### Option A — Qwen (FREE — RECOMMENDED)
Get 1,000,000 free tokens/month:
1. Go to **dashscope.aliyun.com**
2. Sign up free (no credit card)
3. Go to **API Keys** → **Create API Key**
4. Copy the key

### Add to Netlify:
1. Netlify → your site → **Site Settings**
2. Click **"Environment variables"**
3. Click **"Add a variable"**
4. Key: `QWEN_API_KEY`
5. Value: paste your Qwen key
6. Click **Save**
7. Go to **Deploys** tab → **"Trigger deploy"**

### Option B — Anthropic Claude (if you have credits)
Same steps but Key: `ANTHROPIC_API_KEY`

---

## Step 6: Add Supabase URL to Auth

1. **supabase.com** → your project → **Authentication** → **URL Configuration**
2. Site URL: `https://belightnexusai.netlify.app`
3. Redirect URLs: `https://belightnexusai.netlify.app/**`
4. Save
5. Authentication → Providers → Email → **"Confirm email"** → **OFF** → Save

---

## Step 7: Test Everything

Visit these URLs in order:
- `belightnexusai.netlify.app` → Should show marketing page ✓
- `belightnexusai.netlify.app/auth.html` → Should show login ✓
- Sign in as `adeyinka846@gmail.com` → Should show dashboard ✓
- Click Agent Chat → type a message → Should get AI response ✓
- Click Free Audit → complete 5 questions → Should generate blueprint ✓
- Click Growth Engine (📣) → Generate content → Should generate posts ✓

---

## How Auto-Deploy Works (GitHub + Netlify CI/CD)

Once connected, every time you push to GitHub main branch:
1. Netlify automatically detects the change
2. Runs the build (takes ~10 seconds)
3. Deploys to `belightnexusai.netlify.app`
4. You never need to drag-and-drop again

To update the site:
```bash
git add .
git commit -m "your change description"
git push
```
That's it. Live in 10 seconds.

---

## Folder Structure (What Goes Where)

```
belight-nexus-ai/
├── marketing.html          ← Public homepage
├── auth.html               ← Login/Register
├── index.html              ← Smart router
├── dashboard.html          ← Client dashboard
├── agents.html             ← 13 AI agents
├── agent.html              ← AI chat
├── audit.html              ← Free AI audit
├── social.html             ← Growth Engine (founder only)
├── 404.html                ← Not found page
├── nexus.js                ← Core system
├── netlify.toml            ← Netlify config & routing
├── .gitignore              ← Git ignore rules
├── GITHUB_SETUP.md         ← This file
├── README.txt              ← Project documentation
└── netlify/
    └── functions/
        └── claude.js       ← AI proxy (supports Qwen + Anthropic + OpenAI)
```

---

## Founder Access

Sign in with `adeyinka846@gmail.com` to unlock:
- 📣 Growth Engine (social media content generator)
- Internal goals board
- All 13 AI agents
- Full founder navigation

---

**Built by Idris Adeyinka Aderemi · adeyinka846@gmail.com**
**Belight Nexus AI — The AI Workforce for Modern Businesses**
