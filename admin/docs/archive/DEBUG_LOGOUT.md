# Debug Logout Issue

## What I Changed

I've added detailed console logging to track the logout flow through all components:

1. **Settings Screen** - Logs when button is clicked and navigation is called
2. **AuthContext** - Logs when storage is cleared and user is set to null
3. **Root Layout** - Logs navigation decisions and redirects

## How to Test

### Step 1: Restart the App with Console Open

```bash
cd admin
npm start
```

Make sure your browser console (F12) or terminal is visible to see the logs.

### Step 2: Login

1. Enter credentials: `admin` / `admin123`
2. Click "Sign In"
3. You should see in console:
   ```
   Navigation check: {isAuthenticated: true, ...}
   ```

### Step 3: Go to Settings

1. Click the "Settings" tab
2. You should see your username and the red "Logout" button in the header

### Step 4: Click Logout

1. Click the red "Logout" button
2. A confirmation dialog should appear
3. Click "Logout" in the dialog

### Step 5: Watch the Console

You should see this sequence in the console:

```
Settings: Logout button clicked
Settings: Logout confirmed
Settings: Calling logout function...
AuthContext: Starting logout...
AuthContext: Storage cleared
AuthContext: User set to null
Settings: Logout complete, waiting before navigation...
Settings: Navigating to /login
Settings: Navigation called
Navigation check: {isAuthenticated: false, isLoading: false, segments: [...], inAuthGroup: true}
Redirecting to login...
```

## What to Look For

### ✅ If you see all these logs:
The logout is working! If you're not being redirected, there might be a navigation issue.

### ❌ If logs stop at "Settings: Logout button clicked":
The Alert dialog might not be showing. Try clicking the button again.

### ❌ If logs stop at "Settings: Calling logout function...":
The logout function is failing. Check for AsyncStorage errors.

### ❌ If you see "AuthContext: User set to null" but no "Redirecting to login...":
The navigation logic isn't detecting the auth state change.

### ❌ If you see "Redirecting to login..." but nothing happens:
The router.replace() call isn't working.

## Common Issues and Fixes

### Issue 1: No Console Logs at All

**Problem**: Console isn't showing logs

**Fix**:
- On web: Press F12 to open browser console
- On mobile: Check the terminal where you ran `npm start`
- Make sure you're looking at the right console tab

### Issue 2: "Cannot read property 'replace' of undefined"

**Problem**: Router isn't available

**Fix**: Make sure you're using the latest code. The router should be imported from 'expo-router'.

### Issue 3: Logs show everything but no redirect

**Problem**: Navigation isn't working

**Fix**: Try this alternative approach - remove the setTimeout and router.replace from Settings:

In `admin/app/(tabs)/settings.tsx`, change the logout handler to:

```typescript
onPress: async () => {
  console.log('Settings: Logout confirmed');
  try {
    await logout();
    console.log('Settings: Logout complete');
    // Let the root layout handle navigation automatically
  } catch (error) {
    console.error('Settings: Logout error:', error);
    Alert.alert('Error', 'Failed to logout. Please try again.');
  }
},
```

The root layout should automatically redirect when it detects `isAuthenticated` is false.

### Issue 4: "Navigation check" shows isAuthenticated: true after logout

**Problem**: The auth state isn't updating

**Fix**: Check if AsyncStorage is working:

```javascript
// In browser console (F12)
localStorage.getItem('@admin_auth_user')
// Should return null after logout
```

If it's not null, manually clear it:
```javascript
localStorage.removeItem('@admin_auth_user')
```

Then refresh the page.

## Manual Test

If the automatic logout still doesn't work, try this manual approach:

1. Open browser console (F12)
2. Run this command:
   ```javascript
   localStorage.removeItem('@admin_auth_user')
   ```
3. Refresh the page (F5)
4. You should see the login screen

If this works, it means:
- ✅ AsyncStorage is working
- ✅ The navigation logic is working
- ❌ The logout button isn't calling the logout function properly

## Next Steps

After testing, let me know:

1. **What console logs do you see?** (copy and paste them)
2. **Where do the logs stop?** (which is the last log message)
3. **What happens visually?** (does anything change on screen)
4. **Are you on web or mobile?** (behavior might differ)

This will help me identify exactly where the issue is!

## Quick Fix to Try Now

If you want to try a simpler approach right away, update the Settings logout to not use setTimeout:

```typescript
const handleLogout = async () => {
  console.log('Settings: Logout button clicked');
  Alert.alert(
    'Logout',
    'Are you sure you want to logout?',
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          console.log('Settings: Logout confirmed');
          await logout();
          console.log('Settings: Logout complete');
          // Navigation will happen automatically via _layout.tsx
        },
      },
    ]
  );
};
```

This relies entirely on the root layout's useEffect to handle the redirect, which should be more reliable.
