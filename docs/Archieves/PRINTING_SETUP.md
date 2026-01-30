# Bluetooth Printing Setup Guide

## 📱 How to Use Bluetooth Printing

### Step 1: Pair Your Printer
1. Go to your phone's **Settings** → **Bluetooth**
2. Turn on Bluetooth
3. Turn on your **POS58D9168** printer
4. Pair the printer (it should appear as "POS58D9168")
5. Enter PIN if asked (usually `0000` or `1234`)

### Step 2: Open the App
1. The app will automatically try to connect to POS58D9168
2. You'll see printer status at the top of the screen

### Step 3: Print Tickets
1. Select a service (Teller, Salary Loan, etc.)
2. The ticket will automatically print to your POS58D9168 printer
3. The ticket shows:
   - Service type
   - Ticket number (large)
   - Date and time
   - Instructions

## 🔧 Troubleshooting

### Printer Not Connecting
- Make sure POS58D9168 is paired in Bluetooth settings
- Turn printer off and on again
- Restart the app
- Check printer has paper and battery

### Print Failed Error
- Check Bluetooth is enabled
- Make sure printer is turned on
- Verify printer is paired (not just discovered)
- Try unpairing and pairing again

### Ticket Saved But Not Printed
- The ticket is still saved in the queue
- You can manually print it later from the teller dashboard
- Check printer connection and try again

## 📋 Supported Printers

Currently configured for:
- **POS58D9168** (primary)
- Other ESC/POS compatible thermal printers

## 🎯 Features

- ✅ Auto-connect to POS58D9168
- ✅ Automatic ticket printing
- ✅ Professional ticket format
- ✅ Paper cut after printing
- ✅ Error handling with user-friendly messages
- ✅ Ticket saved even if print fails

## 🔄 When to Use EAS Update vs EAS Build

### Use EAS Update (Free, Instant):
- JavaScript code changes
- UI changes
- Logic updates
- Bug fixes in JS code

### Use EAS Build (Limited, Takes Time):
- Adding new native modules (like Bluetooth)
- Changing Android/iOS permissions
- Updating native dependencies
- First-time printer setup

## 📞 Support

If you have issues:
1. Check printer is paired in Bluetooth settings
2. Restart the printer
3. Restart the app
4. Check the printer has paper