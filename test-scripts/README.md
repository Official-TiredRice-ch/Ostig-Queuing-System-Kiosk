# 🧪 Test Scripts Directory

Testing and debugging scripts for the Teller Queue Management System.

---

## 🔍 Diagnostic Scripts

### check-permissions.js
Check Bluetooth permissions for printer.

**Usage:**
```bash
node check-permissions.js
```

**Shows:**
- Required permissions
- How to grant permissions
- Permission status

---

### diagnose-printer.js
Diagnose printer connection issues.

**Usage:**
```bash
node diagnose-printer.js
```

**Checks:**
- Printer library status
- Bluetooth availability
- Paired devices
- Connection status

---

## 🧪 Test Scripts

### test-api.js
Test backend API endpoints.

**Usage:**
```bash
node test-api.js
```

**Tests:**
- Health check
- Queue operations
- Ticket generation
- Statistics

---

### test-database.js
Test database operations.

**Usage:**
```bash
node test-database.js
```

**Tests:**
- Database connection
- CRUD operations
- Migrations
- Data integrity

---

### test-printer.js
Test printer connection and basic printing.

**Usage:**
```bash
node test-printer.js
```

**Tests:**
- Printer detection
- Connection
- Basic print commands

---

### test-real-printer.js
Test real physical printer.

**Usage:**
```bash
node test-real-printer.js
```

**Tests:**
- Physical printer connection
- Real ticket printing
- ESC/POS commands

---

### test-bluetooth-package.js
Test Bluetooth printer package.

**Usage:**
```bash
node test-bluetooth-package.js
```

**Tests:**
- Package installation
- Library loading
- Bluetooth methods

---

## 🎯 Demo Scripts

### demo-printing-workflow.js
Demonstrates complete printing workflow.

**Usage:**
```bash
node demo-printing-workflow.js
```

**Shows:**
- Ticket generation
- Printing process
- Error handling

---

## 📋 Quick Testing

### Test Everything
```bash
node test-api.js
node test-database.js
node test-printer.js
```

### Diagnose Issues
```bash
node diagnose-printer.js
node check-permissions.js
```

### Test Real Printing
```bash
node test-real-printer.js
```

---

## 🔧 When to Use

**API not working?**
```bash
node test-api.js
```

**Database issues?**
```bash
node test-database.js
```

**Printer not found?**
```bash
node diagnose-printer.js
node check-permissions.js
```

**Printing not working?**
```bash
node test-printer.js
node test-real-printer.js
```

**Bluetooth issues?**
```bash
node test-bluetooth-package.js
node check-permissions.js
```

---

## 💡 Tips

- Run diagnostic scripts first to identify issues
- Test scripts show detailed console output
- Check console logs for error messages
- Use demo scripts to see expected behavior

---

**These scripts help you debug and test the system!**
