/**
 * Web Audio API Sound Synthesizer for offline ambient focus sounds & notifications
 */

import { AmbientSoundType } from '../types';

let audioCtx: AudioContext | null = null;
let activeAmbientNodes: {
  sourceNodes: AudioNode[];
  gainNode: GainNode;
  stop: () => void;
} | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a clear, gentle notification bell chime
 */
export function playChime(type: 'complete' | 'start' | 'alert' = 'complete') {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'complete') {
      // Harmonic celebratory bell
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.15); // C6

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.2);
    } else if (type === 'start') {
      // Gentle start tone
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now); // A4
      osc.frequency.setValueAtTime(659.25, now + 0.12); // E5

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.8);
    } else {
      // Subtle click/alert
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
    }
  } catch (err) {
    console.warn('Audio play failed:', err);
  }
}

/**
 * Start ambient background noise
 */
export function startAmbientSound(type: AmbientSoundType, volume = 0.5) {
  stopAmbientSound();
  if (type === 'none') return;

  try {
    const ctx = getAudioContext();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.max(0.01, Math.min(volume, 1)), ctx.currentTime);
    masterGain.connect(ctx.destination);

    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    if (type === 'rain') {
      // Pink / Brown filtered noise with low-pass resonance
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, ctx.currentTime);
      filter.Q.setValueAtTime(1.5, ctx.currentTime);

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(120, ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(highpass);
      highpass.connect(masterGain);

      whiteNoise.start();

      activeAmbientNodes = {
        sourceNodes: [whiteNoise, filter, highpass],
        gainNode: masterGain,
        stop: () => {
          try {
            whiteNoise.stop();
            whiteNoise.disconnect();
          } catch {
            // ignore
          }
        },
      };
    } else if (type === 'cafe') {
      // Warm low murmur with subtle mid bandpass
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(450, ctx.currentTime);
      filter.Q.setValueAtTime(0.8, ctx.currentTime);

      // Add gentle LFO to simulate ambient hum
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.2, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.2, ctx.currentTime);
      lfo.connect(lfoGain.gain);

      whiteNoise.connect(filter);
      filter.connect(masterGain);

      whiteNoise.start();
      lfo.start();

      activeAmbientNodes = {
        sourceNodes: [whiteNoise, filter, lfo, lfoGain],
        gainNode: masterGain,
        stop: () => {
          try {
            whiteNoise.stop();
            lfo.stop();
            whiteNoise.disconnect();
          } catch {
            // ignore
          }
        },
      };
    } else if (type === 'forest') {
      // Rustling breeze + soft chirp modulation
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, ctx.currentTime);
      filter.Q.setValueAtTime(2.0, ctx.currentTime);

      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.15, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(300, ctx.currentTime);
      lfo.connect(filter.frequency);

      whiteNoise.connect(filter);
      filter.connect(masterGain);

      whiteNoise.start();
      lfo.start();

      activeAmbientNodes = {
        sourceNodes: [whiteNoise, filter, lfo, lfoGain],
        gainNode: masterGain,
        stop: () => {
          try {
            whiteNoise.stop();
            lfo.stop();
            whiteNoise.disconnect();
          } catch {
            // ignore
          }
        },
      };
    } else if (type === 'campfire') {
      // Low rumble crackle
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(350, ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(masterGain);

      whiteNoise.start();

      activeAmbientNodes = {
        sourceNodes: [whiteNoise, filter],
        gainNode: masterGain,
        stop: () => {
          try {
            whiteNoise.stop();
            whiteNoise.disconnect();
          } catch {
            // ignore
          }
        },
      };
    } else if (type === 'whitenoise') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2500, ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(masterGain);

      whiteNoise.start();

      activeAmbientNodes = {
        sourceNodes: [whiteNoise, filter],
        gainNode: masterGain,
        stop: () => {
          try {
            whiteNoise.stop();
            whiteNoise.disconnect();
          } catch {
            // ignore
          }
        },
      };
    }
  } catch (err) {
    console.warn('Failed to start ambient sound:', err);
  }
}

export function setAmbientVolume(volume: number) {
  if (activeAmbientNodes && audioCtx) {
    try {
      activeAmbientNodes.gainNode.gain.setValueAtTime(Math.max(0, Math.min(volume, 1)), audioCtx.currentTime);
    } catch {
      // ignore
    }
  }
}

export function stopAmbientSound() {
  if (activeAmbientNodes) {
    try {
      activeAmbientNodes.stop();
    } catch {
      // ignore
    }
    activeAmbientNodes = null;
  }
}
