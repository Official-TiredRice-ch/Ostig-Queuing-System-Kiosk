# Call Record Feature (call_rec)

## Overview
The Call/ReCall button now tracks how many times a customer has been called during their service session. This is stored in the `call_rec` field in the serving table.

## Features

### 1. Call Count Tracking
- ✅ Tracks number of times "Call" button is pressed
- ✅ Increments on each press (1, 2, 3, ...)
- ✅ Saves to database in real-time
- ✅ Resets when new customer is called
- ✅ Resets when service is completed

### 2. Button Behavior
- **First Press**: "Call" - Sets call_rec = 1
- **Second Press**: "ReCall" - Sets call_rec = 2
- **Third Press**: "ReCall" - Sets call_rec = 3
- And so on...

## User Flow

### Step 1: Call Customer from Services
```
1. Tap "Call Regular" or "Call Priority"
2. Customer starts being served
3. Call count: 0
4. Button shows: "Call"
```

### Step 2: Press Call Button
```
1. Tap "Call" button
2. Call count: 1
3. Database updated: call_rec = "1"
4. Alert shows: "Calling customer T-1, Call count: 1"
5. Button changes to: "ReCall"
```

### Step 3: Press ReCall Button
```
1. Tap "ReCall" button
2. Call count: 2
3. Database updated: call_rec = "2"
4. Alert shows: "ReCalling customer T-1, Call count: 2"
5. Button stays: "ReCall"
```

### Step 4: Complete Service
```
1. Tap "Complete" button
2. Service completed
3. Call count resets to: 0
4. Button resets to: "Call"
```

## Database Record Example

```sql
SELECT * FROM serving WHERE id = 1;

id: 1
service_id: NULL
service_by: Teller
service_type: CASHIER
service_ticket: T-1
created_at: 2024-02-16 15:45:23
status: serving
duration: NULL
call_rec: "3"  -- Customer was called 3 times
```

## Button States

### When No Customer is Serving
- Button shows: "Call"
- Pressing shows: "No Active Service"
- No database update

### When Customer is Serving
- **First press**: Button shows "Call", updates to call_rec = "1"
- **After first press**: Button shows "ReCall"
- **Each press**: Increments call_rec (2, 3, 4, ...)

## Technical Implementation

### Frontend (index.tsx)

**State:**
```typescript
const [callCount, setCallCount] = useState<number>(0);
const [isStarted, setIsStarted] = useState(false);
```

**Handle Call/ReCall:**
```typescript
const handleStart = async () => {
  if (!isServing || !servingId) {
    Alert.alert('No Active Service', 'Please call a customer first from the Services tab.');
    return;
  }

  // Increment call count
  const newCallCount = callCount + 1;
  setCallCount(newCallCount);
  
  // Update database
  await servingService.updateCallRecord(servingId, newCallCount);
  
  setIsStarted(!isStarted);
  Alert.alert('Calling', `Call count: ${newCallCount}`);
};
```

**Reset on New Customer:**
```typescript
onCustomerCalled={async (customer) => {
  // ... other code ...
  setCallCount(0);
  setIsStarted(false);
}
```

**Reset on Complete:**
```typescript
const handleComplete = async () => {
  // ... other code ...
  setCallCount(0);
  setIsStarted(false);
};
```

### Frontend Service (servingService.ts)

```typescript
async updateCallRecord(id: number, callCount: number): Promise<void> {
  const endpoints = await getAPIEndpoints();
  await apiRequest(`${endpoints.SERVING}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ 
      call_rec: callCount.toString()
    }),
  });
}
```

### Backend (serving.js)

```javascript
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { status, duration, call_rec } = req.body;
  
  // Build dynamic update query
  let updateFields = [];
  let updateValues = [];
  
  if (call_rec !== undefined) {
    updateFields.push('call_rec = ?');
    updateValues.push(call_rec);
  }
  
  // Execute update
  await dbRun(db,
    `UPDATE serving SET ${updateFields.join(', ')} WHERE id = ?`,
    updateValues
  );
});
```

## Use Cases

### 1. Customer Didn't Hear
- Teller calls customer: call_rec = 1
- Customer doesn't respond
- Teller recalls: call_rec = 2
- Customer comes: Service proceeds

### 2. Multiple Recalls
- Some customers need multiple calls
- Each call is tracked
- Can analyze which services need more recalls

### 3. Performance Metrics
- Track average recalls per service type
- Identify problematic areas
- Improve customer notification system

## Analytics Queries

### Average Recalls per Service Type
```sql
SELECT 
  service_type,
  AVG(CAST(call_rec AS INTEGER)) as avg_recalls,
  COUNT(*) as total_services
FROM serving 
WHERE call_rec IS NOT NULL
GROUP BY service_type;
```

### Services with Most Recalls
```sql
SELECT 
  service_ticket,
  service_type,
  call_rec,
  created_at
FROM serving 
WHERE CAST(call_rec AS INTEGER) > 2
ORDER BY CAST(call_rec AS INTEGER) DESC;
```

### Recall Distribution
```sql
SELECT 
  call_rec,
  COUNT(*) as count
FROM serving 
WHERE call_rec IS NOT NULL
GROUP BY call_rec
ORDER BY CAST(call_rec AS INTEGER);
```

## Benefits

1. **Customer Service Tracking**: Know how many times each customer was called
2. **Performance Metrics**: Analyze recall patterns
3. **System Improvement**: Identify notification issues
4. **Accountability**: Track teller calling behavior
5. **Data-Driven Decisions**: Use recall data to improve processes

## Important Notes

- Call count starts at 0 when customer is first called from Services
- First press of Call button sets it to 1
- Each subsequent press increments by 1
- Resets to 0 when new customer is called or service is completed
- Stored as TEXT in database (can be converted to INTEGER for queries)

## Restart Backend

After updating the code, restart the backend server:
```bash
cd backend
restart-server.bat
```