# Teller Authentication Integration

## Overview
Integrated the teller-caller app with the backend teller_account table for secure authentication using real teller credentials.

## Backend Changes

### 1. Added Login Endpoint (`backend/routes/teller.js`)
- **POST `/api/teller/login`** - Authenticates teller credentials
- Validates username and password against `teller_account` table
- Uses bcrypt for secure password verification
- Checks if teller account is active
- Logs successful logins to audit_logs table
- Returns teller information (excluding password)

### 2. Login Endpoint Features
- **Input validation**: Requires username and password
- **Security**: Password hashing with bcrypt
- **Account status check**: Only active accounts can login
- **Audit logging**: Tracks all login attempts
- **Error handling**: Proper error messages for different scenarios

## Frontend Changes

### 1. API Configuration (`config/api.ts`)
- Centralized API configuration
- Backend URL configuration
- API helper functions
- Teller authentication API methods
- Network IP detection for development

### 2. Authentication Context (`contexts/AuthContext.tsx`)
- Global authentication state management
- Secure token storage with AsyncStorage
- Auto-login check on app start
- Centralized logout functionality
- Type-safe teller data management

### 3. Updated Login Screen (`app/login.tsx`)
- Real API integration with backend
- Proper error handling for different scenarios
- AsyncStorage integration for session management
- Auto-redirect if already authenticated
- User-friendly error messages

### 4. Updated Header Component (`components/CustomHeader.tsx`)
- Displays actual teller name from authentication
- Uses auth context for logout functionality
- Secure session clearing on logout
- Real-time teller data display

### 5. Main App Layout (`app/_layout.tsx`)
- Integrated AuthProvider for global auth state
- Authentication context available throughout app

## Authentication Flow

### Login Process:
1. User enters username and password
2. App calls `/api/teller/login` endpoint
3. Backend validates credentials against `teller_account` table
4. If valid, backend returns teller information
5. App stores session data in AsyncStorage
6. User is redirected to dashboard
7. Login is logged to audit_logs table

### Session Management:
- **Storage**: AsyncStorage for secure local storage
- **Data stored**: User token, teller ID, name, username, login time
- **Auto-check**: App checks authentication status on startup
- **Persistence**: Session persists until logout or app uninstall

### Logout Process:
1. User taps hamburger menu → Logout
2. Confirmation dialog appears
3. If confirmed, all session data is cleared from AsyncStorage
4. User is redirected to login screen
5. Logout is logged to audit_logs table

## Security Features

### 1. Password Security
- Passwords are hashed with bcrypt (salt rounds: 10)
- Never stored or transmitted in plain text
- Secure comparison using bcrypt.compare()

### 2. Session Security
- Tokens stored locally in AsyncStorage
- Session data cleared on logout
- Auto-logout on authentication errors

### 3. Account Status Validation
- Only active teller accounts can login
- Inactive accounts are rejected with appropriate message

### 4. Audit Logging
- All login attempts are logged
- Includes timestamp, teller info, and action details
- Uses Philippine timezone (UTC+8)

## Configuration

### 1. Backend URL Setup
Update the IP address in `config/api.ts` and `.env`:
```typescript
// config/api.ts
const getLocalIP = () => {
  return '192.168.1.100'; // Replace with your backend IP
};
```

```env
# .env
BACKEND_URL=http://192.168.1.100:3000
API_BASE_URL=http://192.168.1.100:3000/api
```

### 2. Required Dependencies
Make sure AsyncStorage is installed:
```bash
cd teller-caller
npm install @react-native-async-storage/async-storage
```

## Database Schema
The authentication uses the existing `teller_account` table:
```sql
CREATE TABLE IF NOT EXISTS teller_account (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teller_name TEXT NOT NULL,
    teller_username TEXT NOT NULL,
    teller_password TEXT NOT NULL,
    is_active TEXT NOT NULL DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Error Handling

### Common Error Scenarios:
- **Invalid credentials**: Wrong username/password
- **Inactive account**: Account is not active
- **Network errors**: Backend not reachable
- **Server errors**: Backend issues

### User-Friendly Messages:
- Clear error descriptions
- Connection troubleshooting hints
- Account status information
- Contact admin instructions

## Testing

### 1. Create Test Teller Account
Use the admin panel to create teller accounts, or use the backend API:
```bash
POST /api/teller
{
  "teller_name": "Test Teller",
  "teller_username": "test_teller",
  "teller_password": "password123"
}
```

### 2. Test Login
- Use the created teller credentials
- Verify successful login and dashboard access
- Test logout functionality
- Check audit logs for login records

## Usage
1. **Admin creates teller accounts** using the admin panel
2. **Tellers receive their credentials** from admin
3. **Tellers login** using their assigned username and password
4. **System authenticates** against the database
5. **Tellers access** the dashboard with their name displayed
6. **Logout** clears session and returns to login

The authentication system is now fully integrated with the backend database and provides secure, audited access to the teller-caller application!