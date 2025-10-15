// Ritual overlay on shop page: show on any click; validate password; open link
(function () {
  const PASSWORD = 'LVT905';
  const LINK = 'https://drive.google.com/file/d/1GlwJQdEHhBey0nUnb9icRCKM-FV9yv-j/view?usp=sharing';

  const overlay = document.getElementById('ritualOverlay');
  const input = document.getElementById('ritualPassword');
  const btn = document.getElementById('enterRitual');
  const status = document.getElementById('status');
  const glyphLayer = overlay ? overlay.querySelector('.glyphs') : null;
  const jumpscareEl = overlay ? overlay.querySelector('.jumpscare') : null;

  let audioCtx, gainNode, osc1, osc2, filter;

  function startChant() {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      gainNode = audioCtx.createGain();
      gainNode.gain.value = 0.0001;
      osc1 = audioCtx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.value = 70;
      osc2 = audioCtx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = 220;
      filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;
      osc1.connect(filter); osc2.connect(filter);
      filter.connect(gainNode); gainNode.connect(audioCtx.destination);
      osc1.start(); osc2.start();
      gainNode.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 2);
    } catch (e) { /* ignore */ }
  }

  function stopChant() {
    try {
      if (!audioCtx || !gainNode) return;
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.8);
      setTimeout(() => { audioCtx && audioCtx.close(); }, 1200);
    } catch (e) { /* ignore */ }
  }

  function seedGlyphs() {
    if (!glyphLayer || glyphLayer.childElementCount > 0) return;
    const symbols = ['⛧','✴','✵','✙','⟡','ᚠ','ᛟ','☽','⟁'];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'glyph';
      s.textContent = symbols[Math.floor(Math.random()*symbols.length)];
      const top = Math.random() * 100; const left = Math.random() * 100;
      const rot = Math.floor(Math.random() * 360);
      const dur = 12 + Math.random() * 14; const flick = 4 + Math.random() * 6;
      s.style.top = top + '%'; s.style.left = left + '%';
      s.style.setProperty('--rot', rot + 'deg');
      s.style.setProperty('--dur', dur + 's');
      s.style.setProperty('--flick', flick + 's');
      glyphLayer.appendChild(s);
    }
  }

  function showOverlay() {
    if (!overlay) return;
    overlay.classList.remove('hidden');
    input && input.focus();
    seedGlyphs();
    startChant();
    // Schedule an initial jumpscare shortly after overlay appears
    setTimeout(() => { doJumpscare(); }, 420 + Math.random() * 600);
  }

  // If overlay exists (shop page), trigger on any click/keypress
  if (overlay) {
    let shown = false;
    const trigger = () => {
      if (!shown) { shown = true; showOverlay(); }
    };
    document.addEventListener('click', trigger, true);
    document.addEventListener('keydown', trigger, true);
  }

  function validate() {
    if (!input || !status) return;
    const val = (input.value || '').trim();
    if (val === PASSWORD) {
      status.style.color = 'var(--success)';
      status.innerHTML = 'Länk öppnad. Om inte, <a href="' + LINK + '" target="_blank" rel="noopener">klicka här</a>.';
      overlay && overlay.classList.add('granted');
      try { window.open(LINK, '_blank'); } catch (e) {}
      stopChant();
      setTimeout(() => { overlay && overlay.classList.add('hidden'); }, 1200);
    } else {
      status.textContent = 'Fel lösenord.';
      status.style.color = 'var(--danger)';
      input.classList.add('shake');
      setTimeout(() => input.classList.remove('shake'), 300);
      overlay && overlay.classList.add('intense');
      overlay && overlay.classList.add('glitch');
      const shock = document.createElement('div'); shock.className = 'shock run';
      overlay && overlay.appendChild(shock);
      setTimeout(() => { overlay && overlay.classList.remove('glitch'); shock.remove(); }, 500);
      // Trigger jumpscare again on wrong password
      doJumpscare();
    }
  }

  if (btn) btn.addEventListener('click', validate);
  if (input) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') validate(); });
})();

// Jumpscare logic (audio + visual)
function doJumpscare() {
  try {
    const overlay = document.getElementById('ritualOverlay');
    const el = overlay ? overlay.querySelector('.jumpscare') : null;
    if (!overlay || !el) return;
    // Visual punch
    el.classList.add('run');
    overlay.classList.add('glitch');
    // Audio burst
    playNoiseBurst();
    // Cleanup after animation
    setTimeout(() => { el.classList.remove('run'); overlay.classList.remove('glitch'); }, 820);
  } catch (e) { /* ignore */ }
}

function playNoiseBurst() {
  try {
    const ctx = window.__rc || new (window.AudioContext || window.webkitAudioContext)();
    window.__rc = ctx;
    const gain = ctx.__gain || ctx.createGain();
    ctx.__gain = gain;
    gain.gain.value = 0.001;

    // White noise buffer ~0.5s
    const length = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 600;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
    noise.connect(hp); hp.connect(lp); lp.connect(gain); gain.connect(ctx.destination);

    // High pitch oscillator hit
    const osc = ctx.createOscillator(); osc.type = 'square'; osc.frequency.value = 950 + Math.random()*150;
    const oscGain = ctx.createGain(); oscGain.gain.value = 0.0001;
    osc.connect(oscGain); oscGain.connect(gain);

    const now = ctx.currentTime;
    noise.start(now);
    osc.start(now);
    gain.gain.cancelScheduledValues(now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.02, now + 0.5);
    oscGain.gain.exponentialRampToValueAtTime(0.08, now + 0.06);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    noise.stop(now + 0.52);
    osc.stop(now + 0.52);
  } catch (e) { /* ignore */ }
}