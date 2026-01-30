# How to Start the Teller System

## 🎯 Simple - Just One Command!

```bash
cd backend
npm start
```

**That's it!** Both backend and admin will start automatically.

---

## 📺 What You'll See

### Step 1: Backend Starts (2 seconds)
```
🚀 BACKEND SERVER RUNNING
Server running on port 3000
Local API:    http://localhost:3000
Network API:  http://192.168.1.13:3000
```

### Step 2: Admin Starts (3 seconds later)
```
📱 STARTING ADMIN DASHBOARD...
Starting admin dashboard in 3 seconds...

Admin Dashboard will be available at:
  Local:    http://localhost:8081
  Network:  http://192.168.1.13:8081
```

### Step 3: Admin Builds (10-20 seconds)
```
[Expo web build output...]
Compiled successfully!

You can now view your app in the browser.
  Local:            http://localhost:8081
  On Your Network:  http://192.168.1.13:8081
```

---

## 🌐 Access the Admin Dashboard

### From Your Computer:
Open browser → http://localhost:8081

### From Your Phone/Tablet:
Open browser → http://192.168.1.13:8081

### Login:
- Username: `admin`
- Password: `admin123`

---

## 🛑 How to Stop

Press `Ctrl+C` in the terminal - stops everything automatically!

---

## ✅ First Time Setup

Only need to do this once:

```bash
# Install backend dependencies
cd backend
npm install

# Install admin dependencies
cd ../admin
npm install

# Start everything
cd ../backend
npm start
```

---

## 💡 Tips

- **Wait 20-30 seconds** for admin to fully start
- **Check your IP** with `ipconfig` command
- **Firewall issues?** See AUTO_START_COMPLETE.md

---

**Super simple!** 🚀
