# Queue Integration for Teller-Caller App

## Overview
The teller-caller app now connects to the actual queue database table to display real-time queue data instead of using hardcoded mock data.

## What's New

### 1. Backend API Enhancement
- **New Endpoint**: `GET /api/queue/stats/by-service`
- Returns queue statistics grouped by service type
- Includes regular/priority waiting counts and last served ticket info

### 2. Queue Service (`teller-caller/services/queueService.ts`)
- Handles all queue-related API calls
- Transforms backend data to match UI requirements
- Provides methods for calling customers and updating queue status

### 3. Enhanced Services Component
- **Real-time Data**: Fetches live queue data from backend
- **Pull-to-Refresh**: Swipe down to refresh queue data
- **Interactive Calling**: Actually calls customers and updates their status
- **Loading States**: Shows loading indicators during API calls
- **Error Handling**: Graceful error handling with user feedback

## Key Features

### Real Queue Data Display
- Shows actual waiting customers per service
- Displays last served ticket number
- Separates regular and priority customers

### Customer Calling Functionality
- **Call Regular**: Finds next regular customer in queue
- **Call Priority**: Finds next priority customer in queue
- **Status Updates**: Automatically updates customer status to 'serving'
- **Service Completion**: Option to mark service as completed

### Data Flow
1. Component loads → Fetches queue stats by service
2. User taps "Call Regular/Priority" → Finds next customer
3. Customer status updated to 'serving' → Alert shows customer info
4. User can complete service → Status updated to 'completed'
5. Data refreshes → UI updates with new counts

## Testing

### Add Sample Data
```bash
cd test-scripts
node add-sample-queue-data.js
```

### Test API Endpoint
```bash
cd test-scripts
node test-queue-by-service.js
```

## Usage

1. **Start Backend**: Make sure the backend server is running
2. **Launch App**: Open teller-caller app
3. **View Services**: Services tab now shows real queue data
4. **Call Customers**: Tap buttons to call next customer
5. **Refresh Data**: Pull down to refresh or data auto-refreshes after actions

## Error Handling

- **No Connection**: Shows error alert, falls back to empty state
- **No Customers**: Shows "No customers waiting" message
- **API Errors**: Graceful error messages with retry options

## Benefits

- **Real-time Updates**: Always shows current queue status
- **Accurate Counts**: No more manual count management
- **Better UX**: Interactive calling with immediate feedback
- **Data Consistency**: Single source of truth from database