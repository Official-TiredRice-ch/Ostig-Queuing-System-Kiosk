# Audio Announcement Solution

## Problem
Android TV doesn't support expo-speech TTS properly. Even with Google TTS installed, Speech.speak() times out and doesn't produce audio.

## Root Cause
Many Android TV devices don't have proper TTS engine support or the TTS engine doesn't respond to app requests. This is a known limitation of Android TV.

## Solution
Switched from `expo-speech` to `expo-av` (Audio) with web-based TTS generation.

### How It Works
1. When a ticket needs to be announced, we generate the announcement text
2. Use Google Translate TTS API (free, no API key needed) to convert text to audio
3. Download and play the audio file using expo-av
4. Audio plays through TV speakers

### Implementation

#### audioAnnouncementService.ts
- Manages audio playback using expo-av
- Generates TTS audio URLs using Google Translate API
- Handles audio lifecycle (load, play, cleanup)
- Prevents overlapping announcements

#### TVDashboardEnhanced.tsx
- Replaced expo-speech with audioAnnouncementService
- Same announcement logic, different delivery method
- Still tracks is_calling status from backend

### API Used
**Google Translate TTS API**
- URL: `https://translate.google.com/translate_tts`
- Parameters:
  - `ie=UTF-8` - Input encoding
  - `tl=en` - Target language (English)
  - `client=tw-ob` - Client identifier
  - `q=[message]` - Text to speak
- Free, no API key required
- Returns MP3 audio file

### Advantages
✅ Works on Android TV without TTS engine
✅ No additional permissions needed
✅ Reliable audio playback
✅ Free (uses Google's public API)
✅ Natural-sounding voice
✅ No timeout issues

### Disadvantages
⚠️ Requires internet connection
⚠️ Slight delay (download audio first)
⚠️ Depends on Google's API availability

## Testing

### Test on TV
1. Push update: `eas update --branch preview --message "Audio announcements"`
2. Call a customer from teller app
3. TV should download and play audio announcement
4. Check console for logs:
   - `🔊 Starting audio announcement`
   - `📥 Loading audio from URL...`
   - `✅ Audio loaded and playing`
   - `✅ Audio playback finished`

### Troubleshooting

#### No sound but logs show success
- Check TV volume
- Check TV audio output settings
- Try playing a video on TV to verify audio works

#### "Error loading audio" in logs
- Check internet connection
- Verify TV can access external URLs
- Google TTS API might be temporarily unavailable

#### Audio cuts off or stutters
- Network speed issue
- Try reducing announcement length
- Check TV's network connection quality

## Alternative Solutions (if needed)

### Option 1: Pre-recorded Audio Files
Store pre-recorded MP3 files in the app:
- "Now serving ticket number"
- Individual numbers (1, 2, 3, etc.)
- "Please go to Teller"
- Concatenate and play

### Option 2: Different TTS API
Use other TTS services:
- Amazon Polly (requires AWS account)
- Microsoft Azure TTS (requires Azure account)
- ElevenLabs (high quality, paid)

### Option 3: Local TTS Server
Run a TTS server on the backend:
- Use Python with gTTS or pyttsx3
- Generate audio files on demand
- Serve via HTTP endpoint

## Files Changed
- `tvQueueDisplay/services/audioAnnouncementService.ts` (NEW)
- `tvQueueDisplay/components/TVDashboardEnhanced.tsx` (MODIFIED)
- Removed dependency on expo-speech
- Added expo-av for audio playback

## Deployment
```bash
cd tvQueueDisplay
eas update --branch preview --message "Audio announcement system"
```

No rebuild needed - this is a code-only change!
