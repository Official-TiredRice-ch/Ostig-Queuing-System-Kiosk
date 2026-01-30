# Setup Admin Users - Quick Start

## 🚀 Quick Setup (2 Steps)

### Step 1: Install bcrypt

```bash
cd backend
npm install bcrypt
```

### Step 2: Start Backend

```bash
npm start
```

**That's it!** A default admin account is automatically created.

---

## 🔑 Default Admin Credentials

```
Username: admin
Password: admin123
```

⚠️ **Change this password after first login!**

---

## 🎯 Login Now

1. Open admin dashboard: `http://localhost:8081`
2. Login with `admin` / `admin123`
3. Go to **Settings** tab to create more accounts

---

## 🔐 What Happens Automatically

When you start the backend:
1. ✅ Creates database tables
2. ✅ Checks if any admin accounts exist
3. ✅ If none exist, creates default admin
4. ✅ Password is encrypted with bcrypt
5. ✅ Displays credentials in console

---

## 🔐 What Was Added

### Backend
- ✅ `/api/admin` routes for CRUD operations
- ✅ Password encryption using bcrypt
- ✅ Login endpoint with password verification
- ✅ Default admin creation on first start
- ✅ Validation and error handling

### Frontend
- ✅ CreateAdminModal component
- ✅ Settings page integration
- ✅ Real-time data from database
- ✅ Delete functionality
- ✅ Login with encrypted passwords

---

## 📝 Create More Admins

After logging in:
1. Go to **Settings** tab
2. Click **Create** button
3. Fill in the form:
   ```
   Name: Your Name
   Email: your.email@example.com
   Username: yourusername
   Password: yourpassword
   ```
4. Click **Create Account**

---

## 🗄️ Database

Accounts are stored in `accounts` table with bcrypt hashed passwords.

Check with:
```bash
node inspect-database.js
```

---

## 📚 Full Documentation

See `admin/docs/features/ADMIN_USER_CREATION.md` for complete details.

---

## 🔄 Reset to Default Admin

If you lose access, delete the database and restart:
```bash
# Delete database
rm database/teller.db

# Restart backend
npm start
```

Default admin will be recreated automatically.

---

**That's it! Login with admin/admin123 and start using the system.** 🎉
