# How to Start Backend Server

## The Problem
Sometimes when you restart the server, you get "port already in use" error because the old process is still running.

## Solution 1: Use the Clean Start Script (Recommended)

```bash
npm run dev:clean
```

This will automatically kill any process on port 5001 before starting.

## Solution 2: Manual Stop (Windows)

1. **Find the process:**
   ```bash
   netstat -ano | findstr :5001
   ```

2. **Kill it:**
   ```bash
   taskkill /F /PID <PID_NUMBER>
   ```

3. **Then start:**
   ```bash
   npm run dev
   ```

## Solution 3: Use the Batch File (Windows)

Double-click `start.bat` or run:
```bash
start.bat
```

## Solution 4: Properly Stop the Server

**In your terminal where the server is running:**
- Press `Ctrl + C` to stop
- Wait 2-3 seconds
- Then start again with `npm run dev`

**If Ctrl+C doesn't work:**
- Close the terminal window
- Open a new terminal
- Then start the server

## Quick Fix Command

If port is stuck, run this in a new terminal:
```bash
cd social-media-app/backend
npm run kill-port
npm run dev
```

