/**
 * Browser Web Speech API (en-US) TTS wrapper with calibrated rate control (1.0x / 0.75x).
 *
 * Key cross-platform fixes (Android Chrome, Samsung Internet, iOS Safari, Desktop Chrome):
 * 1. Normalizes voice.lang (`en_US` -> `en-us`) so Android local voices match reliably.
 * 2. Prefers `localService === true` US English voices, because remote network voices
 *    (e.g. Chrome's remote "Google US English") frequently ignore or barely alter utterance.rate.
 * 3. Assigns `utterance.voice` BEFORE `utterance.lang` and `utterance.rate` so engines
 *    do not reset the playback rate when attaching a voice.
 * 4. Calibrates slow mode (0.75x UI option) to an audibly clear slow Web Speech rate
 *    (0.55 on iOS, 0.58 on Android / single words, 0.62 on desktop sentences) with pitch 1.0.
 * 5. Defers `speak()` briefly after `cancel()` when active speech is interrupted, preventing
 *    Chromium/WebKit from dropping the new utterance or its rate.
 */

class TtsService {
  private initialized = false;
  private speakTimer: number | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  private isIOS(): boolean {
    if (typeof navigator === 'undefined') return false;
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }

  private isAndroid(): boolean {
    if (typeof navigator === 'undefined') return false;
    return /Android/i.test(navigator.userAgent);
  }

  private normalizeLang(lang: string): string {
    return lang.replace('_', '-').toLowerCase();
  }

  private initVoicesListener(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || this.initialized) {
      return;
    }
    this.initialized = true;
    // Trigger initial voice list population in Chromium/Safari
    window.speechSynthesis.getVoices();
  }

  private pickEnglishVoice(preferLocalForRateControl: boolean): SpeechSynthesisVoice | null {
    this.initVoicesListener();
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const usVoices = voices.filter((v) => this.normalizeLang(v.lang).startsWith('en-us'));
    const enVoices = voices.filter((v) => this.normalizeLang(v.lang).startsWith('en'));

    const localUsVoices = usVoices.filter((v) => v.localService);
    const localEnVoices = enVoices.filter((v) => v.localService);

    const preferredLocalNames = [
      'Samantha',
      'Ava',
      'Allison',
      'Microsoft Aria',
      'Microsoft Jenny',
      'Microsoft Zira',
      'Alex',
      'Karen',
      'en-us-x-sfg-local',
      'en-us-x-tpf-local',
      'English United States',
    ];

    const findByName = (pool: SpeechSynthesisVoice[], names: string[]) => {
      for (const name of names) {
        const match = pool.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
        if (match) return match;
      }
      return null;
    };

    // Always prefer local voices first (especially critical when rate != 1.0,
    // since remote network voices often ignore or clamp utterance.rate).
    if (localUsVoices.length > 0) {
      return findByName(localUsVoices, preferredLocalNames) ?? localUsVoices[0];
    }

    if (preferLocalForRateControl && localEnVoices.length > 0) {
      return findByName(localEnVoices, preferredLocalNames) ?? localEnVoices[0];
    }

    if (usVoices.length > 0) {
      return findByName(usVoices, ['Google US English', ...preferredLocalNames]) ?? usVoices[0];
    }

    return localEnVoices[0] ?? enVoices[0] ?? null;
  }

  /**
   * Maps UI speed toggle (1.0 or 0.75) to a perceptually clear Web Speech API rate
   * tailored for single words vs full sentences and mobile OS speech engines.
   */
  private computeEngineRate(requestedRate: 1.0 | 0.75, text: string): number {
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const isShortWord = wordCount <= 2;

    if (requestedRate === 0.75) {
      if (this.isIOS()) {
        return isShortWord ? 0.5 : 0.55;
      }
      if (this.isAndroid()) {
        return isShortWord ? 0.55 : 0.6;
      }
      return isShortWord ? 0.58 : 0.62;
    }

    // Normal 1.0x speed
    if (this.isIOS()) {
      return 0.92;
    }
    return 1.0;
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public stop(): void {
    if (this.speakTimer !== null) {
      window.clearTimeout(this.speakTimer);
      this.speakTimer = null;
    }
    this.currentUtterance = null;
    if (!this.isSupported()) return;
    window.speechSynthesis.cancel();
  }

  public speak(
    text: string,
    rate: 1.0 | 0.75 = 1.0,
    onStart?: () => void,
    onEnd?: () => void
  ): void {
    const cleaned = text.trim();
    if (!this.isSupported() || !cleaned) {
      onEnd?.();
      return;
    }

    try {
      const synth = window.speechSynthesis;
      const wasActive = synth.speaking || synth.pending;

      if (this.speakTimer !== null) {
        window.clearTimeout(this.speakTimer);
        this.speakTimer = null;
      }

      if (wasActive) {
        synth.cancel();
      }

      const startPlayback = () => {
        this.speakTimer = null;
        const utterance = new SpeechSynthesisUtterance(cleaned);
        const voice = this.pickEnglishVoice(rate < 1.0);
        const engineRate = this.computeEngineRate(rate, cleaned);

        // Assign voice BEFORE lang & rate so browsers do not reset rate on voice attach
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang || 'en-US';
        } else {
          utterance.lang = 'en-US';
        }

        utterance.rate = engineRate;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        utterance.onstart = () => onStart?.();
        utterance.onend = () => {
          if (this.currentUtterance === utterance) {
            this.currentUtterance = null;
          }
          onEnd?.();
        };
        utterance.onerror = () => {
          if (this.currentUtterance === utterance) {
            this.currentUtterance = null;
          }
          onEnd?.();
        };

        // Keep reference pinned until playback finishes (prevents Chrome GC bug)
        this.currentUtterance = utterance;
        synth.speak(utterance);
      };

      if (wasActive) {
        this.speakTimer = window.setTimeout(startPlayback, 60);
      } else {
        startPlayback();
      }
    } catch {
      onEnd?.();
    }
  }
}

export const ttsService = new TtsService();
