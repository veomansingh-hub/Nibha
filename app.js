/* ==========================================================================
   NIBHA TRAVELS: CINEMATIC LOGIC & PHYSICS PLAYGROUND
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* --- 1. Custom Pointer Tracking --- */
  const cursor = document.getElementById('custom-cursor');
  const glow = document.getElementById('custom-cursor-glow');

  let mouse = { x: -100, y: -100 };
  let cursorPosition = { x: -100, y: -100 };
  let glowPosition = { x: -100, y: -100 };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  function animateCursor() {
    cursorPosition.x += (mouse.x - cursorPosition.x) * 0.25;
    cursorPosition.y += (mouse.y - cursorPosition.y) * 0.25;
    cursor.style.left = `${cursorPosition.x}px`;
    cursor.style.top = `${cursorPosition.y}px`;

    glowPosition.x += (mouse.x - glowPosition.x) * 0.12;
    glowPosition.y += (mouse.y - glowPosition.y) * 0.12;
    glow.style.left = `${glowPosition.x}px`;
    glow.style.top = `${glowPosition.y}px`;

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover states
  function updateInteractiveHovers() {
    document.querySelectorAll('a, button, .tour-card, .visa-tab-btn, .lang-tab, input, textarea, select, #rocket-call-btn, #soundscape-toggle').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('interactive-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('interactive-hover'));
    });
  }
  updateInteractiveHovers();


  /* --- 2. Language Switcher --- */
  const langTabs = document.querySelectorAll('.lang-tab');
  langTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      langTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      playChime(783.99, 'sine', 0.2); // G5 feedback
    });
  });


  /* --- 3. Web Audio API Cinematic Synthesizer & Sounds --- */
  const soundToggle = document.getElementById('soundscape-toggle');
  let audioCtx = null;
  let isSoundOn = false;
  
  // Cinematic Pad Variables
  let padInterval = null;
  let padGain = null;
  let activeNodes = [];

  function initAudioCtx() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  // Play standard chime feedback
  function playChime(freq = 880, type = 'sine', duration = 0.8, volume = 0.15) {
    if (!isSoundOn) return;
    if (!audioCtx) initAudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  // Synthesize a warm, slow cinematic synth pad chord progression
  // Progression: Fmaj9 -> Cmaj7 -> Am9 -> Gsus4
  const chords = [
    [174.61, 220.00, 349.23, 440.00], // F3, A3, F4, A4 (F)
    [130.81, 261.63, 329.63, 392.00], // C3, C4, E4, G4 (C)
    [110.00, 220.00, 261.63, 329.63], // A2, A3, C4, E4 (Am)
    [196.00, 293.66, 392.00, 440.00]  // G3, D4, G4, A4 (G)
  ];
  let currentChordIndex = 0;

  function playPadChord() {
    if (!isSoundOn || !audioCtx) return;
    
    // Fade out previous oscillators
    const fadeTime = 2.0;
    const oldNodes = activeNodes;
    activeNodes = [];

    oldNodes.forEach(node => {
      try {
        node.gain.gain.setValueAtTime(node.gain.gain.value, audioCtx.currentTime);
        node.gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + fadeTime);
        setTimeout(() => node.osc.stop(), fadeTime * 1000);
      } catch (e) {}
    });

    // Generate new oscillators for the chord
    const frequencies = chords[currentChordIndex];
    currentChordIndex = (currentChordIndex + 1) % chords.length;

    frequencies.forEach(freq => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'triangle'; // Smooth, warm tone
      osc.frequency.value = freq;
      
      // Detune slightly for lush chorus effect
      osc.detune.value = (Math.random() - 0.5) * 8;

      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      // Slow linear attack fade-in
      gain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 3.0);

      osc.connect(gain);
      gain.connect(padGain);

      osc.start();
      activeNodes.push({ osc, gain });
    });
  }

  function startCinematicMusic() {
    if (!padGain) {
      padGain = audioCtx.createGain();
      padGain.gain.setValueAtTime(0.25, audioCtx.currentTime);
      padGain.connect(audioCtx.destination);
    }
    
    // Play immediately
    currentChordIndex = 0;
    playPadChord();
    
    // Repeat chord change every 6 seconds
    padInterval = setInterval(playPadChord, 6000);
  }

  function stopCinematicMusic() {
    if (padInterval) {
      clearInterval(padInterval);
      padInterval = null;
    }
    
    activeNodes.forEach(node => {
      try {
        node.gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.5);
        setTimeout(() => node.osc.stop(), 1500);
      } catch (e) {}
    });
    activeNodes = [];
  }

  soundToggle.addEventListener('click', () => {
    isSoundOn = !isSoundOn;
    if (!audioCtx) initAudioCtx();

    if (isSoundOn) {
      soundToggle.classList.add('playing');
      soundToggle.querySelector('span').innerText = 'CINEMATIC AUDIO: ON';
      startCinematicMusic();
      playChime(523.25, 'sine', 1.0); // C5 Chime
    } else {
      soundToggle.classList.remove('playing');
      soundToggle.querySelector('span').innerText = 'CINEMATIC AUDIO: OFF';
      stopCinematicMusic();
    }
  });


  /* --- 4. Persistent Call Button Morphing to Bumblebee Car --- */
  const callBtn = document.getElementById('bumblebee-call-btn');
  let isTransforming = false;

  // Synthesize a mechanical Transformer morphing sound followed by an engine rev
  function playCarSound() {
    if (!isSoundOn || !audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    // 1. Transformer Morph sound (rapid mechanical rhythmic clicks)
    const morphTime = 0.5;
    const clicks = 8;
    for (let i = 0; i < clicks; i++) {
      const clickTime = audioCtx.currentTime + (i * (morphTime / clicks));
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      // Shift frequency rapidly to sound like locking metal parts
      osc.frequency.setValueAtTime(100 + (i * 80), clickTime);
      osc.frequency.exponentialRampToValueAtTime(1000 - (i * 50), clickTime + 0.05);

      gain.gain.setValueAtTime(0.08, clickTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, clickTime + 0.05);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(clickTime);
      osc.stop(clickTime + 0.06);
    }

    // 2. Engine Rev Sweep (sawtooth + bandpass sweep)
    const revStart = audioCtx.currentTime + morphTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = 'sawtooth';
    // Deep engine rumble sweeping upwards
    osc.frequency.setValueAtTime(80, revStart);
    osc.frequency.linearRampToValueAtTime(320, revStart + 0.3);
    osc.frequency.exponentialRampToValueAtTime(80, revStart + 0.8);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(250, revStart);
    filter.frequency.exponentialRampToValueAtTime(1200, revStart + 0.4);

    gain.gain.setValueAtTime(0.0001, revStart);
    gain.gain.linearRampToValueAtTime(0.25, revStart + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, revStart + 0.9);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(revStart);
    osc.stop(revStart + 1.0);
  }

  callBtn.addEventListener('click', () => {
    if (isTransforming) return;
    isTransforming = true;
    
    // Play transformer morph & engine rev sound
    playCarSound();

    // Phase 1: Morph into Camaro Sports Car
    callBtn.classList.add('transforming');
    callBtn.querySelector('.call-txt').innerText = 'Morphing...';

    // Phase 2: Drive/Fly off-screen to the right
    setTimeout(() => {
      callBtn.classList.remove('transforming');
      callBtn.classList.add('driving');
      callBtn.querySelector('.call-txt').innerText = 'Zoom!';
    }, 600);

    // Phase 3: Launch Call and Reset Position
    setTimeout(() => {
      window.location.href = 'tel:8319731582';
      
      setTimeout(() => {
        callBtn.classList.remove('driving');
        callBtn.querySelector('.call-txt').innerText = 'Call Concierge';
        isTransforming = false;
      }, 1000);
    }, 1500);
  });


  /* --- 5. Interactive Visa Tab Action --- */
  const visaTabs = document.querySelectorAll('.visa-tab-btn');
  const visaPanels = document.querySelectorAll('.visa-panel');

  visaTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      visaTabs.forEach(t => t.classList.remove('active'));
      visaPanels.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetCountry = tab.dataset.country;
      const targetPanel = document.getElementById(`panel-${targetCountry}`);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });


  /* --- 6. Fullscreen Cinematic Background Canvas Loop --- */
  const canvas = document.getElementById('cinematic-canvas');
  const ctx = canvas.getContext('2d');
  
  let w = 0, h = 0;
  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
  }
  resize();
  window.addEventListener('resize', resize);


  // A. Dot Galaxy Trails (similar to screenshot: fine dots orbiting in curves)
  const galaxyPoints = [];
  const totalOrbits = 6;
  const dotsPerOrbit = 300;

  for (let i = 0; i < totalOrbits; i++) {
    // Generate ellipses coordinates
    const rx = 200 + i * 110;
    const ry = rx * 0.45;
    const angleOffset = Math.random() * Math.PI;
    const speed = 0.00015 + (totalOrbits - i) * 0.00005;

    for (let j = 0; j < dotsPerOrbit; j++) {
      const t = (j / dotsPerOrbit) * Math.PI * 2;
      galaxyPoints.push({
        rx,
        ry,
        angleOffset,
        t,
        speed,
        baseSize: 0.5 + Math.random() * 0.8
      });
    }
  }


  // B. Falling Drifting Clouds
  const clouds = [
    { x: w * 0.1, y: h * 0.15, size: 280, speed: 0.04 },
    { x: w * 0.6, y: h * 0.25, size: 400, speed: 0.02 },
    { x: w * 0.35, y: h * 0.08, size: 200, speed: 0.06 }
  ];


  // C. Drifting Glossy Rose Petals
  const petals = [];
  const petalCount = 45;
  const colors = [
    'rgba(239, 68, 68, 0.45)',  // Crimson Red
    'rgba(244, 63, 94, 0.45)',  // Soft Rose
    'rgba(219, 39, 119, 0.45)', // Magenta Pink
    'rgba(251, 146, 60, 0.45)'  // Peach Orange
  ];

  for (let i = 0; i < petalCount; i++) {
    petals.push({
      x: Math.random() * w,
      y: Math.random() * h - h,
      size: 10 + Math.random() * 15,
      speedY: 1.2 + Math.random() * 1.5,
      speedX: -0.4 + Math.random() * 0.8,
      wobbleSpeed: 0.01 + Math.random() * 0.02,
      wobbleRange: 15 + Math.random() * 25,
      wobbleAngle: Math.random() * Math.PI,
      rot: Math.random() * Math.PI,
      rotSpeed: -0.02 + Math.random() * 0.04,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }


  // D. Falling Physics Letters N-I-B-H-A (Vibrant, glossy, gravity-aware)
  const letters = [
    { char: 'N', color: 'hsl(45, 80%, 50%)', x: w * 0.2, y: -200, vx: 0.5, vy: 0, r: 42, note: 261.63 }, // Middle C4
    { char: 'I', color: 'hsl(175, 80%, 45%)', x: w * 0.35, y: -400, vx: -0.3, vy: 0, r: 42, note: 293.66 }, // D4
    { char: 'B', color: 'hsl(160, 60%, 40%)', x: w * 0.5, y: -600, vx: 0.2, vy: 0, r: 42, note: 329.63 }, // E4
    { char: 'H', color: 'hsl(20, 80%, 50%)', x: w * 0.65, y: -800, vx: -0.5, vy: 0, r: 42, note: 392.00 }, // G4
    { char: 'A', color: 'hsl(340, 75%, 60%)', x: w * 0.8, y: -1000, vx: 0.4, vy: 0, r: 42, note: 440.00 } // A4
  ];

  const gravity = 0.15;
  const bounceCoeff = 0.75;
  let activeDragLetter = null;
  let dragOffset = { x: 0, y: 0 };
  let lastMouseCoords = { x: 0, y: 0 };
  let letterMouseVel = { x: 0, y: 0 };

  // Track coordinates for letter grabs
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    for (let i = letters.length - 1; i >= 0; i--) {
      const l = letters[i];
      const d = Math.hypot(mx - l.x, my - l.y);
      if (d < l.r) {
        activeDragLetter = l;
        dragOffset.x = mx - l.x;
        dragOffset.y = my - l.y;
        playChime(l.note * 1.5, 'sine', 0.4); // Sparkle grab tone
        break;
      }
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Calc momentum
    letterMouseVel.x = mx - lastMouseCoords.x;
    letterMouseVel.y = my - lastMouseCoords.y;
    lastMouseCoords = { x: mx, y: my };

    if (activeDragLetter) {
      activeDragLetter.x = mx - dragOffset.x;
      activeDragLetter.y = my - dragOffset.y;
      activeDragLetter.vx = letterMouseVel.x * 0.7;
      activeDragLetter.vy = letterMouseVel.y * 0.7;
    }
  });

  window.addEventListener('mouseup', () => {
    if (activeDragLetter) {
      playChime(activeDragLetter.note * 1.2, 'sine', 0.3);
      activeDragLetter = null;
    }
  });

  // Touch Support
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const mx = touch.clientX - rect.left;
      const my = touch.clientY - rect.top;

      for (let i = letters.length - 1; i >= 0; i--) {
        const l = letters[i];
        const d = Math.hypot(mx - l.x, my - l.y);
        if (d < l.r) {
          activeDragLetter = l;
          dragOffset.x = mx - l.x;
          dragOffset.y = my - l.y;
          break;
        }
      }
    }
  });

  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0 && activeDragLetter) {
      const touch = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const mx = touch.clientX - rect.left;
      const my = touch.clientY - rect.top;
      activeDragLetter.x = mx - dragOffset.x;
      activeDragLetter.y = my - dragOffset.y;
    }
  });

  canvas.addEventListener('touchend', () => {
    if (activeDragLetter) activeDragLetter = null;
  });


  // --- Cinematic Render Loop ---
  function draw() {
    ctx.clearRect(0, 0, w, h);

    // 1. Draw Dot Galaxy Trails (mathematical orbits)
    ctx.save();
    // Parallax shift based on mouse position
    const px = (mouse.x - w / 2) * 0.03;
    const py = (mouse.y - h / 2) * 0.03;
    ctx.translate(w / 2 + px, h / 2 + 100 + py);

    ctx.fillStyle = 'rgba(110, 115, 125, 0.22)';
    galaxyPoints.forEach(p => {
      // Advance angle
      p.t += p.speed;
      
      // Calculate coordinates on the rotated ellipse
      const x0 = p.rx * Math.cos(p.t);
      const y0 = p.ry * Math.sin(p.t);
      
      const x = x0 * Math.cos(p.angleOffset) - y0 * Math.sin(p.angleOffset);
      const y = x0 * Math.sin(p.angleOffset) + y0 * Math.cos(p.angleOffset);

      ctx.beginPath();
      ctx.arc(x, y, p.baseSize, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();


    // 2. Draw Clouds
    ctx.fillStyle = 'rgba(240, 240, 245, 0.4)';
    clouds.forEach(c => {
      c.x += c.speed;
      if (c.x - c.size > w) c.x = -c.size;

      ctx.beginPath();
      ctx.arc(c.x, c.y, c.size * 0.5, 0, Math.PI * 2);
      ctx.arc(c.x + c.size * 0.3, c.y + c.size * 0.05, c.size * 0.4, 0, Math.PI * 2);
      ctx.arc(c.x - c.size * 0.25, c.y + c.size * 0.08, c.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    });


    // 3. Draw Falling Glossy Rose Petals
    petals.forEach(p => {
      p.y += p.speedY;
      p.wobbleAngle += p.wobbleSpeed;
      p.x += p.speedX + Math.sin(p.wobbleAngle) * 0.2;
      p.rot += p.rotSpeed;

      // Wrap check
      if (p.y > h + 30) {
        p.y = -30;
        p.x = Math.random() * w;
      }
      if (p.x < -30) p.x = w + 30;
      if (p.x > w + 30) p.x = -30;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      
      // Draw organic petal vector
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(p.size * 0.8, -p.size * 0.4, p.size, 0);
      ctx.quadraticCurveTo(p.size * 0.5, p.size * 0.8, 0, p.size);
      ctx.quadraticCurveTo(-p.size * 0.3, p.size * 0.3, 0, 0);
      
      ctx.fillStyle = p.color;
      ctx.fill();

      // Glassy gloss shine border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(p.size * 0.8, -p.size * 0.4, p.size, 0);
      ctx.stroke();

      ctx.restore();
    });


    // 4. Update & Render Falling Physics Letters N-I-B-H-A
    for (let i = 0; i < letters.length; i++) {
      const l = letters[i];

      if (!activeDragLetter || activeDragLetter !== l) {
        // Apply physics forces
        l.vy += gravity;
        l.x += l.vx;
        l.y += l.vy;

        // Ground Collision
        if (l.y + l.r > h) {
          l.y = h - l.r;
          l.vy = -l.vy * bounceCoeff;
          l.vx *= 0.9; // Friction
          // Play matching node note
          if (Math.abs(l.vy) > 0.8) playChime(l.note, 'sine', 0.4, 0.12);
        }

        // Left/Right Walls bounce
        if (l.x - l.r < 0) {
          l.x = l.r;
          l.vx = -l.vx * bounceCoeff;
        } else if (l.x + l.r > w) {
          l.x = w - l.r;
          l.vx = -l.vx * bounceCoeff;
        }
      }

      // Check letter collisions (elastic)
      for (let j = i + 1; j < letters.length; j++) {
        const l2 = letters[j];
        const dx = l2.x - l.x;
        const dy = l2.y - l.y;
        const dist = Math.hypot(dx, dy);
        const minDist = l.r + l2.r;

        if (dist < minDist) {
          // Push apart
          const overlap = minDist - dist;
          const nx = dx / dist;
          const ny = dy / dist;

          if (l !== activeDragLetter && l2 !== activeDragLetter) {
            l.x -= nx * overlap * 0.5;
            l.y -= ny * overlap * 0.5;
          } else if (l === activeDragLetter) {
            l2.x += nx * overlap;
            l2.y += ny * overlap;
          } else if (l2 === activeDragLetter) {
            l.x -= nx * overlap;
            l.y -= ny * overlap;
          }

          // Swap velocities (elastic)
          const kx = l.vx - l2.vx;
          const ky = l.vy - l2.vy;
          const vn = kx * nx + ky * ny;

          if (vn > 0) {
            const impulse = (2 * vn) / 2; // Equal mass
            if (l !== activeDragLetter) {
              l.vx -= impulse * nx;
              l.vy -= impulse * ny;
            }
            if (l2 !== activeDragLetter) {
              l2.vx += impulse * nx;
              l2.vy += impulse * ny;
            }

            // Play mixed notes chime chord
            playChime(l.note, 'sine', 0.4, 0.08);
            setTimeout(() => playChime(l2.note, 'sine', 0.4, 0.08), 50);
          }
        }
      }

      // Render Letters
      ctx.save();
      
      // Floating glass shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 12;

      // Draw Letter Circle backdrop (glossy white center)
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();

      // Border outline
      ctx.strokeStyle = l.color;
      ctx.lineWidth = activeDragLetter === l ? 4 : 2;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Draw text
      ctx.fillStyle = l.color;
      ctx.font = 'bold 36px "Syne", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(l.char, l.x, l.y + 2);

      ctx.restore();
    }

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);


  /* --- 7. Inquiry Form Submission & Toast --- */
  constibhForm = document.getElementById('nibh-inquiry-form');
  constibhForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = constibhForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerText;
    submitBtn.innerText = 'Transmitting Wishes...';
    submitBtn.disabled = true;

    // Chime chord
    playChime(523.25, 'sine', 0.5);
    setTimeout(() => playChime(659.25, 'sine', 0.4), 100);
    setTimeout(() => playChime(783.99, 'sine', 0.3), 200);

    setTimeout(() => {
      const toast = document.createElement('div');
      toast.className = 'toast-success';
      toast.innerHTML = `
        <span style="font-size:1.8rem; color:var(--accent-emerald);">✔</span>
        <div>
          <h4 style="font-family:'Syne'; font-size:0.95rem; font-weight:700;">Inquiry Transmitted</h4>
          <p style="font-size:0.8rem; color:var(--text-muted);">Thank you. Our lead travel planner will contact you shortly.</p>
        </div>
      `;
      document.body.appendChild(toast);

      constibhForm.reset();
      submitBtn.innerText = originalText;
      submitBtn.disabled = false;
      updateInteractiveHovers();

      setTimeout(() => {
        toast.style.animation = 'slideToastIn 0.5s ease reverse forwards';
        setTimeout(() => toast.remove(), 500);
      }, 5000);

    }, 1500);
  });
});
