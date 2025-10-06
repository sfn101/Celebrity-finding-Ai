# 🔧 Frontend-Backend Connection Troubleshooting Guide

## ✅ Current Status Check

Your setup appears to be correctly configured, but here's how to verify everything is working:

### 1. **Verify Both Servers Are Running**

```bash
# Check if backend is running (should show Python process)
ps aux | grep python | grep app.py

# Check if frontend is running (should show node/vite process)
ps aux | grep node | grep vite

# Check ports are listening
ss -tlnp | grep -E ":3000|:5000"
```

Expected output:

- Backend: `0.0.0.0:5000` (Python process)
- Frontend: `*:3000` (Node process)

### 2. **Test Backend API Directly**

```bash
# Test health endpoint
curl -s http://localhost:5000/api/health

# Test chat endpoint with CORS headers
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:3000" \
  -d '{"message": "Albert Einstein"}' \
  -s
```

Expected responses:

- Health: `{"status":"healthy","message":"Celebrity Chatbot API is running"}`
- Chat: Should return celebrity data for Albert Einstein

### 3. **Check Frontend Environment**

Open browser console at `http://localhost:3000` and look for:

```javascript
// Should see in console:
🔧 Environment Debug Info:
VITE_API_URL: http://localhost:5000
🔗 ApiService initialized with baseUrl: http://localhost:5000
```

### 4. **Test Connection from Browser**

Visit: `http://localhost:3000/connection-test.html`

This page will automatically test:

- Health check endpoint
- Chat API functionality
- All celebrities endpoint

## 🚨 **Common Issues & Solutions**

### Issue 1: "Failed to connect to server"

**Cause**: Backend not running or wrong port
**Solution**:

```bash
cd /mnt/e/dev/geeks-institute/openai_pj
./start_backend.sh
# OR
uv run python app.py
```

### Issue 2: "CORS error"

**Cause**: Missing CORS headers (already fixed in your setup)
**Verification**: Check that backend responses include:

- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET,PUT,POST,DELETE,OPTIONS`

### Issue 3: "Environment variable not found"

**Cause**: `.env` file not loaded
**Solution**: Restart frontend after creating/editing `.env`:

```bash
cd frontend
# Stop current process (Ctrl+C)
npm run dev
```

### Issue 4: Frontend shows "Loading..." indefinitely

**Cause**: JavaScript errors or API calls failing
**Solution**:

1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests

## 🧪 **Manual Testing Steps**

1. **Open browser** to `http://localhost:3000`
2. **Open DevTools** (F12) and go to Console tab
3. **Search for a celebrity** (e.g., "Albert Einstein")
4. **Check console output** for:
   - API request logs (should see 🌐 Making API request...)
   - Connection test results
   - Any error messages

## 📋 **Quick Fix Checklist**

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] `.env` file exists with `VITE_API_URL=http://localhost:5000`
- [ ] No CORS errors in browser console
- [ ] No JavaScript errors in browser console
- [ ] API endpoints respond correctly (test with curl)

## 🔄 **Reset Everything (Last Resort)**

If nothing works, try a complete restart:

```bash
# Stop everything
pkill -f "python.*app.py"
pkill -f "vite"

# Start backend
cd /mnt/e/dev/geeks-institute/openai_pj
./start_backend.sh &

# Wait 3 seconds
sleep 3

# Start frontend
cd frontend
npm run dev
```

## 🆘 **Get Help**

If you're still having issues:

1. **Check browser console** (F12 > Console) for specific error messages
2. **Test with curl** commands above to isolate frontend vs backend issues
3. **Use connection test page** at `http://localhost:3000/connection-test.html`
4. **Check that your `.env` file** in frontend folder contains:
   ```
   VITE_API_URL=http://localhost:5000
   ```

The connection should be working! If you're still seeing issues, the browser console and connection test page will help identify the specific problem.
