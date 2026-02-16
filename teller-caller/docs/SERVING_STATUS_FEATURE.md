# Serving Status Feature

## Overview
The bottom status bar now dynamically updates to show when a customer is being served and returns to "Ready to serve" when the service is completed.

## How It Works

### Status States

**1. Ready to Serve (Default)**
- Icon: Green checkmark circle
- Text: "Ready to serve"
- Color: Green (#059669)
- Shows when: No customer is currently being served

**2. Serving Customer**
- Icon: Person outline
- Text: "Serving: [Ticket Number]"
- Color: Orange (#d97706)
- Shows when: A customer has been called and is being served

## User Flow

1. **Teller calls a customer** (Regular or Priority)
   - Status changes to "Serving: C001" (or whatever ticket number)
   - Alert shows customer details

2. **Teller completes service**
   - Taps "Complete Service" button in alert
   - Customer status updated to 'completed' in database
   - Status bar returns to "Ready to serve"
   - Queue data refreshes automatically

3. **Alternative: Teller dismisses alert**
   - Taps "OK" without completing
   - Status remains as "Serving"
   - Customer stays in 'serving' status in database
   - Queue data refreshes

## Implementation Details

### State Management
```typescript
const [isServing, setIsServing] = useState(false);
const [currentCustomer, setCurrentCustomer] = useState<{
  name: string;
  number: string;
  service: string;
} | null>(null);
```

### Callbacks
- `onCustomerCalled`: Triggered when customer is called
- `onServiceCompleted`: Triggered when service is marked complete

### Component Communication
- Parent component (index.tsx) manages serving state
- Child component (services.tsx) triggers callbacks
- Status bar reflects current state in real-time

## Visual Indicators

### Ready State
```
✓ Ready to serve
```

### Serving State
```
👤 Serving: C001
```

## Benefits

- **Real-time Feedback**: Tellers see exactly what's happening
- **Clear Status**: No confusion about current service state
- **Visual Distinction**: Different colors for different states
- **Automatic Updates**: Status changes automatically with actions

## Future Enhancements

Possible additions:
- Show customer name in status bar
- Add service timer
- Show service type being handled
- Add sound/vibration when calling customer