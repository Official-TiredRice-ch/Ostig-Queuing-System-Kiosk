# Login Flow Visual Guide

## Authentication Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     APP STARTS                              │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
         ┌────────────────────┐
         │  Check AsyncStorage │
         │  for saved session  │
         └────────┬────────────┘
                  │
         ┌────────┴────────┐
         │                 │
    No Session        Has Session
         │                 │
         ▼                 ▼
┌─────────────────┐  ┌──────────────┐
│  LOGIN SCREEN   │  │  DASHBOARD   │
│                 │  │   (Tabs)     │
│ • Username      │  │              │
│ • Password      │  │ • Dashboard  │
│ • Login Button  │  │ • Announce   │
│ • Demo Info     │  │ • Ads        │
└────────┬────────┘  │ • Settings   │
         │           └──────┬───────┘
         │                  │
    Enter Creds             │
         │                  │
         ▼                  │
┌─────────────────┐         │
│  Validate       │         │
│  Credentials    │         │
└────────┬────────┘         │
         │                  │
    ┌────┴────┐             │
    │         │             │
 Valid    Invalid           │
    │         │             │
    │         ▼             │
    │   ┌──────────┐        │
    │   │  Show    │        │
    │   │  Error   │        │
    │   └────┬─────┘        │
    │        │              │
    │    Try Again          │
    │        │              │
    │        └──────────────┘
    │
    ▼
┌─────────────────┐
│  Save Session   │
│  to AsyncStorage│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Redirect to    │
│  DASHBOARD      │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│         USER LOGGED IN          │
│                                 │
│  Can navigate all tabs          │
│  Session persists on app close  │
│  Profile shown in Settings      │
└────────┬────────────────────────┘
         │
    Click Logout
         │
         ▼
┌─────────────────┐
│  Confirmation   │
│  Dialog         │
└────────┬────────┘
         │
    Confirm
         │
         ▼
┌─────────────────┐
│  Clear Session  │
│  from Storage   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Redirect to    │
│  LOGIN SCREEN   │
└─────────────────┘
```

## Screen Flow

### 1. Login Screen
```
┌──────────────────────────────────┐
│                                  │
│         ┌────────┐               │
│         │ ADMIN  │               │
│         └────────┘               │
│                                  │
│       Welcome Back               │
│   Sign in to access the          │
│     admin dashboard              │
│                                  │
│  ┌────────────────────────────┐ │
│  │                            │ │
│  │  Username                  │ │
│  │  [________________]        │ │
│  │                            │ │
│  │  Password                  │ │
│  │  [________________]        │ │
│  │                            │ │
│  │  ┌──────────────────────┐ │ │
│  │  │     Sign In          │ │ │
│  │  └──────────────────────┘ │ │
│  │                            │ │
│  │  Demo Credentials          │ │
│  │  admin / admin123          │ │
│  │  user / user123            │ │
│  │                            │ │
│  └────────────────────────────┘ │
│                                  │
└──────────────────────────────────┘
```

### 2. Dashboard (After Login)
```
┌──────────────────────────────────────────┐
│ Dashboard | Announce | Ads | Settings   │ ← Top Tab Bar
├──────────────────────────────────────────┤
│                                          │
│  Dashboard Content                       │
│  • Service chips                         │
│  • Stats cards                           │
│  • Charts                                │
│  • Tables                                │
│                                          │
└──────────────────────────────────────────┘
```

### 3. Settings (With User Profile)
```
┌──────────────────────────────────────────┐
│ Dashboard | Announce | Ads | Settings   │
├──────────────────────────────────────────┤
│                                          │
│  Settings                                │
│  Admin configuration                     │
│                                          │
│  ┌─┐  admin        ┌────────┐          │
│  │A│  superadmin   │ Logout │          │
│  └─┘               └────────┘          │
│                                          │
│  [Settings content...]                   │
│                                          │
└──────────────────────────────────────────┘
```

## User Journey

### First Time User
1. Opens app → Sees login screen
2. Reads demo credentials
3. Enters username and password
4. Clicks "Sign In"
5. Redirected to dashboard
6. Explores the app
7. Closes app

### Returning User
1. Opens app → Automatically logged in
2. Sees dashboard immediately
3. No need to login again

### Logout Flow
1. User navigates to Settings
2. Sees their profile (badge + username + role)
3. Clicks "Logout" button
4. Confirmation dialog appears
5. Confirms logout
6. Redirected to login screen
7. Session cleared

## Code Flow

### Route Protection Logic
```typescript
// In app/_layout.tsx
useEffect(() => {
  if (isLoading) return;

  const inAuthGroup = segments[0] === '(tabs)';

  if (!isAuthenticated && inAuthGroup) {
    // Not logged in but trying to access tabs
    router.replace('/login');
  } else if (isAuthenticated && !inAuthGroup) {
    // Logged in but on login screen
    router.replace('/(tabs)');
  }
}, [isAuthenticated, isLoading, segments]);
```

### Login Process
```typescript
// In app/login.tsx
const handleLogin = async () => {
  // 1. Validate inputs
  if (!username || !password) {
    setError('Please enter both username and password');
    return;
  }

  // 2. Call login function
  const success = await login(username, password);
  
  // 3. Handle result
  if (success) {
    router.replace('/(tabs)'); // Redirect to dashboard
  } else {
    setError('Invalid username or password');
  }
};
```

### Session Persistence
```typescript
// In contexts/AuthContext.tsx

// On login - save to storage
await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));

// On app start - check storage
const storedUser = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
if (storedUser) {
  setUser(JSON.parse(storedUser));
}

// On logout - clear storage
await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
```

## Error Handling

### Invalid Credentials
```
┌────────────────────────────┐
│  ⚠️ Invalid username or    │
│     password               │
└────────────────────────────┘
```

### Empty Fields
```
┌────────────────────────────┐
│  ⚠️ Please enter both      │
│     username and password  │
└────────────────────────────┘
```

### Network Error
```
┌────────────────────────────┐
│  ⚠️ An error occurred.     │
│     Please try again.      │
└────────────────────────────┘
```

## States

### Loading State
- Login button shows "Signing in..."
- Inputs are disabled
- Prevents multiple submissions

### Authenticated State
- User object is available
- Can access all tabs
- Profile shown in Settings

### Unauthenticated State
- Stuck on login screen
- Cannot access tabs
- Auto-redirected if trying to access protected routes

## Security Features

### Current
- Session persistence
- Route protection
- Logout confirmation
- Input validation

### Future (When Connected to API)
- Password hashing
- Token-based auth
- Rate limiting
- 2FA for superadmin
- Password reset
- Session timeout

## Testing Checklist

- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Login with empty fields
- [ ] Close and reopen app (should stay logged in)
- [ ] Navigate to all tabs
- [ ] View profile in Settings
- [ ] Logout with confirmation
- [ ] Cancel logout
- [ ] Confirm logout
- [ ] Try to access tabs when logged out

## Quick Reference

**Demo Credentials**
- admin / admin123 (superadmin)
- user / user123 (admin)

**Key Files**
- Login Screen: `app/login.tsx`
- Auth Logic: `contexts/AuthContext.tsx`
- Route Protection: `app/_layout.tsx`
- User Profile: `app/(tabs)/settings.tsx`

**Key Functions**
- `login(username, password)` - Login user
- `logout()` - Logout user
- `useAuth()` - Access auth state

---

**The authentication system is complete and ready to use!** 🎉
