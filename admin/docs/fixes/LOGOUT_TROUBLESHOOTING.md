# Logout Troubleshooting Guide

## Issue: Can't Logout

If the logout button isn't working, follow these steps to diagnose and fix the issue.

## Quick Fixes

### 1. Check if the Button is Visible
- Go to Settings screen
- Look for the logout button in the header (top right area)
- It should be a red button labeled "Logout"

### 2. Check Console for Errors
When you click logout, check the console/terminal for any error messages.

### 3. Verify AsyncStorage is Installed
```bash
cd admin
npm list @react-native-async-storage/async-storage
```

Should show version 2.2.0 or higher.

### 4. Restart the App
Sometimes the app needs a fresh restart:
```bash
# Stop the current process (Ctrl+C)
# Clear cache and restart
npm start -- --clear
```

## Detailed Debugging Steps

### Step 1: Test the Logout Function Directly

Add a console log to see if the function is being called:

In `admin/app/(tabs)/settings.tsx`, update the `handleLogout` function:

```typescript
const handleLogout = async () => {
  console.log('Logout button clicked!'); // Add this
  Alert.alert(
    'Logout',
    'Are you sure you want to logout?',
    [
      {
        text: 'Cancel',
        style: 'cancel',
        onPress: () => console.log('Logout cancelled'), // Add this
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          console.log('Logout confirmed!'); // Add this
          try {
            await logout();
            console.log('Logout successful!'); // Add this
            setTimeout(() => {
              router.replace('/login');
            }, 100);
          } catch (error) {
            console.error('Logout error:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
          }
        },
      },
    ]
  );
};
```

### Step 2: Check if User is Loaded

Add a console log to see if the user is available:

```typescript
export default function SettingsScreen() {
  const { user, logout } = useAuth();
  
  console.log('Current user:', user); // Add this
  
  // ... rest of code
}
```

### Step 3: Test AsyncStorage Directly

Create a test file `admin/test-storage.js`:

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

async function testStorage() {
  try {
    // Test write
    await AsyncStorage.setItem('@test_key', 'test_value');
    console.log('Write successful');
    
    // Test read
    const value = await AsyncStorage.getItem('@test_key');
    console.log('Read value:', value);
    
    // Test delete
    await AsyncStorage.removeItem('@test_key');
    console.log('Delete successful');
    
    console.log('AsyncStorage is working!');
  } catch (error) {
    console.error('AsyncStorage error:', error);
  }
}

testStorage();
```

Run it:
```bash
node admin/test-storage.js
```

### Step 4: Check Navigation

Test if router navigation works:

```typescript
// Add a test button in Settings
<ActionButton 
  label="Test Nav" 
  tone="neutral" 
  onPress={() => {
    console.log('Testing navigation...');
    router.push('/login');
  }} 
/>
```

## Common Issues and Solutions

### Issue 1: Button Not Visible
**Symptom**: Can't see the logout button

**Solution**: Check if the header is rendering properly. The button should be in the header section with the user badge.

**Fix**: Make sure you're scrolled to the top of the Settings screen.

### Issue 2: Alert Not Showing
**Symptom**: Nothing happens when clicking logout

**Solution**: Check if Alert is imported correctly.

**Fix**: Verify this import at the top of settings.tsx:
```typescript
import { Alert, ... } from 'react-native';
```

### Issue 3: AsyncStorage Not Working
**Symptom**: Error in console about AsyncStorage

**Solution**: Reinstall the package:
```bash
cd admin
npm uninstall @react-native-async-storage/async-storage
npm install @react-native-async-storage/async-storage
npm start -- --clear
```

### Issue 4: Navigation Not Working
**Symptom**: Logout works but doesn't redirect to login

**Solution**: Check if the router is imported correctly.

**Fix**: Verify this import:
```typescript
import { useRouter } from 'expo-router';
```

### Issue 5: State Not Updating
**Symptom**: Logout clears storage but user still appears logged in

**Solution**: The AuthContext might not be updating properly.

**Fix**: Check if the AuthProvider is wrapping the app in `app/_layout.tsx`:
```typescript
export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
```

## Manual Logout (Emergency Fix)

If nothing works, you can manually clear the session:

### On Web
1. Open browser console (F12)
2. Go to Application tab
3. Find Local Storage
4. Delete the `@admin_auth_user` key
5. Refresh the page

### On Mobile/Simulator
1. Uninstall the app
2. Reinstall it
3. This will clear all AsyncStorage data

## Testing the Fix

After applying any fix:

1. **Test Login**
   - Enter credentials
   - Should redirect to dashboard

2. **Test Logout**
   - Go to Settings
   - Click Logout
   - Confirm in dialog
   - Should redirect to login

3. **Test Persistence**
   - Login
   - Close app
   - Reopen app
   - Should still be logged in

4. **Test Logout Persistence**
   - Logout
   - Close app
   - Reopen app
   - Should show login screen

## Still Not Working?

If you've tried everything above and logout still doesn't work:

1. **Check the exact error message** in the console
2. **Share the error** with the development team
3. **Try the emergency manual logout** method above
4. **Check if you're on the latest code** - pull latest changes

## Code Reference

The logout flow involves these files:

1. **Settings Screen** (`app/(tabs)/settings.tsx`)
   - Logout button and handler

2. **Auth Context** (`contexts/AuthContext.tsx`)
   - Logout function that clears storage

3. **Root Layout** (`app/_layout.tsx`)
   - Navigation logic that redirects to login

All three must work together for logout to function properly.

## Quick Test Script

Run this to test if everything is set up correctly:

```bash
# Check if AsyncStorage is installed
npm list @react-native-async-storage/async-storage

# Check if files exist
ls admin/app/login.tsx
ls admin/contexts/AuthContext.tsx
ls admin/app/_layout.tsx

# Restart with clean cache
npm start -- --clear
```

---

**If you're still having issues, please provide:**
1. The exact error message from console
2. What happens when you click logout
3. Your platform (web/iOS/Android)
