# Held Service Feature

## Overview
The Held Service feature allows tellers to temporarily hold a customer's service and save it to the `held_service` table with the associated `serving_id`.

## Implementation

### Backend
- **Route**: `backend/routes/held.js`
- **Endpoint**: `/api/held`
- **Methods**:
  - `GET /api/held` - Get all held services
  - `POST /api/held` - Create a new held service record
  - `DELETE /api/held/:id` - Delete a held service record

### Frontend
- **Service**: `teller-caller/services/heldService.ts`
- **Component**: `teller-caller/app/(tabs)/index.tsx`

### Database Schema
```sql
CREATE TABLE IF NOT EXISTS held_service (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    serving_id INTEGER,
    held_by TEXT NOT NULL,
    service_name TEXT NOT NULL,
    service_ticket TEXT NOT NULL,
    serve_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    waiting_time Timestamp,
    status TEXT NOT NULL DEFAULT held,
    helder_by_id INTEGER
);
```

**Note**: The `helder_by_id` column stores the teller's ID from the teller accounts table for future identification and tracking.

## How It Works

1. When a teller presses the "Held" button while serving a customer:
   - The system captures the current `serving_id` from the active serving record
   - Gets the teller information from the AuthContext (teller ID and name)
   - Calculates the waiting time (duration from start to held)
   - **Updates the serving table status to "held"**
   - Creates a new record in the `held_service` table with:
     - `serving_id`: The ID from the serving table
     - `held_by`: The teller name from AuthContext
     - `helder_by_id`: The teller ID from AuthContext (for future identification)
     - `service_name`: The service type (e.g., "CASHIER", "OPD")
     - `service_ticket`: The ticket number (e.g., "C001")
     - `waiting_time`: Formatted time string (e.g., "5m 30s")
     - `status`: Set to "held"
   - Resets the serving state in the UI

2. The held record is stored with Philippine timezone (UTC+8)

3. **Both tables are updated atomically** - the serving table status changes to "held" and a new held_service record is created

## Usage

```typescript
// Import the service and auth context
import { heldService } from '../../services/heldService';
import { useAuth } from '../../contexts/AuthContext';

// Get teller data from auth context
const { teller } = useAuth();

// Create a held record with teller ID
await heldService.createHeld({
  serving_id: servingId,
  held_by: teller?.name || 'Teller',
  helder_by_id: teller?.id, // Store teller ID for future identification
  service_name: currentCustomer.service,
  service_ticket: currentCustomer.number,
  waiting_time: '5m 30s',
});
```

## API Configuration
The HELD endpoint is configured in:
- `teller-caller/config/api.ts` - Frontend API endpoints
- `backend/server.js` - Backend route registration

## Features
- Captures serving_id for tracking
- **Stores teller ID (helder_by_id) for future identification**
- **Uses authenticated teller's name and ID from AuthContext**
- **Updates serving table status to "held"**
- Calculates and stores waiting time
- Uses Philippine timezone
- Resets serving state after holding
- Shows confirmation alert with teller name and details
- Atomic operation - both tables updated together
