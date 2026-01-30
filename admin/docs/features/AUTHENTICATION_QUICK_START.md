# Authentication Quick Start

## What Was Added

Complete login authentication system with:
- Login screen with username/password
- Session persistence (stays logged in after app restart)
- Protected routes (auto-redirect to login if not authenticated)
- User profile display in Settings
- Logout functionality

## Demo Credentials

```
Username: admin
Password: admin123

Username: user  
Password: user123
```

## How It Works

1. **First Launch**: App shows login screen
2. **Login**: Enter credentials → redirected to dashboard
3. **Session**: Stays logged in even after closing app
4. **Logout**: Settings → Logout button → back to login

## Files Created/Modified

### Created
- `admin/app/login.tsx` - Login screen
- `admin/contexts/AuthContext.tsx` - Auth logic

### Modified
- `admin/app/_layout.tsx` - Added AuthProvider and route protection
- `admin/app/(tabs)/settings.tsx` - Added user profile and logout
- `admin/package.json` - Added AsyncStorage dependency

## Testing

1. Start app: `npm start` in admin folder
2. Login with demo credentials
3. Navigate to Settings to see user profile
4. Click Logout to test logout flow
5. Close and reopen app - should stay logged in

## Next Steps

Later you can:
- Replace demo credentials with real API
- Create admin table in backend
- Add user management features
- Implement role-based permissions

## Quick Code Reference

### Use Auth in Any Component
```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();
  
  return (
    <View>
      <Text>Welcome {user?.username}</Text>
      <Button onPress={logout}>Logout</Button>
    </View>
  );
}
```

### Check User Role
```typescript
const { user } = useAuth();

if (user?.role === 'superadmin') {
  // Show admin-only features
}
```

## See Full Documentation

For complete details, see [AUTHENTICATION_SYSTEM.md](./AUTHENTICATION_SYSTEM.md)
