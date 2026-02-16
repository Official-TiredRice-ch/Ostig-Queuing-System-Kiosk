# Serving Tracking System - Complete Implementation

## Overview
The teller-caller app now tracks serving sessions with start time, duration, and saves all data to the `serving` database table.

## Features Implemented

### 1. Start Time Tracking
- **Display**: Shows actual time when customer is called (e.g., "Start: 03:45 PM")
- **Format**: 12-hour format with AM/PM
- **Updates**: Automatically set when "Call Regular" or "Call Priority" is pressed

### 2. Duration Tracking
- **Real-time Counter**: Updates every second while serving
- **Format**: MM:SS (e.g., "00:45" for 45 seconds)
- **Auto-start**: Begins counting when customer is called
- **Auto-stop**: Stops when service is completed

### 3. Database Integration
- **Table**: `serving` table in SQLite database
- **Auto-save**: Creates record when customer is called
- **Auto-update**: Updates to 'completed' with duration when service ends

## Database Schema

```sql
CREATE TABLE IF NOT EXISTS serving(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id INTEGER,
    service_by TEXT NOT NULL,           -- Teller name/ID
    service_type TEXT NOT NULL,         -- CASHIER, OPD, LABORATORY, etc.
    service_ticket TEXT NOT NULL,       -- Ticket number (C001, O001, etc.)
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'serving',      -- 'serving' or 'completed'
    duration INTEGER                    -- Duration in seconds
);
```

## User Flow

### Step 1: Call Customer
```
Teller taps "Call Regular" or "Call Priority"
    ↓
App creates serving record in database
    ↓
Status bar updates:
  - Start: 03:45 PM
  - Duration: 00:00 (starts counting)
  - Status: Serving: C001
```

### Step 2: Service in Progress
```
Timer runs automatically
    ↓
Duration updates every second: 00:01, 00:02, 00:03...
    ↓
Status shows: "Serving: C001"
```

### Step 3: Complete Service
```
Teller taps "Complete Service" button
    ↓
App calculates total duration
    ↓
Updates serving record:
  - status: 'completed'
  - duration: [calculated seconds]
    ↓
Status bar resets:
  - Start: --
  - Duration: 00:00
  - Status: Ready to serve
```

## API Endpoints

### Backend Routes (`/api/serving`)

**1. Create Serving Record**
```
POST /api/serving
Body: {
  "service_by": "Teller 1",
  "service_type": "CASHIER",
  "service_ticket": "C001"
}
Response: { id, message, status: 'serving' }
```

**2. Complete Serving**
```
PUT /api/serving/:id
Body: {
  "status": "completed",
  "duration": 45  // optional, auto-calculated if not provided
}
Response: { message, id, status, duration }
```

**3. Get Current Serving**
```
GET /api/serving/current
Response: [{ id, service_by, service_type, service_ticket, created_at, status }]
```

**4. Get All Serving Records**
```
GET /api/serving
Response: [{ ...serving records... }]
```

**5. Get Statistics**
```
GET /api/serving/stats
Response: {
  total: 10,
  currently_serving: 1,
  completed: 9,
  avg_duration: 120  // in seconds
}
```

## Implementation Details

### Frontend State Management

```typescript
// Serving tracking state
const [servingId, setServingId] = useState<number | null>(null);
const [startTime, setStartTime] = useState<Date | null>(null);
const [durationInterval, setDurationInterval] = useState<...>(null);
const [duration, setDuration] = useState('00:00');
```

### Timer Logic

```typescript
useEffect(() => {
  if (isServing && startTime) {
    const interval = setInterval(() => {
      const now = new Date();
      const diff = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;
      setDuration(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    }, 1000);
    
    return () => clearInterval(interval);
  }
}, [isServing, startTime]);
```

### Service Callbacks

```typescript
onCustomerCalled={async (customer) => {
  // Create serving record
  const serving = await servingService.createServing({
    service_by: 'Teller',
    service_type: customer.service,
    service_ticket: customer.number,
  });
  
  // Start tracking
  setServingId(serving.id);
  setStartTime(new Date());
  setIsServing(true);
}}

onServiceCompleted={async () => {
  // Calculate duration
  const durationInSeconds = Math.floor(
    (new Date().getTime() - startTime.getTime()) / 1000
  );
  
  // Update database
  await servingService.completeServing(servingId, durationInSeconds);
  
  // Reset state
  setIsServing(false);
  setServingId(null);
  setStartTime(null);
}}
```

## Testing

### Test Backend API
```bash
cd test-scripts
node test-serving-api.js
```

### Manual Testing Flow
1. Start backend server
2. Launch teller-caller app
3. Tap "Call Regular" on any service
4. Observe:
   - Start time appears (e.g., "03:45 PM")
   - Duration starts counting (00:01, 00:02...)
   - Status shows "Serving: C001"
5. Wait a few seconds
6. Tap "Complete Service"
7. Observe:
   - Start time resets to "--"
   - Duration resets to "00:00"
   - Status returns to "Ready to serve"
8. Check database to verify record was saved

### Database Verification
```sql
-- Check serving records
SELECT * FROM serving ORDER BY created_at DESC LIMIT 10;

-- Check completed services
SELECT * FROM serving WHERE status = 'completed';

-- Check average duration
SELECT AVG(duration) as avg_duration FROM serving WHERE status = 'completed';
```

## Benefits

1. **Accurate Tracking**: Every service session is recorded with precise timing
2. **Performance Metrics**: Can analyze average service times per type
3. **Accountability**: Know who served which customer and when
4. **Historical Data**: Complete audit trail of all services
5. **Real-time Feedback**: Tellers see exactly how long they've been serving

## Future Enhancements

- Add teller authentication to track `service_by` properly
- Show service history in the app
- Add performance analytics dashboard
- Alert if service takes too long
- Export serving data for reports