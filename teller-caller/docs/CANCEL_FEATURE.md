# Cancel Button Feature

## Overview
The Cancel button now properly saves the serving record with status 'cancelled', including duration and call count to the database.

## Features

### 1. Cancel Service Functionality
- ✅ Saves serving record with status 'cancelled'
- ✅ Records duration (time spent before cancellation)
- ✅ Records call count (how many times customer was called)
- ✅ Confirmation dialog before cancelling
- ✅ Resets all UI states after cancellation

### 2. Complete Service Enhancement
- ✅ Now also saves call count when completing
- ✅ Shows call count in success message

## User Flow

### Cancel Service Flow

**Step 1: Active Service**
```
Status: Serving: T-1
Start: 03:45 PM
Duration: 02:30
Call count: 3 (customer was called 3 times)
```

**Step 2: Press Cancel Button**
```
1. Confirmation dialog appears:
   "Are you sure you want to cancel service for T-1?"
   [No] [Yes, Cancel]
```

**Step 3: Confirm Cancellation**
```
1. Database updated:
   - status: 'cancelled'
   - duration: 150 (seconds)
   - call_rec: "3"

2. UI resets:
   - Status: Ready to serve
   - Start: --
   - Duration: 00:00
   - Call count: 0

3. Alert shows:
   "Service cancelled.
    Duration: 2m 30s
    Calls made: 3"
```

### Complete Service Flow (Enhanced)

**Step 1: Active Service**
```
Status: Serving: T-1
Duration: 05:45
Call count: 2
```

**Step 2: Press Complete Button**
```
1. Database updated:
   - status: 'completed'
   - duration: 345 (seconds)
   - call_rec: "2"

2. Alert shows:
   "Service completed successfully!
    Duration: 5m 45s
    Calls made: 2"
```

## Database Records

### Cancelled Service Example
```sql
SELECT * FROM serving WHERE status = 'cancelled';

id: 1
service_by: Teller
service_type: CASHIER
service_ticket: T-1
created_at: 2024-02-16 15:45:23
status: cancelled
duration: 150
call_rec: "3"
```

### Completed Service Example
```sql
SELECT * FROM serving WHERE status = 'completed';

id: 2
service_by: Teller
service_type: OPD
service_ticket: O-1
created_at: 2024-02-16 16:10:15
status: completed
duration: 345
call_rec: "2"
```

## Button States

### When No Customer is Serving
- Cancel button enabled
- Pressing shows: "No Active Service"
- No database update

### When Customer is Serving
- Cancel button enabled
- Pressing shows confirmation dialog
- Confirming saves to database with 'cancelled' status

## Technical Implementation

### Frontend (index.tsx)

**Cancel Handler:**
```typescript
const handleCancel = async () => {
  if (!isServing || !servingId || !startTime) {
    Alert.alert('No Active Service', 'There is no customer being served currently.');
    return;
  }

  // Show confirmation
  Alert.alert(
    'Cancel Service',
    `Are you sure you want to cancel service for ${currentCustomer?.number}?`,
    [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          // Calculate duration
          const durationInSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
          
          // Save to database
          await servingService.cancelServing(servingId, durationInSeconds, callCount);
          
          // Reset UI
          setIsServing(false);
          setCallCount(0);
          // ... reset other states
        }
      }
    ]
  );
};
```

**Complete Handler (Enhanced):**
```typescript
const handleComplete = async () => {
  // Calculate duration
  const durationInSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
  
  // Save to database with call count
  await servingService.completeServing(servingId, durationInSeconds, callCount);
  
  // Show success with call count
  Alert.alert('Service Completed', `Duration: 2m 30s\nCalls made: ${callCount}`);
};
```

### Frontend Service (servingService.ts)

**Cancel Method:**
```typescript
async cancelServing(id: number, duration?: number, callCount?: number): Promise<void> {
  const endpoints = await getAPIEndpoints();
  await apiRequest(`${endpoints.SERVING}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ 
      status: 'cancelled',
      duration,
      call_rec: callCount?.toString()
    }),
  });
}
```

**Complete Method (Enhanced):**
```typescript
async completeServing(id: number, duration?: number, callCount?: number): Promise<void> {
  const endpoints = await getAPIEndpoints();
  await apiRequest(`${endpoints.SERVING}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ 
      status: 'completed',
      duration,
      call_rec: callCount?.toString()
    }),
  });
}
```

### Backend (serving.js)
The existing PUT endpoint already handles all fields dynamically:
```javascript
router.put('/:id', async (req, res) => {
  const { status, duration, call_rec } = req.body;
  
  // Dynamically build update query
  // Handles: status, duration, call_rec
  // Works for both 'completed' and 'cancelled' status
});
```

## Use Cases

### 1. Customer No-Show
- Customer called multiple times (call_rec = 3)
- Customer doesn't appear
- Teller cancels service
- Record saved with duration and call count

### 2. Wrong Service
- Customer realizes they're in wrong queue
- Teller cancels service
- Customer redirected to correct service
- Cancellation recorded for analytics

### 3. Customer Left
- Customer called but left the facility
- Service cancelled
- Duration and attempts recorded

## Analytics Queries

### Cancellation Rate by Service
```sql
SELECT 
  service_type,
  COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled,
  COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
  ROUND(COUNT(CASE WHEN status = 'cancelled' THEN 1 END) * 100.0 / COUNT(*), 2) as cancellation_rate
FROM serving 
GROUP BY service_type;
```

### Average Calls Before Cancellation
```sql
SELECT 
  service_type,
  AVG(CAST(call_rec AS INTEGER)) as avg_calls_before_cancel
FROM serving 
WHERE status = 'cancelled' AND call_rec IS NOT NULL
GROUP BY service_type;
```

### Cancelled Services with Most Calls
```sql
SELECT 
  service_ticket,
  service_type,
  call_rec,
  duration,
  created_at
FROM serving 
WHERE status = 'cancelled'
ORDER BY CAST(call_rec AS INTEGER) DESC
LIMIT 10;
```

### Compare Completed vs Cancelled
```sql
SELECT 
  status,
  COUNT(*) as count,
  AVG(duration) as avg_duration,
  AVG(CAST(call_rec AS INTEGER)) as avg_calls
FROM serving 
WHERE status IN ('completed', 'cancelled')
GROUP BY status;
```

## Benefits

1. **Complete Data**: All service attempts recorded, not just completions
2. **Analytics**: Understand why services are cancelled
3. **Performance Metrics**: Track cancellation rates
4. **Process Improvement**: Identify problematic patterns
5. **Accountability**: Full audit trail of all services

## Important Notes

- Cancellation requires confirmation to prevent accidents
- Both duration and call count are saved for cancelled services
- Cancelled services are kept in database for analytics
- UI resets completely after cancellation
- Call count shows in both complete and cancel success messages

## Testing

### Test Cancel Flow
1. Call a customer from Services
2. Press Call button 2-3 times
3. Press Cancel button
4. Confirm cancellation
5. Verify:
   - Alert shows duration and call count
   - Status resets to "Ready to serve"
   - Database has cancelled record

### Test Complete Flow
1. Call a customer
2. Press Call button 2 times
3. Press Complete button
4. Verify:
   - Alert shows duration and call count
   - Database has completed record with call_rec

### Verify Database
```bash
cd backend
sqlite3 database.db
```

```sql
-- Check cancelled services
SELECT service_ticket, status, duration, call_rec 
FROM serving 
WHERE status = 'cancelled' 
ORDER BY id DESC 
LIMIT 5;

-- Check completed services
SELECT service_ticket, status, duration, call_rec 
FROM serving 
WHERE status = 'completed' 
ORDER BY id DESC 
LIMIT 5;
```

## Restart Backend

No backend changes needed! The existing PUT endpoint already handles all fields.

Just make sure backend is running:
```bash
cd backend
node server.js
```