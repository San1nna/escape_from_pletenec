(() => {
  let ctx = null;
  let enabled = true;
  let musicAccum = 0;
  let stepIdx = 0;
  const bassNotes = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];

  function ensure() {
    if (!ctx && window.AudioContext) {
      ctx = new AudioContext();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume();
    }
  }

  function setEnabled(flag) {
    enabled = Boolean(flag);
  }

  function isEnabled() {
    return enabled;
  }

  function tone(freq, endFreq, duration, type = "sine", volume = 0.08) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(35, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function updateMusic(dt, tension) {
    if (!enabled || !ctx) return;
    const interval = Math.max(0.16, 0.36 - tension * 0.17);
    musicAccum += dt;
    if (musicAccum < interval) return;
    musicAccum = 0;
    const note = bassNotes[stepIdx % bassNotes.length] * (tension > 0.65 ? 1.12 : 1);
    tone(note, note * 0.92, interval * 0.72, "triangle", 0.028 + tension * 0.022);
    if (tension > 0.4 && stepIdx % 2 === 0) {
      tone(68, 42, 0.11, "sine", 0.045 + tension * 0.04);
    }
    stepIdx += 1;
  }

  window.EFA.audio = {
    ensure,
    setEnabled,
    isEnabled,
    tone,
    updateMusic
  };
})();
