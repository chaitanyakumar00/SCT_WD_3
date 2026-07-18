// Audio Engine synthesizing sound effects and ambient music using Web Audio API

class AudioEngine {
  private ctx: AudioContext | null = null;
  private isMusicPlaying = false;
  private musicInterval: any = null;
  private gainNode: GainNode | null = null;
  private musicGainNode: GainNode | null = null;
  private sfxGainNode: GainNode | null = null;

  // Sound settings
  public soundEnabled = true;
  public musicEnabled = true;

  constructor() {
    // Audio Context is initialized lazily on first user interaction
  }

  private init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      
      // Setup gains
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.gainNode.connect(this.ctx.destination);

      this.musicGainNode = this.ctx.createGain();
      this.musicGainNode.gain.setValueAtTime(0.12, this.ctx.currentTime); // Soft background
      this.musicGainNode.connect(this.gainNode);

      this.sfxGainNode = this.ctx.createGain();
      this.sfxGainNode.gain.setValueAtTime(0.4, this.ctx.currentTime); // Standard SFX volume
      this.sfxGainNode.connect(this.gainNode);
    } catch (e) {
      console.error('Web Audio API not supported', e);
    }
  }

  private resumeContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Setters for settings
  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (this.sfxGainNode && this.ctx) {
      this.sfxGainNode.gain.setValueAtTime(enabled ? 0.4 : 0, this.ctx.currentTime);
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.musicGainNode && this.ctx) {
      this.musicGainNode.gain.setValueAtTime(enabled ? 0.12 : 0, this.ctx.currentTime);
    }
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  // SFX: UI Click
  public playClick() {
    if (!this.soundEnabled) return;
    this.resumeContext();
    if (!this.ctx || !this.sfxGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  // SFX: Placement - O (Resonant Ring)
  public playPlacementO() {
    if (!this.soundEnabled) return;
    this.resumeContext();
    if (!this.ctx || !this.sfxGainNode) return;

    const t = this.ctx.currentTime;
    
    // Fundamental tone
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(329.63, t); // E4
    osc1.frequency.exponentialRampToValueAtTime(440, t + 0.3); // Glide to A4

    // High shimmer
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(880, t); // A5
    
    gain1.gain.setValueAtTime(0.25, t);
    gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

    gain2.gain.setValueAtTime(0.1, t);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc1.connect(gain1);
    gain1.connect(this.sfxGainNode);

    osc2.connect(gain2);
    gain2.connect(this.sfxGainNode);

    osc1.start(t);
    osc1.stop(t + 0.4);
    osc2.start(t);
    osc2.stop(t + 0.25);
  }

  // SFX: Placement - X (Crisp Sweep/Slash)
  public playPlacementX() {
    if (!this.soundEnabled) return;
    this.resumeContext();
    if (!this.ctx || !this.sfxGainNode) return;

    const t = this.ctx.currentTime;

    // Swoosh noise or low frequency build-up
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.2); // downward pitch slide

    // Modulator for vibration
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    mod.frequency.value = 50;
    modGain.gain.value = 40;
    
    mod.connect(modGain);
    modGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    gain.connect(this.sfxGainNode);

    mod.start(t);
    osc.start(t);

    mod.stop(t + 0.22);
    osc.stop(t + 0.22);
  }

  // SFX: Hint requested
  public playHint() {
    if (!this.soundEnabled) return;
    this.resumeContext();
    if (!this.ctx || !this.sfxGainNode) return;

    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.08);
      gain.gain.setValueAtTime(0.15, t + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGainNode!);
      osc.start(t + i * 0.08);
      osc.stop(t + i * 0.08 + 0.2);
    });
  }

  // SFX: Victory Fanfare
  public playVictory() {
    if (!this.soundEnabled) return;
    this.resumeContext();
    if (!this.ctx || !this.sfxGainNode) return;

    const t = this.ctx.currentTime;
    const chord = [261.63, 329.63, 392.00, 523.25, 659.25]; // C4, E4, G4, C5, E5
    
    chord.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.1);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, t + idx * 0.1 + 0.6); // slight upward slide
      
      gain.gain.setValueAtTime(0.15, t + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.1 + 1.2);
      
      osc.connect(gain);
      gain.connect(this.sfxGainNode!);
      
      osc.start(t + idx * 0.1);
      osc.stop(t + idx * 0.1 + 1.2);
    });
  }

  // SFX: Draw
  public playDraw() {
    if (!this.soundEnabled) return;
    this.resumeContext();
    if (!this.ctx || !this.sfxGainNode) return;

    const t = this.ctx.currentTime;
    // Peaceful, resolving minor to major tone
    const notes = [293.66, 349.23, 440.00]; // D4, F4, A4 (D minor chord) sliding to D major
    
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (idx === 1) {
        osc.frequency.exponentialRampToValueAtTime(369.99, t + 0.4); // F4 glide to F#4 (Minor -> Major resolve)
      }
      
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
      
      osc.connect(gain);
      gain.connect(this.sfxGainNode!);
      
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  // SFX: Undo/Redo/Reset/Pause
  public playSwoosh() {
    if (!this.soundEnabled) return;
    this.resumeContext();
    if (!this.ctx || !this.sfxGainNode) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(350, t + 0.15);
    
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    
    osc.connect(gain);
    gain.connect(this.sfxGainNode);
    
    osc.start(t);
    osc.stop(t + 0.15);
  }

  // Ambient Forest Background Music loop
  public startMusic() {
    if (!this.musicEnabled || this.isMusicPlaying) return;
    this.resumeContext();
    this.isMusicPlaying = true;
    
    let bar = 0;
    const playBar = () => {
      if (!this.isMusicPlaying || !this.ctx || !this.musicGainNode) return;
      const t = this.ctx.currentTime;
      
      // Warm chord progressions for the cinematic forest
      // Progression: Am7 -> Fmaj7 -> Cmaj7 -> G6
      const progressions = [
        [220.00, 261.63, 329.63, 392.00], // A3 C4 E4 G4 (Am7)
        [174.61, 261.63, 329.63, 349.23], // F3 C4 E4 F4 (Fmaj7)
        [261.63, 329.63, 392.00, 523.25], // C4 E4 G4 C5 (Cmaj7)
        [196.00, 293.66, 392.00, 493.88]  // G3 D4 G4 B4 (G6)
      ];
      
      const chord = progressions[bar % progressions.length];
      
      chord.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        
        osc.type = 'sine';
        // Add subtle vibrato
        const vibrato = this.ctx!.createOscillator();
        const vibratoGain = this.ctx!.createGain();
        vibrato.frequency.value = 1.5; // slow drift
        vibratoGain.gain.value = 3; // soft bend
        vibrato.connect(vibratoGain);
        vibratoGain.connect(osc.frequency);
        
        osc.frequency.setValueAtTime(freq, t + idx * 0.15);
        
        // Gentle swell
        gain.gain.setValueAtTime(0.0, t + idx * 0.15);
        gain.gain.linearRampToValueAtTime(0.12, t + idx * 0.15 + 1.0);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.15 + 4.5);
        
        osc.connect(gain);
        gain.connect(this.musicGainNode!);
        
        vibrato.start(t + idx * 0.15);
        osc.start(t + idx * 0.15);
        
        vibrato.stop(t + idx * 0.15 + 5.0);
        osc.stop(t + idx * 0.15 + 5.0);
      });
      
      // Random delicate forest sparkle (high chime)
      if (Math.random() > 0.4) {
        const sparkles = [880.00, 987.77, 1046.50, 1174.66, 1318.51]; // A5 B5 C6 D6 E6
        const chimeFreq = sparkles[Math.floor(Math.random() * sparkles.length)];
        const chimeOsc = this.ctx.createOscillator();
        const chimeGain = this.ctx.createGain();
        const chimeDelay = Math.random() * 2.0 + 1.0;
        
        chimeOsc.type = 'sine';
        chimeOsc.frequency.setValueAtTime(chimeFreq, t + chimeDelay);
        chimeGain.gain.setValueAtTime(0, t + chimeDelay);
        chimeGain.gain.linearRampToValueAtTime(0.06, t + chimeDelay + 0.1);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, t + chimeDelay + 2.0);
        
        chimeOsc.connect(chimeGain);
        chimeGain.connect(this.musicGainNode);
        
        chimeOsc.start(t + chimeDelay);
        chimeOsc.stop(t + chimeDelay + 2.0);
      }

      bar++;
      this.musicInterval = setTimeout(playBar, 5000); // bar length is 5s
    };

    playBar();
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearTimeout(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const audio = new AudioEngine();
