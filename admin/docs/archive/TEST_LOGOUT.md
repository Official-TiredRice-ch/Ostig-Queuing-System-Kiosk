# Test Logout Functionality

## Quick Test Steps

1. **Start the app**
   ```bash
   cd admin
   npm start
   ```

2. **Login**
   - Use credentials: `admin` / `admin123`
   - Should redirect to dashboard

3. **Go to Settings**
   - Click on the Settings tab (top right)
   - You should see your user profile in the header

4. **Click Logout**
   - Click the red "Logout" button
   - A confirmation dialog should appear

5. **Confirm Logout**
   - Click "Logout" in the dialog
   - Should redirect to login screen

## What to Check

### If the button doesn't appear:
- Make sure you're logged in
- Check if you can see your username in the Settings header
- Try refreshing the app

### If clicking does nothing:
- Open the console/terminal
- Look for any error messages
- Check the troubleshooting guide: `docs/fixes/LOGOUT_TROUBLESHOOTING.md`

### If the dialog doesn't show:
- The Alert component might not be working
- Try on a different platform (web vs mobile)

### If logout happens but doesn't redirect:
- Wait a moment (there's a 100ms delay)
- Check console for navigation errors
- Try manually navigating to login

## Debug Mode

To enable debug logging, add this to `admin/app/(tabs)/settings.tsx`:

```typescript
const handleLogout = async () => {
  console.log('=== LOGOUT DEBUG ===');
  console.log('1. Logout button clicked');
  console.log('2. Current user:', user);
  
  Alert.alert(
    'Logout',
    'Are you sure you want to logout?',
    [
      {
        text: 'Cancel',
        style: 'cancel',
        onPress: () => console.log('3. Logout cancelled'),
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          console.log('4. Logout confirmed');
          try {
            console.log('5. Calling logout function...');
            await logout();
            console.log('6. Logout successful, navigating...');
            setTimeout(() => {
              console.log('7. Navigating to login...');
              router.replace('/login');
              console.log('8. Navigation complete');
            }, 100);
          } catch (error) {
            console.error('ERROR during logout:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
          }
        },
      },
    ]
  );
};
```

## Expected Console Output

When logout works correctly, you should see:

```
=== LOGOUT DEBUG ===
1. Logout button clicked
2. Current user: {id: "1", username: "admin", role: "superadmin"}
4. Logout confirmed
5. Calling logout function...
6. Logout successful, navigating...
7. Navigating to login...
8. Navigation complete
```

## Common Issues

### Issue: "Cannot read property 'username' of null"
**Fix**: User is not loaded. Check if you're actually logged in.

### Issue: "router.replace is not a function"
**Fix**: Router not imported. Check imports at top of file.

### Issue: Nothing in console
**Fix**: Console might not be visible. Make sure dev tools are open.

## Manual Test

If automated logout doesn't work, test manually:

1. Open browser dev tools (F12)
2. Go to Console tab
3. Run:
   ```javascript
   localStorage.removeItem('@admin_auth_user')
   ```
4. Refresh the page
5. Should show login screen

## Files to Check

If logout isn't working, verify these files exist and are correct:

1. `admin/app/(tabs)/settings.tsx` - Has logout button
2. `admin/contexts/AuthContext.tsx` - Has logout function
3. `admin/app/_layout.tsx` - Has navigation logic
4. `admin/app/login.tsx` - Login screen exists

## Need Help?

See the full troubleshooting guide:
`admin/docs/fixes/LOGOUT_TROUBLESHOOTING.md`
