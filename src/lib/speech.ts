import { requestTextToSpeech } from '../services/gemini';

let currentAudio: HTMLAudioElement | null = null;
let currentSynthUtterance: SpeechSynthesisUtterance | null = null;
let sharedAudioContext: AudioContext | null = null;

export const getStoredSpeechRate = (): number => {
  if (typeof window === 'undefined') return 1.0;
  const saved = localStorage.getItem('ai_speech_rate');
  return saved ? parseFloat(saved) : 1.0;
};

export const setStoredSpeechRate = (rate: number) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('ai_speech_rate', rate.toString());
  }
};

export const stopAiVoice = () => {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch (e) {
      console.warn("Audio pause error:", e);
    }
    currentAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      console.warn("SpeechSynthesis cancel error:", e);
    }
    currentSynthUtterance = null;
  }
};

/**
 * Encodes 16-bit mono PCM into a standard, browser-playable WAV Blob
 */
export function pcm16ToWavBlob(
  pcmBytes: Uint8Array,
  sampleRate: number = 24000,
  numChannels: number = 1
): Blob {
  // Check if it already has a RIFF header
  if (
    pcmBytes.length >= 12 &&
    pcmBytes[0] === 0x52 && // 'R'
    pcmBytes[1] === 0x49 && // 'I'
    pcmBytes[2] === 0x46 && // 'F'
    pcmBytes[3] === 0x46    // 'F'
  ) {
    return new Blob([pcmBytes as BlobPart], { type: 'audio/wav' });
  }

  const byteRate = sampleRate * numChannels * 2;
  const blockAlign = numChannels * 2;
  const dataSize = pcmBytes.length;
  const totalSize = 36 + dataSize;

  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  // RIFF identifier
  view.setUint8(0, 0x52); // R
  view.setUint8(1, 0x49); // I
  view.setUint8(2, 0x46); // F
  view.setUint8(3, 0x46); // F
  view.setUint32(4, totalSize, true);
  // WAVE
  view.setUint8(8, 0x57);  // W
  view.setUint8(9, 0x41);  // A
  view.setUint8(10, 0x56); // V
  view.setUint8(11, 0x45); // E

  // 'fmt ' chunk
  view.setUint8(12, 0x66); // f
  view.setUint8(13, 0x6d); // m
  view.setUint8(14, 0x74); // t
  view.setUint8(15, 0x20); // (space)
  view.setUint32(16, 16, true); // Subchunk1Size for PCM
  view.setUint16(20, 1, true);  // AudioFormat 1 = PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16 bits per sample

  // 'data' chunk
  view.setUint8(36, 0x64); // d
  view.setUint8(37, 0x61); // a
  view.setUint8(38, 0x74); // t
  view.setUint8(39, 0x61); // a
  view.setUint32(40, dataSize, true);

  return new Blob([header, pcmBytes as BlobPart], { type: 'audio/wav' });
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64.replace(/\s/g, ''));
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export const playAiVoice = async (
  text: string, 
  voiceName: string = 'Zephyr',
  onStart?: () => void,
  onEnd?: () => void,
  customRate?: number
): Promise<boolean> => {
  if (!text || !text.trim()) return false;
  
  const speechRate = customRate ?? getStoredSpeechRate();

  // Clean text from markdown formatting for cleaner speech synthesis
  const cleanText = text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`.*?`/g, '')
    .replace(/[#*_`~>[\]]/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/\n+/g, ' ')
    .trim();

  if (!cleanText) return false;

  stopAiVoice();

  if (onStart) onStart();

  try {
    // 1. Try StudySnap Gemini TTS voice service
    const response = await requestTextToSpeech(cleanText, voiceName);
    
    if (response && response.audio) {
      const pcmBytes = base64ToUint8Array(response.audio);
      const audioBlob = pcm16ToWavBlob(pcmBytes, 24000, 1);
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      currentAudio = audio;
      audio.playbackRate = Math.min(2.0, Math.max(0.5, speechRate));

      let hasCleanedUp = false;
      const cleanup = () => {
        if (hasCleanedUp) return;
        hasCleanedUp = true;
        currentAudio = null;
        URL.revokeObjectURL(audioUrl);
      };

      audio.onended = () => {
        cleanup();
        if (onEnd) onEnd();
      };

      audio.onerror = () => {
        cleanup();
        // Fallback to browser synthesis
        speakWithBrowserSynthesis(cleanText, speechRate, onEnd);
      };

      try {
        await audio.play();
        return true;
      } catch (playErr) {
        console.warn("[AI Voice Audio.play error, falling back to Web Audio/Speech]:", playErr);
        cleanup();
        return speakWithBrowserSynthesis(cleanText, speechRate, onEnd);
      }
    } else {
      // Fallback
      return speakWithBrowserSynthesis(cleanText, speechRate, onEnd);
    }
  } catch (err) {
    console.warn("[AI Voice Playback Warning, falling back to Web Speech]:", err);
    return speakWithBrowserSynthesis(cleanText, speechRate, onEnd);
  }
};

const speakWithBrowserSynthesis = (text: string, rate: number, onEnd?: () => void): boolean => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    currentSynthUtterance = utterance;
    utterance.rate = Math.min(2.0, Math.max(0.5, rate));
    utterance.pitch = 1.0;

    // Pick natural voice if available
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(v => (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Premium')) && v.lang.startsWith('en'));
    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    utterance.onend = () => {
      currentSynthUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      currentSynthUtterance = null;
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (e) {
    console.error("Browser speech synthesis failed:", e);
    if (onEnd) onEnd();
    return false;
  }
};

