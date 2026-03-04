# 🔊 Text-to-Speech Feature

## What It Does

When a teller calls a customer from the teller-caller app, the TV automatically announces:

> **"Now serving ticket number PT-1. Please go to Teller 1."**

## How It Works

```
Teller calls customer → Backend updates → TV detects change → TV announces
```

1. Teller presses "Call" button in teller-caller app
2. Backend creates serving record
3. TV polls backend every 2 seconds
4. TV detects new ticket number
5. TV speaks announcement
6. Shows "🔊 ANNOUNCING" badge while speaking

## Code Changes

### Added expo-speech Package
```bash
npm install expo-speech
```

### Added to TVDashboardEnhanced.tsx

1. **Import Speech API**
   ```typescript
   import * as Speech from 'expo-speech';
   ```

2. **Track Last Announced Ticket**
   ```typescript
   const lastAnnouncedTicket = useRef<string | null>(null);
   ```

3. **Announcement Function**
   ```typescript
   const announceTicket = async (ticket: QueueTicket) => {
     const message = `Now serving ticket number ${ticket.service_ticket}. 
                      Please go to Teller ${tellerNumber}.`;
     await Speech.speak(message, {
       language: 'en-US',
       pitch: 1.0,
       rate: 0.85,
       volume: 1.0,
     });
   };
   ```

4. **Auto-Detect New Tickets**
   ```typescript
   useEffect(() => {
     if (currentServing && currentServing.service_ticket !== lastAnnouncedTicket.current) {
       announceTicket(currentServing);
     }
   }, [currentServing]);
   ```

5. **Visual Indicator**
   ```tsx
   {isSpeaking && (
     <View style={styles.speakingBadge}>
       <Text>🔊 ANNOUNCING</Text>
     </View>
   )}
   ```

## Customization

### Change Voice Speed
```typescript
rate: 0.85,  // 0.5 = slow, 1.0 = normal, 2.0 = fast
```

### Change Voice Pitch
```typescript
pitch: 1.0,  // 0.5 = low, 1.0 = normal, 2.0 = high
```

### Change Language
```typescript
language: 'en-US',  // or 'en-GB', 'en-AU', etc.
```

### Custom Message Format
```typescript
const message = `Ticket ${ticket.service_ticket} to counter ${tellerNumber}`;
```

## Testing

1. **Start backend**: `node backend/server.js`
2. **Start TV display**: `npx expo start` (press `w` for web)
3. **Open teller-caller app**
4. **Call a customer**
5. **Listen for announcement on TV**

## Build for Production

```bash
cd tvQueueDisplay
npx eas build --profile preview --platform android
```

Install on Android TV and test!

## Features

- ✅ Automatic announcements
- ✅ No duplicate announcements
- ✅ Clear, slow speech
- ✅ Visual indicator
- ✅ Extracts teller number
- ✅ Works on Android TV
- ✅ Configurable voice settings

## Example Announcements

| Ticket | Teller | Announcement |
|--------|--------|--------------|
| PT-1 | Teller 1 | "Now serving ticket number PT-1. Please go to Teller 1." |
| C-5 | Teller 2 | "Now serving ticket number C-5. Please go to Teller 2." |
| L-3 | Teller 3 | "Now serving ticket number L-3. Please go to Teller 3." |

---

**Simple, effective, and automatic!** 🎉
