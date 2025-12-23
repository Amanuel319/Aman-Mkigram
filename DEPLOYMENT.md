# Deployment Guide for Social Media App

## Overview

This app has **2 parts** that need to be deployed separately:
1. **Frontend (React)** → Deploy to **Vercel** ✅
2. **Backend (Node.js/Express)** → Deploy to **Render/Railway/Heroku** ✅
3. **Database (MongoDB)** → Use **MongoDB Atlas** (Free) ✅

**YES, users CAN communicate after deployment!** All features (chat, posts, stories) will work.

---

## Step 1: Deploy Backend (IMPORTANT - Do this first!)

### Option A: Render (Recommended - Free)

1. **Create MongoDB Atlas Database:**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up (free)
   - Create a cluster (free tier)
   - Click "Connect" → "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/socialmedia`)

2. **Deploy Backend to Render:**
   - Go to https://render.com
   - Sign up (free)
   - Click "New" → "Web Service"
   - Connect your GitHub repository
   - Select the `social-media-app/backend` folder
   - Settings:
     - **Name:** `social-media-backend` (or any name)
     - **Environment:** `Node`
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
     - **Plan:** Free
   - Add Environment Variables:
     ```
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/socialmedia
     PORT=10000
     JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
     NODE_ENV=production
     ```
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Copy your backend URL (e.g., `https://social-media-backend.onrender.com`)

### Option B: Railway (Alternative)

1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repo and `backend` folder
5. Add environment variables (same as Render)
6. Deploy and copy the URL

---

## Step 2: Deploy Frontend to Vercel

1. **Update Frontend Environment:**
   - In your project, create `frontend/.env.production`:
     ```
     VITE_API_URL=https://your-backend-url.onrender.com
     ```
   - Replace `https://your-backend-url.onrender.com` with your actual backend URL from Step 1

2. **Deploy to Vercel:**
   - Go to https://vercel.com
   - Sign up with GitHub
   - Click "Add New Project"
   - Import your GitHub repository
   - **Root Directory:** Select `social-media-app/frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variables:**
     ```
     VITE_API_URL=https://your-backend-url.onrender.com
     ```
   - Click "Deploy"
   - Wait for deployment (2-3 minutes)
   - Copy your frontend URL (e.g., `https://your-app.vercel.app`)

---

## Step 3: Update Backend CORS

After getting your Vercel frontend URL, update backend CORS:

1. Go to your Render/Railway dashboard
2. Find your backend service
3. Go to "Environment" tab
4. Add/Update:
   ```
   FRONTEND_URL=https://your-app.vercel.app
   ```
5. Update `backend/server.js` CORS to:
   ```javascript
   app.use(cors({
     origin: process.env.FRONTEND_URL || 'http://localhost:3000',
     credentials: true
   }));
   ```
6. Redeploy backend

---

## Step 4: Test Communication

1. Open your Vercel frontend URL
2. Register a new account
3. Create a post
4. Try chatting with another user
5. Everything should work! ✅

---

## Important Notes

### File Uploads (Images/Videos)
- Render free tier has **ephemeral storage** (files deleted after restart)
- For production, use **Cloudinary** or **AWS S3** for file storage
- Or upgrade Render to paid plan for persistent storage

### MongoDB Atlas
- Free tier: 512MB storage
- Enough for testing and small apps
- Upgrade when you need more

### Backend URL
- Render free tier: Backend sleeps after 15 min inactivity
- First request after sleep takes ~30 seconds (cold start)
- Consider Railway or paid Render for always-on backend

---

## Quick Checklist

- [ ] MongoDB Atlas database created
- [ ] Backend deployed to Render/Railway
- [ ] Backend URL copied
- [ ] Frontend `.env.production` created with backend URL
- [ ] Frontend deployed to Vercel
- [ ] Backend CORS updated with Vercel URL
- [ ] Tested registration/login
- [ ] Tested creating posts
- [ ] Tested chat functionality

---

## Troubleshooting

**"Cannot connect to backend"**
- Check backend URL in frontend `.env.production`
- Make sure backend is running (check Render/Railway dashboard)
- Check CORS settings in backend

**"MongoDB connection error"**
- Verify MongoDB Atlas connection string
- Check IP whitelist in MongoDB Atlas (allow all IPs: `0.0.0.0/0`)

**"Images not loading"**
- Render free tier deletes files on restart
- Consider using Cloudinary for image storage

---

## Need Help?

If something doesn't work:
1. Check browser console for errors
2. Check backend logs in Render/Railway dashboard
3. Verify all environment variables are set correctly
4. Make sure backend URL doesn't have trailing slash

