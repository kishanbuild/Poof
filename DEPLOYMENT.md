# 🚀 Deployment Guide: VibeRoom Chat Application

This guide covers deploying the VibeRoom chat application with:
- **Frontend**: Vercel (Next.js)
- **WebSocket Server**: Render

## 📋 Prerequisites

- [GitHub](https://github.com) account
- [Vercel](https://vercel.com) account
- [Render](https://render.com) account
- [MongoDB Atlas](https://cloud.mongodb.com) account (optional, for persistence)

## 🏗️ Architecture Overview

```
┌─────────────────┐     WebSocket     ┌──────────────────┐
│   Vercel        │ ←───────────────→ │   Render         │
│   (Frontend)    │                   │   (WebSocket)    │
│   Next.js App   │                   │   Node.js Server │
└─────────────────┘                   └──────────────────┘
```

## 🚀 Part 1: Deploy WebSocket Server to Render

### Step 1: Prepare WebSocket Server

1. **Create a separate repository** for the WebSocket server (recommended) or deploy from the same repo
2. **Required files for WebSocket deployment**:
   - `server.ws.ts` - Main WebSocket server
   - `package.json` - Dependencies
   - `.env.render` - Environment variables template

### Step 2: Deploy to Render

1. **Login to Render** and click "New +"
2. **Select "Web Service"**
3. **Connect your GitHub repository**
4. **Configure the service**:

   ```yaml
   Name: viberoom-websocket-server
   Environment: Node
   Branch: main (or your deploy branch)
   Build Command: bun install --frozen-lockfile
   Start Command: bun run server.ws.ts
   ```

5. **Set Environment Variables**:
   ```bash
   WS_PORT=10000
   NODE_ENV=production
   PERSIST_CHAT=false
   # Optional: If using MongoDB persistence
   # DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/chat
   ```

6. **Deploy** - Render will automatically build and deploy your WebSocket server

7. **Note the WebSocket URL** - Will be something like:
   ```
   wss://viberoom-websocket-server.onrender.com
   ```

### Step 3: Test WebSocket Server

Visit your Render dashboard to verify:
- ✅ Build successful
- ✅ Deploy successful  
- ✅ Health check passing (if configured)
- ✅ Logs show: `[WS] Server running on port 10000`

## 🌐 Part 2: Deploy Frontend to Vercel

### Step 1: Update Environment Variables

1. **Update `vercel.json`** with your WebSocket server URL:
   ```json
   {
     "env": {
       "NEXT_PUBLIC_WS_URL": "wss://your-websocket-server.onrender.com"
     }
   }
   ```

### Step 2: Deploy to Vercel

#### Option A: Vercel CLI (Recommended)

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy from project root**:
   ```bash
   vercel
   ```

4. **Follow the prompts**:
   - Link to existing project? `N`
   - What's your project's name? `viberoom`
   - In which directory is your code located? `./`
   - Want to override settings? `N`

5. **Set production environment variables**:
   ```bash
   vercel env add NEXT_PUBLIC_WS_URL
   # Enter: wss://your-websocket-server.onrender.com
   
   vercel env add NEXT_PUBLIC_APP_URL  
   # Enter: https://your-app.vercel.app
   ```

6. **Deploy to production**:
   ```bash
   vercel --prod
   ```

#### Option B: Vercel Dashboard

1. **Login to Vercel Dashboard**
2. **Click "Add New..." → "Project"**
3. **Import your GitHub repository**
4. **Configure Project**:
   ```yaml
   Framework Preset: Next.js
   Build Command: bun run build
   Output Directory: .next
   Install Command: bun install
   ```

5. **Set Environment Variables**:
   ```bash
   NEXT_PUBLIC_WS_URL=wss://your-websocket-server.onrender.com
   NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
   ```

6. **Deploy**

### Step 3: Update CORS Settings

After getting your Vercel URL, update your WebSocket server environment variables in Render:

```bash
CORS_ORIGINS=https://your-app.vercel.app,http://localhost:3000
```

## ✅ Part 3: Final Configuration

### Update URLs in Configuration Files

1. **In `vercel.json`**:
   ```json
   {
     "env": {
       "NEXT_PUBLIC_WS_URL": "wss://viberoom-websocket-server.onrender.com"
     },
     "rewrites": [
       {
         "source": "/ws/(.*)",
         "destination": "https://viberoom-websocket-server.onrender.com/$1"
       }
     ]
   }
   ```

2. **In Render Environment Variables**:
   ```bash
   CORS_ORIGINS=https://viberoom.vercel.app
   ```

### Test End-to-End

1. **Visit your Vercel app** (e.g., `https://viberoom.vercel.app`)
2. **Open browser console** and verify:
   - ✅ No WebSocket connection errors
   - ✅ No 404 errors in network tab
   - ✅ Messages send and receive successfully
   - ✅ Users can join/leave rooms
   - ✅ Nostalgic sounds play for join/leave events

## 🔧 Part 4: Advanced Configuration (Optional)

### Custom Domain Setup

#### For Vercel (Frontend):
1. **Add domain in Vercel dashboard**
2. **Update DNS records** as instructed
3. **SSL automatically provisioned**

#### For Render (WebSocket):
1. **Add custom domain in Render dashboard** 
2. **Update DNS with CNAME record**
3. **Update frontend environment variables**

### Database Persistence (Optional)

If you want to persist chat messages:

1. **Create MongoDB Atlas cluster**
2. **Update environment variables**:
   ```bash
   # Render (WebSocket Server)
   PERSIST_CHAT=true
   DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/chat
   
   # Vercel (Frontend) - only needed if using Prisma in API routes
   DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/chat
   ```

3. **Run Prisma migrations** (if needed):
   ```bash
   npx prisma db push
   ```

### Monitoring & Analytics

1. **Vercel Analytics** (built-in)
2. **Render Metrics** (built-in)  
3. **Custom logging** via console.log (viewable in dashboards)

## 🚨 Troubleshooting

### Common Issues:

**WebSocket Connection Failed**
```
❌ Error: WebSocket connection failed
✅ Solution: Check NEXT_PUBLIC_WS_URL and CORS_ORIGINS
```

**Build Failures**
```
❌ Error: Build command failed
✅ Solution: Ensure bun is available or use npm/yarn
```

**Environment Variables Not Working**
```
❌ Error: process.env.NEXT_PUBLIC_WS_URL is undefined
✅ Solution: Prefix client variables with NEXT_PUBLIC_
```

**CORS Errors**
```
❌ Error: CORS policy blocked WebSocket
✅ Solution: Add your Vercel domain to CORS_ORIGINS
```

### Health Check Endpoints:

- **WebSocket Server**: `https://your-websocket-server.onrender.com/health`
- **Frontend**: `https://your-app.vercel.app/api/health` (if implemented)

## 📊 Performance & Scaling

### Free Tier Limitations:

**Render Free Tier**:
- Spins down after 15 minutes of inactivity
- 512MB RAM, shared CPU
- Good for development/testing

**Vercel Hobby Plan**:
- 100GB bandwidth/month
- Unlimited requests
- Excellent for production

### Upgrade Recommendations:

- **High traffic**: Upgrade Render to paid plan
- **Custom domains**: Available on both platforms
- **Database**: MongoDB Atlas M0 (free) → M2+ for production

## 🎉 Deployment Complete!

Your VibeRoom chat application should now be fully deployed and accessible worldwide!

- **Frontend**: `https://viberoom.vercel.app`
- **WebSocket**: `wss://viberoom-websocket-server.onrender.com`

### Post-Deployment Checklist:

- [ ] WebSocket connection working
- [ ] Messages sending/receiving  
- [ ] File uploads working
- [ ] Voice messages working
- [ ] Join/leave sounds playing
- [ ] Multiple users can chat simultaneously
- [ ] Mobile responsive
- [ ] PWA features working

---

## 📞 Support

If you encounter issues:

1. **Check logs** in Vercel/Render dashboards
2. **Verify environment variables** are set correctly
3. **Test locally** first with production URLs
4. **Check browser console** for client-side errors

Happy chatting! 🎊
