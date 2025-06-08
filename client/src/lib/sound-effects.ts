export class SoundEffectsService {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();

  constructor() {
    // Initialize audio context on user interaction
    this.initializeAudio();
  }

  private async initializeAudio() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn("Audio context not supported:", error);
    }
  }

  async playSpinSound(): Promise<void> {
    try {
      // Create a synthetic spin sound using Web Audio API
      if (!this.audioContext) {
        await this.initializeAudio();
      }

      if (!this.audioContext) {
        return;
      }

      // Resume audio context if suspended
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      // Create a spinning wheel sound effect
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // Create a rising then falling frequency for spin effect
      oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 1);
      oscillator.frequency.exponentialRampToValueAtTime(150, this.audioContext.currentTime + 3.5);

      // Fade in and out
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.1);
      gainNode.gain.linearRampToValueAtTime(0.05, this.audioContext.currentTime + 3);
      gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 4);

      oscillator.type = 'sine';
      oscillator.start();
      oscillator.stop(this.audioContext.currentTime + 4);

    } catch (error) {
      console.warn("Could not play spin sound:", error);
    }
  }

  async playSuccessSound(): Promise<void> {
    try {
      if (!this.audioContext) {
        await this.initializeAudio();
      }

      if (!this.audioContext) {
        return;
      }

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      // Create a success chime sound
      const oscillator1 = this.audioContext.createOscillator();
      const oscillator2 = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator1.connect(gainNode);
      oscillator2.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator1.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
      oscillator2.frequency.setValueAtTime(659.25, this.audioContext.currentTime); // E5

      gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

      oscillator1.type = 'sine';
      oscillator2.type = 'sine';
      
      oscillator1.start();
      oscillator2.start();
      
      oscillator1.stop(this.audioContext.currentTime + 0.5);
      oscillator2.stop(this.audioContext.currentTime + 0.5);

    } catch (error) {
      console.warn("Could not play success sound:", error);
    }
  }

  async playClickSound(): Promise<void> {
    try {
      if (!this.audioContext) {
        await this.initializeAudio();
      }

      if (!this.audioContext) {
        return;
      }

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      // Create a subtle click sound
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);

      gainNode.gain.setValueAtTime(0.05, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

      oscillator.type = 'square';
      oscillator.start();
      oscillator.stop(this.audioContext.currentTime + 0.1);

    } catch (error) {
      console.warn("Could not play click sound:", error);
    }
  }

  // Enable audio on user interaction
  enableAudio(): void {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
}

export const soundEffects = new SoundEffectsService();
