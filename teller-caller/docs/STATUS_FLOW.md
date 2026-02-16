# Status Bar Flow Diagram

## Visual Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    INITIAL STATE                             │
│  ✓ Ready to serve (Green)                                   │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ Teller taps "Call Regular" or "Call Priority"
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   SERVING STATE                              │
│  👤 Serving: C001 (Orange)                                   │
│                                                              │
│  Alert shows:                                                │
│  "Now serving: John Doe"                                     │
│  "Ticket: C001"                                              │
│  "Service: CASHIER"                                          │
│                                                              │
│  [Complete Service]  [OK]                                    │
└─────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                │ Complete Service      │ OK (dismiss)
                ▼                       ▼
┌──────────────────────────┐  ┌──────────────────────────┐
│   BACK TO READY          │  │   STAYS SERVING          │
│  ✓ Ready to serve        │  │  👤 Serving: C001        │
│                          │  │                          │
│  - Customer marked       │  │  - Customer still in     │
│    'completed'           │  │    'serving' status      │
│  - Queue refreshed       │  │  - Queue refreshed       │
│  - Status reset          │  │  - Can call another      │
└──────────────────────────┘  └──────────────────────────┘
```

## Status Bar Components

### Bottom Status Bar Layout
```
┌────────────────────────────────────────────────────────────┐
│  ▶ Start: --  │  ⏱ Duration: 00:00  │  ✓ Ready to serve  │
└────────────────────────────────────────────────────────────┘
```

When serving:
```
┌────────────────────────────────────────────────────────────┐
│  ▶ Start: --  │  ⏱ Duration: 00:00  │  👤 Serving: C001  │
└────────────────────────────────────────────────────────────┘
```

## Color Coding

| State          | Icon              | Color   | Hex Code |
|----------------|-------------------|---------|----------|
| Ready to serve | checkmark-circle  | Green   | #059669  |
| Serving        | person-outline    | Orange  | #d97706  |

## Database Status Flow

```
Queue Table Status Changes:

'waiting' → (Call button pressed) → 'serving' → (Complete pressed) → 'completed'
                                        │
                                        └─→ (OK pressed) → stays 'serving'
```

## Example Scenarios

### Scenario 1: Complete Service Flow
1. Status: "✓ Ready to serve"
2. Tap "Call Regular" for CASHIER
3. Status: "👤 Serving: C001"
4. Tap "Complete Service"
5. Status: "✓ Ready to serve"
6. Queue count decreases

### Scenario 2: Dismiss Without Completing
1. Status: "✓ Ready to serve"
2. Tap "Call Priority" for OPD
3. Status: "👤 Serving: O001"
4. Tap "OK" (dismiss)
5. Status: "👤 Serving: O001" (stays)
6. Customer still in serving state

### Scenario 3: Multiple Calls
1. Status: "✓ Ready to serve"
2. Call customer C001
3. Status: "👤 Serving: C001"
4. Complete service
5. Status: "✓ Ready to serve"
6. Call customer C002
7. Status: "👤 Serving: C002"
8. And so on...
```