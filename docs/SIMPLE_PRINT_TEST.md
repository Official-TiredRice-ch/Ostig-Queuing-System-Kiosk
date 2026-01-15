# 🖨️ Simple Bluetooth Printer Test

## ✅ What I Did

I simplified everything! No more complex code, just:
1. Scan for paired Bluetooth printers (imin, thermal, pos, etc.)
2. Connect to the first one found
3. Print simple text ticket when you press buttons

---

## 🚀 How to Test

### Step 1: Make Sure Your Printer is Paired
1. Go to **Settings → Bluetooth** on your imin device
2. Find your thermal printer
3. Make sure it says **"Connected"** (not just "Paired")

### Step 2: Open Your Teller App
1. Open the teller app
2. Go to **Regular** or **Priority** dashboard
3. Press any service button (like **Verification**)

### Step 3: Watch What Happens
The app will:
1. Auto-scan for paired printers
2. Auto-connect to your imin/thermal printer
3. Print the ticket immediately

---

## 📱 Console Messages to Look For

### ✅ SUCCESS:
```
✅ Bluetooth printer library loaded
🔍 Scanning for printers...
📱 Paired devices: [...]
🖨️ Found printers: [your imin printer]
🔌 Connecting to: [printer name]
✅ Connected to printer
🖨️ Printing ticket: V-1
📄 Sending to printer...
✅ TICKET PRINTED!
```

### ❌ PROBLEMS:

**If you see:**
```
❌ Bluetooth printer library not found
```
**Fix:** Install the library
```bash
cd teller
npm install react-native-bluetooth-escpos-printer
```

**If you see:**
```
⚠️ No printers found
```
**Fix:** 
- Make sure printer is paired in Bluetooth settings
- Check printer name contains "imin", "printer", "thermal", or "pos"

**If you see:**
```
❌ Connection failed
```
**Fix:**
- Grant Bluetooth permissions in Settings → Apps → Your App
- Make sure printer is turned on
- Try unpairing and re-pairing the printer

---

## 🎫 What Will Print

When you press a button, your printer will print:

```
================================
      QUEUE TICKET
================================

Service: Verification

V-1

Jan/13/2026 11:33:23 AM

Please wait for your number
to be called.

Thank you!


```

Simple text, no fancy formatting, just like you wanted!

---

## 🔧 Troubleshooting

### Printer not printing?

1. **Check console logs** - what messages do you see?
2. **Test with Bluetooth Terminal app** - can you print "Hello" from there?
3. **Check permissions** - Settings → Apps → Your App → Permissions
4. **Restart everything** - close app, turn printer off/on, try again

### Still not working?

Tell me:
1. What console messages do you see?
2. What's your printer name in Bluetooth settings?
3. Does Bluetooth Terminal app work with your printer?

---

## 🎉 That's It!

No more complex setup. Just:
1. Pair your printer in Bluetooth settings
2. Press a button in the app
3. Ticket prints!

Try it now and let me know what happens! 🖨️