# Authentication System

## Overview
Complete login authentication system for the admin dashboard with session persistence and protected routes.

## Features

### 1. Login Screen
- Clean, centered login form with theme support
- Username and password inputs
- Error handling and validation
- Loading states during authentication
- Demo credentials display for testing

### 2. Authentication Context
- Centralized auth state management using React Context
- Session persistence with AsyncStorage
- Demo user credentials (replaceable with API)
- User roles: superadmin, admin, user

### 3. Protected Routes
- Automatic redirect to login if not authenticated
- Automatic redirect to dashboard if already logged in
- Route protection using Expo Router segments

### 4. User Profile Display
- User badge with initial in Settings screen
- Username and role display
- Logout button with confirmation dialog

## Demo Credentials

```
Username: admin
Password: admin123
Role: superadmin

Username: user
Password: user123
Role: admin
```

## File Structure

```
admin/
├── contexts/
│   └── AuthContext.tsx          # Auth provider and hook
├── app/
│   ├── _layout.tsx              # Root layout with AuthProvider
│   ├── login.tsx                # Login screen
│   └── (tabs)/
│       ├── _layout.tsx          # Protected tab layout
│       └── settings.tsx         # Settings with logout
```

## Implementation Details

### AuthContext (`contexts/AuthContext.tsx`)
- Provides `useAuth()` hook with:
  - `user`: Current user object or null
  - `isLoading`: Loading state during auth check
  - `isAuthenticated`: Boolean auth status
  - `login(username, password)`: Login function
  - `logout()`: Logout function
- Uses AsyncStorage for session persistence
- Demo authentication (replace with API calls)

### Root Layout (`app/_layout.tsx`)
- Wraps app with `AuthProvider`
- Implements route protection logic
- Redirects based on auth state and current route

### Login Screen (`app/login.tsx`)
- Responsive design with KeyboardAvoidingView
- Theme-aware styling
- Input validation
- Error display
- Demo credentials info box

### Settings Screen (`app/(tabs)/settings.tsx`)
- User profile display in header
- Logout button with confirmation
- User badge with initial

## Usage

### Checking Auth State
```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return <Loading />;
  if (!isAuthenticated) return <Login />;
  
  return <Dashboard user={user} />;
}
```

### Logging Out
```typescript
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';

function LogoutButton() {
  const { logout } = useAuth();
  const router = useRouter();
  
  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };
  
  return <Button onPress={handleLogout}>Logout</Button>;
}
```

## Future Enhancements

### Replace Demo Auth with API
In `contexts/AuthContext.tsx`, replace the demo login:

```typescript
const login = async (username: string, password: string): Promise<boolean> => {
  try {
    // Replace with actual API call
    const response = await fetch('YOUR_API_URL/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    
    const data = await response.json();
    
    if (response.ok && data.user) {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data.user));
      setUser(data.user);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Login error:', error);
    return false;
  }
};
```

### Add Token-Based Auth
```typescript
type User = {
  id: string;
  username: string;
  role: 'superadmin' | 'admin' | 'user';
  token: string; // Add token
};

// Store token for API requests
const login = async (username: string, password: string) => {
  const response = await fetch('API_URL/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  
  const { user, token } = await response.json();
  
  // Store user with token
  await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...user, token }));
  setUser({ ...user, token });
};

// Use token in API requests
const makeAuthenticatedRequest = async (url: string) => {
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${user.token}`,
    },
  });
  return response.json();
};
```

### Add Admin Table Integration
When you create the admin table in the backend:

1. Update the login function to call your API
2. Add registration/user creation endpoints
3. Update the Settings screen to manage real admin accounts
4. Add password reset functionality
5. Implement role-based permissions

## Security Notes

- Demo credentials are for testing only
- Replace with secure API authentication
- Use HTTPS for production
- Implement proper password hashing on backend
- Add rate limiting to prevent brute force
- Consider adding 2FA for superadmin accounts
- Store tokens securely (consider using Expo SecureStore)

## Testing

1. Start the app: `npm start` in admin folder
2. You'll see the login screen
3. Enter demo credentials (admin/admin123)
4. You'll be redirected to the dashboard
5. Go to Settings to see user profile
6. Click Logout to test logout flow
7. You'll be redirected back to login

## Dependencies

- `@react-native-async-storage/async-storage`: Session persistence
- `expo-router`: Navigation and route protection
- React Context API: State management
