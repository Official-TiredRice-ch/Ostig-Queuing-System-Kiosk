# Queue Integration Error Fix

## Error Description
```
JSON Parse error: Unexpected character: <
```

This error occurs when the backend returns HTML instead of JSON, typically because:
1. The endpoint doesn't exist (server not restarted)
2. There's a server error
3. The route isn't properly registered

## Solution

### Step 1: Restart the Backend Server

The new endpoint `/api/queue/stats/by-service` was added to the code, but the running server doesn't have it yet.

**Stop the current backend server** (Ctrl+C in the terminal where it's running)

**Start it again:**
```bash
cd backend
node server.js
```

### Step 2: Verify the Endpoint Works

Test the endpoint directly:
```bash
cd test-scripts
node test-queue-by-service.js
```

You should see JSON output like:
```json
[
  {
    "service_type": "CASHIER",
    "total": 2,
    "regular_waiting": 1,
    "priority_waiting": 1,
    "last_served_number": null,
    "last_served_time": null
  }
]
```

### Step 3: Add Sample Data (Optional)

If the queue is empty, add some test data:
```bash
cd test-scripts
node add-sample-queue-data.js
```

### Step 4: Test the App

Now launch the teller-caller app again. The services should load without errors.

## What Was Fixed

1. **Better Error Handling**: The API request now checks content-type before parsing
2. **Clearer Error Messages**: Shows what content type was received instead of JSON
3. **Response Preview**: Logs the first 200 characters of unexpected responses

## Troubleshooting

### If you still get errors:

1. **Check backend is running**: Visit `http://192.168.1.36:3000/health` in browser
2. **Check endpoint exists**: Visit `http://192.168.1.36:3000/api/queue/stats/by-service` in browser
3. **Check backend logs**: Look for errors in the terminal where backend is running
4. **Verify route is registered**: Check `backend/routes/queue.js` has the new endpoint

### Expected Backend Console Output

When you start the backend, you should see:
```
Available endpoints:
  GET  192.168.1.36:3000/api/queue
  POST 192.168.1.36:3000/api/queue
  GET  192.168.1.36:3000/api/queue/stats
  GET  192.168.1.36:3000/api/queue/stats/by-service  ← NEW!
```

If you don't see the new endpoint listed, the server needs to be restarted.