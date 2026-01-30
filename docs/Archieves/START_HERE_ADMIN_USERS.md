# 🚀 START HERE - Admin User Creation

## ⚡ Quick Start (Copy & Paste)

### Step 1: Install bcrypt
```bash
cd backend
npm install bcrypt
```

### Step 2: Start Backend
```bash
npm start
```

**A default admin account will be created automatically!**

### Step 3: Login with Default Admin
1. Open browser: `http://localhost:8081`
2. Login with:
   - **Username:** `admin`
   - **Password:** `admin123`

**Done!** 🎉

---

## 🔑 Default Admin Credentials

When you start the backend for the first time, a default admin account is automatically created:

```
Username: admin
Password: admin123
```

⚠️ **IMPORTANT:** Change this password after first login for security!

---

## 🎯 What You Can Do Now

### Login with Default Admin
- Username: `admin`
- Password: `admin123`
- Access all admin features immediately

### Create More Admin Accounts
- Go to Settings tab
- Click "Create" button in Admin Account Creation
- Fill in name, email, username, password
- Password is automatically encrypted with bcrypt
- Account saved to database

### Change Default Password
- Go to Settings tab
- Click "Edit" next to admin account (coming soon)
- Or delete default admin and create new one

### Delete Admin Account
- Click "Delete" button next to any account
- Confirm deletion
- Account removed from database

---

## 🔐 Security

✅ Default admin created only if no accounts exist  
✅ Passwords encrypted with bcrypt (10 salt rounds)  
✅ Never stored in plain text  
✅ Secure login verification  
✅ Form validation  

---

## 📝 Create Additional Accounts

After logging in with default admin, create more accounts:

```
Name: Your Name
Email: your.email@example.com
Username: yourusername
Password: yourpassword
```

---

## 🗄️ Check Database

View your accounts:
```bash
cd backend
node inspect-database.js
```

Or use DB Browser to open `backend/database/teller.db`

---

## 📚 Need More Info?

- Quick Setup: `backend/SETUP_ADMIN_USERS.md`
- Full Documentation: `admin/docs/features/ADMIN_USER_CREATION.md`
- Summary: `ADMIN_USER_CREATION_COMPLETE.md`

---

## ⚠️ Important

**You MUST install bcrypt first!**

```bash
cd backend
npm install bcrypt
```

Without bcrypt, the backend will crash when trying to create accounts.

---

## 🔄 What Happens on First Start

1. Backend starts
2. Creates database tables
3. Checks if any admin accounts exist
4. If none exist, creates default admin:
   - Username: `admin`
   - Password: `admin123` (encrypted with bcrypt)
5. Displays credentials in console
6. You can login immediately!

---

**That's it! Login with admin/admin123 and start managing your system.** 🚀
