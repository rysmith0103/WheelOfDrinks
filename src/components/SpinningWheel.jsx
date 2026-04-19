import { useRef, useEffect, useCallback, useState, forwardRef, useImperativeHandle } from 'react';

const SEGMENT_COLORS = [
  { bg: '#7B1D1D', text: '#F0EBE1' },
  { bg: '#C9A535', text: '#0a0a0a' },
  { bg: '#1a1a1a', text: '#C9A535' },
  { bg: '#5A1515', text: '#F0EBE1' },
  { bg: '#A87B1E', text: '#0a0a0a' },
  { bg: '#1C1C1C', text: '#C9A535' },
  { bg: '#3D0E0E', text: '#F4A261' },
  { bg: '#8B6B1C', text: '#0a0a0a' },
];

function easeOut(t) {
  return 1 - Math.pow(1 - t, 4);
}

function pickWinner(players) {
  const total = players.reduce((sum, p) => sum + p.slots, 0);
  let rand = Math.random() * total;
  for (let i = 0; i < players.length; i++) {
    rand -= players[i].slots;
    if (rand <= 0) return i;
  }
  return players.length - 1;
}

const SpinningWheel = forwardRef(function SpinningWheel(
  { players, onSpinResult, soundEnabled = true },
  ref
) {
  const canvasRef = useRef(null);
  const rotRef = useRef(0);
  const animRef = useRef(null);
  const isSpinRef = useRef(false);
  const audioRef = useRef(null);

  const getAudioCtx = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioRef.current;
  }, []);

  const playTick = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ac = getAudioCtx();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.frequency.value = 480 + Math.random() * 160;
      gain.gain.setValueAtTime(0.28, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.04);
      osc.start(ac.currentTime);
      osc.stop(ac.currentTime + 0.04);
    } catch (_) {}
  }, [soundEnabled, getAudioCtx]);

  const playEnd = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ac = getAudioCtx();
      [0, 0.06, 0.14].forEach((offset, i) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.frequency.value = [400, 500, 630][i];
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.4, ac.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + offset + 0.35);
        osc.start(ac.currentTime + offset);
        osc.stop(ac.currentTime + offset + 0.35);
      });
    } catch (_) {}
  }, [soundEnabled, getAudioCtx]);

  const draw = useCallback((rotation) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    const cx = W / 2;
    const cy = H / 2;
    const rimR = Math.min(W, H) * 0.46;
    const outerR = rimR - 14;
    const hubOuter = outerR * 0.13 * 1.8;

    if (players.length === 0) { ctx.restore(); return; }

    const totalSlots = players.reduce((sum, p) => sum + p.slots, 0);

    // Outer rim fill
    ctx.beginPath();
    ctx.arc(cx, cy, rimR, 0, Math.PI * 2);
    ctx.fillStyle = '#141414';
    ctx.fill();

    // Gold rim stroke
    ctx.beginPath();
    ctx.arc(cx, cy, rimR, 0, Math.PI * 2);
    ctx.strokeStyle = '#C9A535';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner rim line
    ctx.beginPath();
    ctx.arc(cx, cy, rimR - 13, 0, Math.PI * 2);
    ctx.strokeStyle = '#252525';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Rotating wheel segments
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    let angle = 0;
    players.forEach((player, i) => {
      const slice = (player.slots / totalSlots) * Math.PI * 2;
      const endAngle = angle + slice;
      const colors = SEGMENT_COLORS[i % SEGMENT_COLORS.length];

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, outerR, angle, endAngle);
      ctx.closePath();
      ctx.fillStyle = colors.bg;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, outerR, angle, endAngle);
      ctx.closePath();
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Text
      if (slice > 0.07) {
        const midAngle = angle + slice / 2;
        const textR = outerR * 0.62;
        ctx.save();
        ctx.rotate(midAngle);
        ctx.translate(textR, 0);
        ctx.rotate(Math.PI / 2);

        const fontSize = Math.max(10, Math.min(15, outerR * 0.1));
        ctx.font = `700 ${fontSize}px Oswald, sans-serif`;
        ctx.fillStyle = colors.text;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Measure and truncate
        const maxW = Math.max(18, slice * textR * 0.8);
        let name = player.name.toUpperCase();
        while (name.length > 2 && ctx.measureText(name).width > maxW) {
          name = name.slice(0, -1);
        }
        if (name.length < player.name.length) name += '…';
        ctx.fillText(name, 0, 0);

        if (player.slots > 1 && slice > 0.22) {
          ctx.font = `400 ${Math.round(fontSize * 0.7)}px Inter, sans-serif`;
          ctx.fillStyle = colors.text + '99';
          ctx.fillText(`+${player.slots - 1}`, 0, fontSize + 3);
        }
        ctx.restore();
      }

      angle = endAngle;
    });

    ctx.restore(); // end rotation

    // Rim dots (fixed)
    const dotCount = 38;
    for (let i = 0; i < dotCount; i++) {
      const a = (i / dotCount) * Math.PI * 2;
      const dr = rimR - 6.5;
      ctx.beginPath();
      ctx.arc(cx + dr * Math.cos(a), cy + dr * Math.sin(a), 2.2, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#C9A535' : '#5A420A';
      ctx.fill();
    }

    // Center hub (fixed)
    ctx.beginPath();
    ctx.arc(cx, cy, hubOuter, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0a0a';
    ctx.fill();
    ctx.strokeStyle = '#C9A535';
    ctx.lineWidth = 2;
    ctx.stroke();

    const hubR = outerR * 0.13;
    ctx.beginPath();
    ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
    ctx.fillStyle = '#C9A535';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, hubR * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0a0a';
    ctx.fill();

    // Pointer triangle (fixed, 12 o'clock)
    const pW = 14;
    const pH = 22;
    const pY = cy - outerR - 3;
    ctx.beginPath();
    ctx.moveTo(cx, pY + pH);
    ctx.lineTo(cx - pW / 2, pY);
    ctx.lineTo(cx + pW / 2, pY);
    ctx.closePath();
    ctx.fillStyle = '#C9A535';
    ctx.fill();
    ctx.strokeStyle = '#0a0a0a';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }, [players]);

  // Canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const container = canvas.parentElement;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const size = Math.min(container.clientWidth, container.clientHeight, 380);
      canvas.style.width = size + 'px';
      canvas.style.height = size + 'px';
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      draw(rotRef.current);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();
    return () => ro.disconnect();
  }, [draw]);

  useEffect(() => {
    draw(rotRef.current);
  }, [players, draw]);

  const startSpin = useCallback(() => {
    if (isSpinRef.current || players.length < 1) return;

    const winnerIdx = pickWinner(players);
    const totalSlots = players.reduce((sum, p) => sum + p.slots, 0);

    let cumAngle = 0;
    for (let i = 0; i < winnerIdx; i++) {
      cumAngle += (players[i].slots / totalSlots) * Math.PI * 2;
    }
    const winnerSlice = (players[winnerIdx].slots / totalSlots) * Math.PI * 2;
    const winnerMid = cumAngle + winnerSlice / 2;

    // Pointer at -PI/2 (top). Need: winnerMid + finalRot ≡ -PI/2 (mod 2PI)
    const curNorm = ((rotRef.current % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const target = (((-Math.PI / 2 - winnerMid) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = target - curNorm;
    if (delta < 0.05) delta += Math.PI * 2;

    const extraSpins = (4 + Math.floor(Math.random() * 4)) * Math.PI * 2;
    const totalDelta = extraSpins + delta;
    const startRot = rotRef.current;
    const duration = 4000 + Math.random() * 2000;
    const startTime = performance.now();
    let lastTickSeg = -1;

    isSpinRef.current = true;

    const animate = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = easeOut(t);
      const currentRot = startRot + totalDelta * eased;
      rotRef.current = currentRot;
      draw(currentRot);

      if (t < 0.98) {
        const normAngle = ((currentRot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const segSize = (Math.PI * 2) / totalSlots;
        const seg = Math.floor(normAngle / segSize);
        if (seg !== lastTickSeg) {
          playTick();
          lastTickSeg = seg;
        }
      }

      if (t < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        rotRef.current = startRot + totalDelta;
        draw(rotRef.current);
        isSpinRef.current = false;
        playEnd();
        onSpinResult(players[winnerIdx]);
      }
    };

    animRef.current = requestAnimationFrame(animate);
  }, [players, draw, onSpinResult, playTick, playEnd]);

  useImperativeHandle(ref, () => ({ startSpin }), [startSpin]);

  useEffect(() => () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <div className="wheel-wrap" style={{ flex: 1, alignSelf: 'stretch', maxHeight: 400 }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </div>
  );
});

export default SpinningWheel;
