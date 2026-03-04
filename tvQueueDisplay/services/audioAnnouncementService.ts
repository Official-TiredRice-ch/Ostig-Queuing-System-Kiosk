import { Audio } from 'expo-av';

class AudioAnnouncementService {
  private sound: Audio.Sound | null = null;
  private isPlaying: boolean = false;

  async initialize() {
    try {
      // Set audio mode for playback
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });
      console.log('✅ Audio initialized');
    } catch (error) {
      console.error('❌ Error initializing audio:', error);
    }
  }

  async announceTicket(ticketNumber: string, tellerNumber: string): Promise<boolean> {
    try {
      if (this.isPlaying) {
        console.log('⏭️ Already playing, skipping...');
        return false;
      }

      console.log('🔊 Announcing via audio:', ticketNumber, tellerNumber);
      this.isPlaying = true;

      // Unload previous sound if exists
      if (this.sound) {
        await this.sound.unloadAsync();
        this.sound = null;
      }

      // Generate TTS audio URL using Google Translate TTS API (free, no key needed)
      const message = `Now serving ticket number ${ticketNumber}. Please go to Teller ${tellerNumber}.`;
      const encodedMessage = encodeURIComponent(message);
      
      // Google Translate TTS API (free, works without API key)
      const audioUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=tw-ob&q=${encodedMessage}`;
      
      console.log('📥 Loading audio from URL...');
      
      // Load and play audio
      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true, volume: 1.0 },
        this.onPlaybackStatusUpdate
      );
      
      this.sound = sound;
      console.log('✅ Audio loaded and playing');
      
      return true;
    } catch (error) {
      console.error('❌ Error announcing ticket:', error);
      this.isPlaying = false;
      return false;
    }
  }

  private onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      if (status.didJustFinish) {
        console.log('✅ Audio playback finished');
        this.isPlaying = false;
        this.cleanup();
      }
      if (status.error) {
        console.error('❌ Audio playback error:', status.error);
        this.isPlaying = false;
        this.cleanup();
      }
    }
  };

  private async cleanup() {
    try {
      if (this.sound) {
        await this.sound.unloadAsync();
        this.sound = null;
      }
    } catch (error) {
      console.error('Error cleaning up sound:', error);
    }
  }

  async stop() {
    try {
      if (this.sound) {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
        this.sound = null;
      }
      this.isPlaying = false;
      console.log('⏹️ Audio stopped');
    } catch (error) {
      console.error('Error stopping audio:', error);
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export default new AudioAnnouncementService();
