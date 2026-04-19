import { useRef, useState, useCallback } from 'react';

const BPM = 126;
const EIGHTH = 60 / BPM / 2; // seconds per 8th note

// Frequencies (Hz)
const F2=87.31, G2=98.00, A2=110.00;
const C3=130.81, D3=146.83, E3=164.81, F3=174.61, G3=196.00;
const F4=349.23, G4=392.00, A4=440.00, B4=493.88;
const C5=523.25, D5=587.33, E5=659.25, F5=698.46, G5=783.99, A5=880.00, B5=987.77;
const C6=1046.50;
const R=0;

// 4-bar, 32 8th-note slot-machine melody over I-V-vi-IV (C-G-Am-F)
const MELODY = [
  C5, R,  E5, G5, C6, G5, E5, C5,   // bar 1: C maj arpeggio up & back
  G5, R,  D5, B4, D5, G4, B4, R,    // bar 2: G maj descend
  A5, R,  E5, C5, E5, A5, C5, E5,   // bar 3: A min shimmer
  C5, R,  A4, F4, G4, A4, C5, R,    // bar 4: F→G resolve
];

// Root bass notes (hit on downbeats)
const BASS = [
  C3, R, R, R, C3, R, G3, R,
  G2, R, R, R, G2, R, D3, R,
  A2, R, R, R, A2, R, E3, R,
  F2, R, R, R, G2, R, R,  R,
];

// hi-hat volume per step (alternating open/closed feel)
const HH_VOL = Array.from({ length: 32 }, (_, i) => i % 2 === 0 ? 0.055 : 0.028);

// kick on every beat (step 0, 4, 8…)
const KICK  = Array.from({ length: 32 }, (_, i) => i % 4 === 0);
// snare on beat 2 & 4 (step 2, 6, 10…)
const SNARE = Array.from({ length: 32 }, (_, i) => i % 4 === 2);

function buildNoiseBuf(ac) {
  const size = Math.ceil(ac.sampleRate * 0.15);
  const buf  = ac.createBuffer(1, size, ac.sampleRate);
  const d    = buf.getChannelData(0);
  for (let i = 0; i < size; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

export function useMusic() {
  const s = useRef({ ctx: null, master: null, echo: null, noiseBuf: null,
                     timerId: null, step: 0, nextTime: 0, playing: false });
  const [isPlaying, setIsPlaying] = useState(false);

  const init = useCallback(() => {
    if (s.current.ctx) return;
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const master = ac.createGain();
    master.gain.value = 0;

    // Echo send — delay of one 8th note, 20% wet
    const delay     = ac.createDelay(0.5);
    delay.delayTime.value = EIGHTH;
    const echoGain  = ac.createGain();
    echoGain.gain.value = 0.18;
    delay.connect(echoGain);
    echoGain.connect(master);

    master.connect(ac.destination);

    s.current.ctx      = ac;
    s.current.master   = master;
    s.current.echo     = delay;
    s.current.noiseBuf = buildNoiseBuf(ac);
  }, []);

  // ── note players ──────────────────────────────────────────────────────────

  const playMelody = useCallback((freq, time) => {
    if (!freq) return;
    const { ctx, master, echo } = s.current;
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    osc.detune.value = (Math.random() - 0.5) * 8; // subtle warmth
    g.gain.setValueAtTime(0.11, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + EIGHTH * 0.72);
    osc.connect(g);
    g.connect(master);
    g.connect(echo);   // wet echo send
    osc.start(time);
    osc.stop(time + EIGHTH * 0.75);
  }, []);

  const playBass = useCallback((freq, time) => {
    if (!freq) return;
    const { ctx, master } = s.current;
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.22, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + EIGHTH * 1.7);
    osc.connect(g);
    g.connect(master);
    osc.start(time);
    osc.stop(time + EIGHTH * 1.75);
  }, []);

  const playHihat = useCallback((vol, time) => {
    const { ctx, master, noiseBuf } = s.current;
    if (!noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = 8000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
    src.connect(hpf);
    hpf.connect(g);
    g.connect(master);
    src.start(time);
    src.stop(time + 0.04);
  }, []);

  const playKick = useCallback((time) => {
    const { ctx, master } = s.current;
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105, time);
    osc.frequency.exponentialRampToValueAtTime(28, time + 0.1);
    g.gain.setValueAtTime(0.5, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    osc.connect(g);
    g.connect(master);
    osc.start(time);
    osc.stop(time + 0.15);
  }, []);

  const playSnare = useCallback((time) => {
    const { ctx, master, noiseBuf } = s.current;
    if (!noiseBuf) return;
    // Noise body
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bpf = ctx.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.frequency.value = 1800;
    bpf.Q.value = 0.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.18, time);
    ng.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
    src.connect(bpf);
    bpf.connect(ng);
    ng.connect(master);
    src.start(time);
    src.stop(time + 0.08);
    // Tone snap
    const osc = ctx.createOscillator();
    const og  = ctx.createGain();
    osc.frequency.value = 190;
    og.gain.setValueAtTime(0.09, time);
    og.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
    osc.connect(og);
    og.connect(master);
    osc.start(time);
    osc.stop(time + 0.045);
  }, []);

  // ── scheduler ─────────────────────────────────────────────────────────────

  const scheduleStep = useCallback((step, time) => {
    const i = step % 32;
    playMelody(MELODY[i], time);
    playBass(BASS[i], time);
    playHihat(HH_VOL[i], time);
    if (KICK[i])  playKick(time);
    if (SNARE[i]) playSnare(time);
  }, [playMelody, playBass, playHihat, playKick, playSnare]);

  const runScheduler = useCallback(() => {
    const { ctx, playing } = s.current;
    if (!ctx || !playing) return;
    const LOOKAHEAD = 0.12;
    while (s.current.nextTime < ctx.currentTime + LOOKAHEAD) {
      scheduleStep(s.current.step, s.current.nextTime);
      s.current.nextTime += EIGHTH;
      s.current.step++;
    }
    s.current.timerId = setTimeout(runScheduler, 20);
  }, [scheduleStep]);

  // ── start / stop / toggle ─────────────────────────────────────────────────

  const start = useCallback(() => {
    init();
    const { ctx, master, playing } = s.current;
    if (playing) return;
    if (ctx.state === 'suspended') ctx.resume();
    s.current.playing  = true;
    s.current.step     = 0;
    s.current.nextTime = ctx.currentTime + 0.05;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.6);
    setIsPlaying(true);
    runScheduler();
  }, [init, runScheduler]);

  const stop = useCallback(() => {
    const { ctx, master, playing, timerId } = s.current;
    if (!playing) return;
    s.current.playing = false;
    if (timerId) clearTimeout(timerId);
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
    }
    setIsPlaying(false);
  }, []);

  const toggle = useCallback(() => {
    s.current.playing ? stop() : start();
  }, [start, stop]);

  return { isPlaying, toggle };
}
