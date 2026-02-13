# Hamburger Menu with Logout Feature - Layout Implementation

## Overview
Added a hamburger menu dropdown to the teller app layout that appears on ALL screens (Dashboard, History, etc.) and allows users to logout securely.

## Changes Made

### 1. Created `components/CustomHeader.tsx`
- Reusable header component with hamburger menu functionality
- Includes teller icon with hamburger menu indicator
- Dropdown modal with logout functionality
- AsyncStorage integration for session management
- Responsive design that works across all screen sizes

### 2. Updated `app/(tabs)/_layout.tsx`
- Enabled custom headers for all tab screens
- Integrated CustomHeader component
- Added StatusBar configuration
- Dynamic title based on current route (Dashboard, History, etc.)

### 3. Updated `app/(tabs)/index.tsx`
- Removed duplicate header code (now handled by layout)
- Removed hamburger menu logic (moved to CustomHeader)
- Cleaned up imports and styles
- Adjusted SafeAreaView edges

### 4. Updated `app/(tabs)/history.tsx`
- Removed duplicate header code (now handled by layout)
- Cleaned up imports and styles
- Adjusted SafeAreaView edges

## Features Added
- **Global Hamburger Menu**: Available on ALL tab screens
- **Hamburger Icon**: Small menu icon on the teller "T" button
- **Dropdown Menu**: Modal overlay with logout option
- **Session Clearing**: Removes all stored authentication data
- **Confirmation Dialog**: Asks user to confirm logout action
- **Navigation**: Redirects to login screen after logout
- **Dynamic Titles**: Shows correct title for each screen (Dashboard, History)

## Dependencies Required
You need to install AsyncStorage for session management:

```bash
cd teller-caller
npm install @react-native-async-storage/async-storage
```

## How It Works
1. User taps the "T" icon in the header (available on ALL screens)
2. Dropdown menu appears with "Logout" option
3. User taps "Logout"
4. Confirmation dialog appears
5. If confirmed, all session data is cleared from AsyncStorage
6. User is redirected to login screen

## Session Data Cleared
The logout function clears these keys from AsyncStorage:
- `userToken`
- `userId` 
- `username`
- `sessionId`
- `authData`
- `tellerData`
- `loginTime`

## Screens with Hamburger Menu
- ✅ Dashboard (index.tsx)
- ✅ History (history.tsx)
- ✅ Any future tab screens added

## Styling
- Hamburger icon positioned on bottom-right of "T" button
- Dropdown positioned below header with shadow and border
- Red logout text with logout icon
- Semi-transparent overlay background
- Consistent header design across all screens

## Usage
Simply tap the "T" icon in the header on ANY screen to access the logout menu. The hamburger menu is now globally available across all tab screens!