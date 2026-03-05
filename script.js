document.addEventListener('DOMContentLoaded', () => {
    // Audio Context Setup (Must be top level to be accessible)
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    // Create a Noise Buffer for mechanical sounds
    const bufferSize = audioCtx.sampleRate * 2; // 2 seconds buffer
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const currentSlideEl = document.getElementById('currentSlide');

    let currentIndex = 0;
    const totalSlides = slides.length;

    function showSlide(index) {
        // Handle wrap-around (Infinite Scroll)
        if (index < 0) {
            currentIndex = totalSlides - 1;
        } else if (index >= totalSlides) {
            currentIndex = 0;
        } else {
            currentIndex = index;
        }

        // Update classes
        slides.forEach((slide, i) => {
            slide.classList.remove('active');
            if (i === currentIndex) {
                slide.classList.add('active');
            }
        });

        // Update counter
        currentSlideEl.textContent = currentIndex + 1;
    }

    // Event Listeners
    prevBtn.addEventListener('click', () => {
        showSlide(currentIndex - 1);
    });

    nextBtn.addEventListener('click', () => {
        showSlide(currentIndex + 1);
    });

    // Keyboard Navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'Space') {
            showSlide(currentIndex + 1);
        } else if (e.key === 'ArrowLeft') {
            showSlide(currentIndex - 1);
        }
    });

    // Initialize
    showSlide(0);

    // --- NEW FEATURES ---

    // Interactive 3D Tilt Effect
    const cards = document.querySelectorAll('.card, .prize-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Calculate rotation (center is origin)
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10; // Max -10 to 10 deg
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });

    // --- SYSTEM V2.0 UPGRADES ---

    // 1. Loading Screen Simulation
    const loader = document.getElementById('loader');
    const progressText = document.getElementById('progress');
    const loadingTextContainer = document.querySelector('.loading-text');
    let loadPercent = 0;

    const loadInterval = setInterval(() => {
        loadPercent += Math.floor(Math.random() * 5) + 1;
        if (loadPercent > 100) loadPercent = 100;
        progressText.textContent = loadPercent + '%';

        if (loadPercent === 100) {
            clearInterval(loadInterval);

            // Wait for user interaction
            loadingTextContainer.innerHTML = 'TIZIM TAYYOR.<br><span style="color:#fff; animation: blink 1s infinite; cursor:pointer;">[ BOSHLASH UCHUN BOSING ]</span>';

            // Allow click to start
            const startHandler = () => {
                // Resume Audio Context (Browser Policy)
                if (audioCtx.state === 'suspended') {
                    audioCtx.resume();
                }


                // Play Intro Sound
                playSound('intro');

                // Start Background Music
                playAtmosphereV2();

                // Fade out loader
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.style.display = 'none';
                }, 1000);

                // Clean up listener
                document.removeEventListener('click', startHandler);
            };

            // Listen on document or loader
            document.addEventListener('click', startHandler, { once: true });
        }
    }, 50);

    // 2. Cursor Trail Effect
    document.addEventListener('mousemove', (e) => {
        const trail = document.createElement('div');
        trail.classList.add('cursor-trail');
        trail.style.left = e.pageX + 'px';
        trail.style.top = e.pageY + 'px';
        document.body.appendChild(trail);

        setTimeout(() => {
            trail.style.opacity = '0';
            trail.style.transform = 'translate(-50%, -50%) scale(0.5)';
        }, 10);

        setTimeout(() => {
            trail.remove();
        }, 300);
    });

    // 3. Audio Effects (SFX) using Web Audio API
    // Advanced Synthesis for CS-style "Noise" clicks

    // Background Music Generator (Dark Cyber Drone)
    function playAtmosphere() {
        if (audioCtx.state === 'suspended') audioCtx.resume();

        // Node 1: Deep Drone
        const osc1 = audioCtx.createOscillator();
        osc1.type = 'sawtooth';
        osc1.frequency.value = 50; // Low bass

        const osc2 = audioCtx.createOscillator();
        osc2.type = 'sawtooth';
        osc2.frequency.value = 50.5; // Slight detune for phasing

        // Filter for dark tone
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 120;

        // LFO for slow movement
        const lfo = audioCtx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.1; // Very slow cycle (10s)

        const lfoGain = audioCtx.createGain();
        lfoGain.gain.value = 50; // Modulate filter by +/- 50Hz

        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        // Master Volume for Music
        const musicGain = audioCtx.createGain();
        musicGain.gain.value = 0.15; // Keep it subtle

        // Connections
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(musicGain);
        musicGain.connect(audioCtx.destination);

        // Start
        const now = audioCtx.currentTime;
        osc1.start(now);
        osc2.start(now);
        lfo.start(now);
    }

    function playSound(type) {
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const gainNode = audioCtx.createGain();
        gainNode.connect(audioCtx.destination);

        if (type === 'hover') {
            // CS MENU HOVER: High-pass filtered noise + metallic sine ring
            // 1. Noise Burst (The "Krr" sound)
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const noiseFilter = audioCtx.createBiquadFilter();
            noiseFilter.type = 'highpass';
            noiseFilter.frequency.value = 1000;

            noise.connect(noiseFilter);
            noiseFilter.connect(gainNode);

            gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

            noise.start();
            noise.stop(audioCtx.currentTime + 0.05);

            // 2. Metallic Ring (The "Ting" undertone)
            const sine = audioCtx.createOscillator();
            sine.type = 'sine';
            sine.frequency.setValueAtTime(4000, audioCtx.currentTime);
            const sineGain = audioCtx.createGain();
            sineGain.gain.setValueAtTime(0.05, audioCtx.currentTime);
            sineGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

            sine.connect(sineGain);
            sineGain.connect(audioCtx.destination);
            sine.start();
            sine.stop(audioCtx.currentTime + 0.05);

        } else if (type === 'click') {
            // CS MENU SELECT: Low punchy thud
            const osc = audioCtx.createOscillator();
            osc.type = 'square';
            osc.frequency.setValueAtTime(120, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.1);

            gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);

            osc.connect(gainNode);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.1);
        } else if (type === 'slide') {
            // CS 1.6 SLIDE RACK: "Click-Clack" (Double Mechanical Impact)

            // Impact 1: "Click" (Sharp, high metal)
            const t0 = audioCtx.currentTime;

            const osc1 = audioCtx.createOscillator();
            osc1.type = 'sawtooth';
            osc1.frequency.setValueAtTime(800, t0);
            osc1.frequency.exponentialRampToValueAtTime(100, t0 + 0.05);

            const gain1 = audioCtx.createGain();
            gain1.gain.setValueAtTime(0.15, t0);
            gain1.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);

            osc1.connect(gain1);
            gain1.connect(audioCtx.destination);

            osc1.start(t0);
            osc1.stop(t0 + 0.05);

            // Impact 2: "Clack" (Heavier, slightly delayed ~100ms)
            const t1 = t0 + 0.12;

            const osc2 = audioCtx.createOscillator();
            osc2.type = 'square';
            osc2.frequency.setValueAtTime(300, t1);
            osc2.frequency.exponentialRampToValueAtTime(50, t1 + 0.1);

            const gain2 = audioCtx.createGain();
            gain2.gain.setValueAtTime(0.2, t1);
            gain2.gain.exponentialRampToValueAtTime(0.001, t1 + 0.1);

            const filter2 = audioCtx.createBiquadFilter();
            filter2.type = 'lowpass';
            filter2.frequency.value = 1500;

            osc2.connect(filter2);
            filter2.connect(gain2);
            gain2.connect(audioCtx.destination);

            osc2.start(t1);
            osc2.stop(t1 + 0.15);



        } else if (type === 'hit') {
            // HITMARKER SOUND: High-pitched "Thwuck"
            // Triangle oscillator with sharp decay
            const osc = audioCtx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(800, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);

            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);

            osc.connect(gainNode);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.1);

        } else if (type === 'flashbang') {
            // SMOKE HISS SOUND ("fffffshhh"):
            // Gas-like Hiss: Bandpass/Highpass mix or higher Lowpass
            const bang = audioCtx.createBufferSource();
            bang.buffer = buffer;

            // Use Bandpass to isolate the "shhh" frequencies (1k-5k range)
            const bangFilter = audioCtx.createBiquadFilter();
            bangFilter.type = 'bandpass';
            bangFilter.frequency.value = 2500; // Center of the hiss
            bangFilter.Q.value = 0.5; // Wide bandwidth

            const bangGain = audioCtx.createGain();
            bangGain.gain.setValueAtTime(0.05, audioCtx.currentTime);
            bangGain.gain.linearRampToValueAtTime(0.6, audioCtx.currentTime + 0.4); // Slower 'fffff' fade in
            bangGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 3.5); // Very Long decay

            bang.connect(bangFilter);
            bangFilter.connect(bangGain);
            bangGain.connect(audioCtx.destination);
            bang.start();
            bang.stop(audioCtx.currentTime + 3.5);

        } else if (type === 'flashbang_ringing') {
            // REAL FLASHBANG: Sharp Bang + Tinnitus Ringing

            // 1. The Bang (White Noise Burst)
            const bang = audioCtx.createBufferSource();
            bang.buffer = buffer;
            const bangFilter = audioCtx.createBiquadFilter();
            bangFilter.type = 'highpass';
            bangFilter.frequency.value = 800; // Remove mud
            const bangGain = audioCtx.createGain();
            bangGain.gain.setValueAtTime(0.8, audioCtx.currentTime);
            bangGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
            bang.connect(bangFilter);
            bangFilter.connect(bangGain);
            bangGain.connect(audioCtx.destination);
            bang.start();
            bang.stop(audioCtx.currentTime + 0.5);

            // 2. The Ringing (Tinnitus)
            const ringOsc = audioCtx.createOscillator();
            ringOsc.type = 'sine';
            ringOsc.frequency.setValueAtTime(2500, audioCtx.currentTime); // 2.5kHz ring
            const ringGain = audioCtx.createGain();
            ringGain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            ringGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 3.0); // 3s fade out
            ringOsc.connect(ringGain);
            ringGain.connect(audioCtx.destination);
            ringOsc.start();
            ringOsc.stop(audioCtx.currentTime + 3.0);

        } else if (type === 'buymenu_open') {
            // BUY MENU OPEN: Mechanical Latch
            const osc = audioCtx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(200, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.1);

            gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);

            osc.connect(gainNode);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.1);

        } else if (type === 'buy') {
            // BUY SOUND: Cash register / High click
            // 1. High ping
            const osc1 = audioCtx.createOscillator();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(2000, audioCtx.currentTime);
            osc1.frequency.exponentialRampToValueAtTime(1000, audioCtx.currentTime + 0.1);

            const gain1 = audioCtx.createGain();
            gain1.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);

            osc1.connect(gain1);
            gain1.connect(audioCtx.destination);
            osc1.start();
            osc1.stop(audioCtx.currentTime + 0.1);

            // 2. Coin rattle (Noise)
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const noiseFilter = audioCtx.createBiquadFilter();
            noiseFilter.type = 'bandpass';
            noiseFilter.frequency.value = 3000;

            const noiseGain = audioCtx.createGain();
            noiseGain.gain.setValueAtTime(0.2, audioCtx.currentTime);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);

            noise.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(audioCtx.destination);
            noise.start();
            noise.stop(audioCtx.currentTime + 0.15);

        } else if (type === 'zoom_in') {
            // ZOOM IN: CS AWP Style (Sharp Latch + Slide)
            const t0 = audioCtx.currentTime;

            // 1. The "Click" (Sharp Mechanical Latch)
            const osc = audioCtx.createOscillator();
            osc.type = 'square';
            osc.frequency.setValueAtTime(800, t0); // Start high
            osc.frequency.exponentialRampToValueAtTime(100, t0 + 0.08); // Drop fast

            const oscGain = audioCtx.createGain();
            oscGain.gain.setValueAtTime(0.25, t0);
            oscGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);

            osc.connect(oscGain);
            oscGain.connect(audioCtx.destination);
            osc.start(t0);
            osc.stop(t0 + 0.1);

            // 2. The "Clack" (Secondary locking mechanism) - very fast follow up
            const osc2 = audioCtx.createOscillator();
            osc2.type = 'sawtooth';
            osc2.frequency.setValueAtTime(1200, t0 + 0.04);
            osc2.frequency.exponentialRampToValueAtTime(400, t0 + 0.1);

            const oscGain2 = audioCtx.createGain();
            oscGain2.gain.setValueAtTime(0.15, t0 + 0.04);
            oscGain2.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);

            osc2.connect(oscGain2);
            oscGain2.connect(audioCtx.destination);
            osc2.start(t0 + 0.04);
            osc2.stop(t0 + 0.15);

            // 3. Lens Slide (Subtle friction)
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const noiseFilter = audioCtx.createBiquadFilter();
            noiseFilter.type = 'bandpass';
            noiseFilter.frequency.value = 2500;

            const noiseGain = audioCtx.createGain();
            noiseGain.gain.setValueAtTime(0.1, t0);
            noiseGain.gain.linearRampToValueAtTime(0.001, t0 + 0.15);

            noise.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(audioCtx.destination);
            noise.start(t0);
            noise.stop(t0 + 0.2);

        } else if (type === 'zoom_out') {
            // ZOOM OUT: Lighter mechanical release
            const t0 = audioCtx.currentTime;

            // Release click
            const osc = audioCtx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(600, t0);
            osc.frequency.exponentialRampToValueAtTime(200, t0 + 0.05);

            const oscGain = audioCtx.createGain();
            oscGain.gain.setValueAtTime(0.1, t0);
            oscGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);

            osc.connect(oscGain);
            oscGain.connect(audioCtx.destination);
            osc.start(t0);
            osc.stop(t0 + 0.1);

            // Slight shuffle
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const noiseFilter = audioCtx.createBiquadFilter();
            noiseFilter.type = 'lowpass';
            noiseFilter.frequency.value = 1000;
            const noiseGain = audioCtx.createGain();
            noiseGain.gain.setValueAtTime(0.1, t0);
            noiseGain.gain.linearRampToValueAtTime(0.001, t0 + 0.1);

            noise.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(audioCtx.destination);
            noise.start(t0);
            noise.stop(t0 + 0.15);

        } else if (type === 'shoot') {
            // REALISTIC GUNSHOT
            const t0 = audioCtx.currentTime;

            // 1. The "Punch" (Main body)
            const osc = audioCtx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(100, t0);
            osc.frequency.exponentialRampToValueAtTime(30, t0 + 0.1);

            const oscGain = audioCtx.createGain();
            oscGain.gain.setValueAtTime(0.5, t0);
            oscGain.gain.exponentialRampToValueAtTime(0.01, t0 + 0.1);

            osc.connect(oscGain);
            oscGain.connect(audioCtx.destination);
            osc.start(t0);
            osc.stop(t0 + 0.1);

            // 2. The "Crack" (High impact)
            const osc2 = audioCtx.createOscillator();
            osc2.type = 'square';
            osc2.frequency.setValueAtTime(800, t0);
            osc2.frequency.exponentialRampToValueAtTime(100, t0 + 0.05);

            const osc2Gain = audioCtx.createGain();
            osc2Gain.gain.setValueAtTime(0.3, t0);
            osc2Gain.gain.exponentialRampToValueAtTime(0.01, t0 + 0.05);

            osc2.connect(osc2Gain);
            osc2Gain.connect(audioCtx.destination);
            osc2.start(t0);
            osc2.stop(t0 + 0.05);

            // 3. The "Blast/Tail" (Noise)
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const noiseFilter = audioCtx.createBiquadFilter();
            noiseFilter.type = 'lowpass';
            noiseFilter.frequency.setValueAtTime(3000, t0);
            noiseFilter.frequency.exponentialRampToValueAtTime(500, t0 + 0.3);

            const noiseGain = audioCtx.createGain();
            noiseGain.gain.setValueAtTime(0.8, t0);
            noiseGain.gain.exponentialRampToValueAtTime(0.01, t0 + 0.3);

            noise.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(audioCtx.destination);
            noise.start(t0);
            noise.stop(t0 + 0.35);
        } else if (type === 'intro') {
            // INTRO / WELCOME SOUND
            // Heavy Cinematic Bass Drop + High Tech Swish
            const t0 = audioCtx.currentTime;

            // 1. Sub-bass Drop
            const bass = audioCtx.createOscillator();
            bass.type = 'sine';
            bass.frequency.setValueAtTime(100, t0);
            bass.frequency.exponentialRampToValueAtTime(30, t0 + 1.5);

            const bassGain = audioCtx.createGain();
            bassGain.gain.setValueAtTime(0.8, t0);
            bassGain.gain.exponentialRampToValueAtTime(0.001, t0 + 2.0);

            bass.connect(bassGain);
            bassGain.connect(audioCtx.destination);
            bass.start(t0);
            bass.stop(t0 + 2.0);

            // 2. High Tech Swish
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            const lowpass = audioCtx.createBiquadFilter();
            lowpass.type = 'lowpass';
            lowpass.frequency.setValueAtTime(200, t0);
            lowpass.frequency.exponentialRampToValueAtTime(5000, t0 + 1);

            const noiseGain = audioCtx.createGain();
            noiseGain.gain.setValueAtTime(0.5, t0);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, t0 + 1.5);

            noise.connect(lowpass);
            lowpass.connect(noiseGain);
            noiseGain.connect(audioCtx.destination);
            noise.start(t0);
            noise.stop(t0 + 1.5);
        }
    }

    // Hook up slide sound to transition
    const originalShowSlide = showSlide;
    showSlide = function (index) {
        playSound('slide');
        originalShowSlide(index);
    }

    // Add sound to all interactive elements
    const interactiveElements = document.querySelectorAll('button, .card, .prize-card, a');

    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            playSound('hover');
        });

        el.addEventListener('click', () => {
            playSound('click');
        });
    });

    // 4. Parallax Background
    document.addEventListener('mousemove', (e) => {
        const x = (window.innerWidth - e.pageX * 2) / 100;
        const y = (window.innerHeight - e.pageY * 2) / 100;

        // Target pseudo-element via generic body style update is hard,
        // so we move the container slightly instead for depth
        document.querySelector('.slides-container').style.transform = `translateX(${x}px) translateY(${y}px)`;
    });
    // 5. Multi-Theme Switcher
    const themeToggle = document.getElementById('themeToggle');
    const themes = ['ct', 't', 'matrix', 'hyper', 'gold'];
    let currentThemeIndex = 0;

    // Set initial text to empty as we use CSS icon
    themeToggle.innerText = '';

    themeToggle.addEventListener('click', () => {
        // Cycle to next theme
        currentThemeIndex = (currentThemeIndex + 1) % themes.length;
        const newTheme = themes[currentThemeIndex];

        // Apply theme
        if (newTheme === 'ct') {
            document.body.removeAttribute('data-theme');
        } else {
            document.body.setAttribute('data-theme', newTheme);
        }

        // Play sound
        playSound('flashbang_ringing');

        // Visual Flashbang
        const flashOverlay = document.getElementById('flashbang');
        if (flashOverlay) {
            flashOverlay.classList.remove('flash-active');
            void flashOverlay.offsetWidth; // Trigger reflow to restart animation
            flashOverlay.classList.add('flash-active');
        }

        // Optional: Pulse effect on button
        themeToggle.style.transform = 'scale(0.9) rotate(180deg)';
        setTimeout(() => {
            themeToggle.style.transform = '';
        }, 200);
    });

    // 6. Particle Explosion on Click
    document.addEventListener('click', (e) => {
        // Create 15 particles
        for (let i = 0; i < 15; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            document.body.appendChild(particle);

            // Set initial position to click coordinates
            const x = e.clientX;
            const y = e.clientY;
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;

            // Random velocities
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 100 + 50; // Speed
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity;

            // Physics animation
            let startTime = performance.now();

            function animate(time) {
                const elapsed = (time - startTime) / 1000; // in seconds
                if (elapsed > 0.5) {
                    particle.remove();
                    return;
                }

                const currentX = x + vx * elapsed;
                const currentY = y + vy * elapsed + (500 * elapsed * elapsed); // Gravity

                particle.style.left = `${currentX}px`;
                particle.style.top = `${currentY}px`;
                particle.style.opacity = 1 - (elapsed / 0.5); // Fade out

                requestAnimationFrame(animate);
            }
            requestAnimationFrame(animate);
        }
    });

    // 7. Custom Crosshair Cursor Logic
    const customCursor = document.querySelector('.custom-cursor');

    if (customCursor) {
        document.addEventListener('mousemove', (e) => {
            customCursor.style.left = e.clientX + 'px';
            customCursor.style.top = e.clientY + 'px';
        });

        // Add active state on hoverable elements
        const hoverTargets = document.querySelectorAll('button, a, .card, .prize-card, .theme-toggle');
        hoverTargets.forEach(target => {
            target.addEventListener('mouseenter', () => customCursor.classList.add('active'));
            target.addEventListener('mouseleave', () => customCursor.classList.remove('active'));
        });
    }

    // 8. Kill Feed Simulation
    const killFeedContainer = document.getElementById('kill-feed');
    const killers = ['s1mple', 'ZywOo', 'NiKo', 'm0NESY', 'ropz', 'sh1ro', 'donk', 'Administrator', 'User', 'Gabben'];
    const victims = ['noob_slayer', 'camper_1337', 'rush_b_dont_stop', 'silver_elite', 'bot_albert', 'chicken', 'defuser'];
    const weapons = ['AK-47', 'M4A4', 'AWP', 'Desert Eagle', 'USP-S', 'Glock-18', 'Knife'];

    function spawnKill() {
        if (!killFeedContainer) return;

        const killer = killers[Math.floor(Math.random() * killers.length)];
        const victim = victims[Math.floor(Math.random() * victims.length)];
        const weapon = weapons[Math.floor(Math.random() * weapons.length)];
        const isHeadshot = Math.random() > 0.7;

        const killItem = document.createElement('div');
        killItem.classList.add('kill-item');

        killItem.innerHTML = `
            <span class="kill-killer">${killer}</span>
            <span class="kill-weapon" style="margin: 0 5px;">[${weapon}] ${isHeadshot ? '⌖' : ''}</span>
            <span class="kill-victim">${victim}</span>
        `;

        killFeedContainer.appendChild(killItem);

        // Remove after animation (matches CSS animation duration)
        setTimeout(() => {
            killItem.remove();
        }, 5000);
    }

    // Spawn random kills
    setInterval(() => {
        if (Math.random() > 0.3) { // 70% chance to spawn
            spawnKill();
        }
    }, 2000); // Check every 2 seconds

    // 9. Hitmarker Logic
    document.addEventListener('click', (e) => {
        // Play hit sound
        playSound('hit');

        // Visual Hitmarker
        const marker = document.createElement('div');
        marker.classList.add('hitmarker');
        marker.style.left = e.pageX + 'px';
        marker.style.top = e.pageY + 'px';
        document.body.appendChild(marker);

        // Animation happens via CSS but we need to remove element
        // Small scale animation manually for extra pop
        marker.animate([
            { transform: 'translate(-50%, -50%) scale(0.5)', opacity: 1 },
            { transform: 'translate(-50%, -50%) scale(1.5)', opacity: 0 }
        ], {
            duration: 200,
            easing: 'ease-out'
        });

        setTimeout(() => {
            marker.remove();
        }, 200);
    });

    // 10. Fake Chat Simulation
    const chatContainer = document.getElementById('fake-chat');
    const chatMessages = [
        { type: 'Radio', sender: '', text: 'Stick together team!' },
        { type: 'Global', sender: 's1mple', text: 'gg wp' },
        { type: 'Global', sender: 'donk', text: 'nice shot' },
        { type: 'Team', sender: 'Purple', text: 'Drop AWP pls' },
        { type: 'Team', sender: 'Green', text: 'Rush B no stop' },
        { type: 'Radio', sender: '', text: 'Bomb has been planted' },
        { type: 'Global', sender: 'Enemy', text: 'hacker reported' },
        { type: 'Team', sender: 'Yellow', text: 'I am mid' },
        { type: 'Team', sender: 'Blue', text: 'Behind you!' }
    ];

    function addChatMessage(msg) {
        if (!chatContainer) return;

        const msgDiv = document.createElement('div');
        msgDiv.classList.add('chat-message');

        let prefix = '';
        if (msg.type === 'Radio') prefix = '[Radio] ';
        else if (msg.type === 'Global') prefix = '[ALL] ';
        else prefix = '[Team] ';

        msgDiv.innerHTML = `
            <span class="chat-type">${prefix}</span>
            <span class="chat-sender">${msg.sender ? msg.sender + ':' : ''}</span>
            <span class="chat-text">${msg.text}</span>
        `;

        chatContainer.appendChild(msgDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;

        setTimeout(() => {
            msgDiv.remove();
        }, 8000);
    }

    // Initial message
    setTimeout(() => addChatMessage(chatMessages[0]), 1000);

    // Random messages
    setInterval(() => {
        if (Math.random() > 0.4) {
            const randomMsg = chatMessages[Math.floor(Math.random() * chatMessages.length)];
            addChatMessage(randomMsg);
        }
    }, 4000);

    // 11. Inspect Weapon Animation (F Key)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'f' || e.key === 'F') {
            const activeSlide = document.querySelector('.slide.active');
            if (activeSlide) {
                // Find a container to animate (e.g., .neon-text, .card-grid)
                // If it's the home slide, animate the logo or text
                // For others, animate the main content container
                let target = activeSlide.querySelector('.main-logo, .card-grid, .prizes, .placeholder-logo, .phone-number');

                // Fallback to the slide itself if no specific target
                if (!target) target = activeSlide;

                // Prevent spamming
                if (target.classList.contains('inspect-active')) return;

                // Add class
                target.classList.add('inspect-active');

                // Play custom sound (Cloth swish)
                playSound('slide'); // Re-using slide sound which is "click-clack", close enough for now or we can add a new one

                // Remove class after animation
                target.addEventListener('animationend', () => {
                    target.classList.remove('inspect-active');
                }, { once: true });
            }
        }
    });

    // 12. Buy Menu Navigation (B Key)
    const buyMenu = document.getElementById('buy-menu');
    const wheelSectors = document.querySelectorAll('.wheel-sector');

    document.addEventListener('keydown', (e) => {
        if (e.key === 'b' || e.key === 'B') {
            if (buyMenu.classList.contains('active')) {
                buyMenu.classList.remove('active');
                playSound('slide'); // Close sound (re-use slide)
            } else {
                buyMenu.classList.add('active');
                playSound('buymenu_open');
            }
        } else if (e.key === 'Escape') {
            if (buyMenu.classList.contains('active')) {
                buyMenu.classList.remove('active');
            }
        }
    });

    wheelSectors.forEach(sector => {
        sector.addEventListener('click', () => {
            const slideIndex = parseInt(sector.getAttribute('data-slide'));
            showSlide(slideIndex);

            playSound('buy'); // Cash sound
            buyMenu.classList.remove('active');
        });

        // Hover sound for sectors
        sector.addEventListener('mouseenter', () => {
            playSound('hover');
        });
    });



    // 13. Sniper Scope (Right Click Zoom)
    const sniperScope = document.getElementById('sniper-scope');
    const slidesContainer = document.querySelector('.slides-container');

    document.addEventListener('contextmenu', (e) => {
        e.preventDefault(); // Prevent default right-click menu
    });

    document.addEventListener('mousedown', (e) => {
        // Right click (button 2)
        if (e.button === 2) {
            sniperScope.classList.add('active');
            slidesContainer.classList.add('zoom-active');

            // Set zoom origin to cursor position
            // We need to adjust for the fact that transform origin is relative to the element
            // Simple approximation: Center for now, or advanced calculation
            // slidesContainer.style.transformOrigin = `${e.clientX}px ${e.clientY}px`; 

            playSound('zoom_in');
        }
    });

    document.addEventListener('mouseup', (e) => {
        // Right click (button 2)
        if (e.button === 2) {
            sniperScope.classList.remove('active');
            slidesContainer.classList.remove('zoom-active');
            playSound('zoom_out');
        }
    });

    // --- FEATURES V3.0 ---

    // 14. Bullet Holes
    document.addEventListener('click', (e) => {
        // Play Shoot Sound
        playSound('shoot');

        // Create bullet hole
        const hole = document.createElement('div');
        hole.classList.add('bullet-hole');
        hole.style.left = e.pageX + 'px';
        hole.style.top = e.pageY + 'px';
        // Random rotation for variety
        const rot = Math.random() * 360;
        hole.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;

        document.body.appendChild(hole);

        // Remove after animation match (10s)
        setTimeout(() => {
            hole.remove();
        }, 10000);
    });

    // 15. Scoreboard (Tab Key)
    const scoreboard = document.getElementById('scoreboard');

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault(); // Stop focus change
            scoreboard.classList.add('active');
        }
    });

    document.addEventListener('keyup', (e) => {
        if (e.key === 'Tab') {
            scoreboard.classList.remove('active');
        }
    });

    // 16. Bomb Plant Logic (Hold E)
    const plantUI = document.getElementById('plant-ui');
    const plantBar = document.getElementById('plantBar');
    const plantSuccess = document.getElementById('plantSuccess');

    let plantTimer = null;
    let plantProgress = 0;
    let isPlanting = false;
    const plantDuration = 3000; // 3 seconds
    const plantIntervalTime = 50;

    document.addEventListener('keydown', (e) => {
        if ((e.key === 'e' || e.key === 'E') && !isPlanting) {
            const activeSlide = document.querySelector('.slide.active');
            // Optional: Only allow planting on specific slides or everywhere? Everywhere is fun.

            isPlanting = true;
            plantUI.classList.add('plant-active');
            plantProgress = 0;
            plantBar.style.width = '0%';

            // Play planting sound start
            playSound('buymenu_open');

            plantTimer = setInterval(() => {
                plantProgress += (plantIntervalTime / plantDuration) * 100;
                plantBar.style.width = plantProgress + '%';

                if (plantProgress >= 100) {
                    clearInterval(plantTimer);
                    completePlant();
                }
            }, plantIntervalTime);
        }
    });

    document.addEventListener('keyup', (e) => {
        if (e.key === 'e' || e.key === 'E') {
            stopPlanting();
        }
    });

    function stopPlanting() {
        if (isPlanting) {
            clearInterval(plantTimer);
            isPlanting = false;
            plantUI.classList.remove('plant-active');
            plantBar.style.width = '0%';
        }
    }

    function completePlant() {
        isPlanting = false;
        plantUI.classList.remove('plant-active');

        // Success Event
        if (plantSuccess) {
            plantSuccess.style.display = 'block';
            playSound('flashbang'); // Big sound effect

            // Hide success msg after 4s
            setTimeout(() => {
                plantSuccess.style.display = 'none';
            }, 4000);
        }
    }

    // --- AUDIO SYSTEM REWRITE (V3: CS2 Cinematic Theme) ---
    let musicNodes = [];
    let musicTimer = null;
    let isMusicPlaying = false;
    let musicBeatCount = 0;
    const musicToggleButton = document.getElementById('musicToggle');

    const BPM = 110;
    const BEAT_TIME = 60 / BPM;

    function createBrassNote(freq, time, duration) {
        const osc = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc2.type = 'sawtooth';

        osc.frequency.value = freq;
        osc2.frequency.value = freq * 1.01; // Detune

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(200, time);
        filter.frequency.linearRampToValueAtTime(3000, time + 0.1); // Brass "Bwah"
        filter.frequency.exponentialRampToValueAtTime(500, time + duration);

        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.3, time + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

        osc.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(time);
        osc2.start(time);
        osc.stop(time + duration + 0.1);
        osc2.stop(time + duration + 0.1);

        musicNodes.push(osc, osc2, gain);
    }

    function createKick(time) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);

        gain.gain.setValueAtTime(0.5, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(time);
        osc.stop(time + 0.5);
        musicNodes.push(osc, gain);
    }

    function scheduleMusic() {
        const t = audioCtx.currentTime;

        // Loop every 4 beats (approx 2.18s)
        const bar = musicBeatCount % 8;

        // Simple "Heroic" Bass Line / Riff
        // Beat 1: Kick + Low Brass
        if (bar === 0) {
            createKick(t);
            createBrassNote(55, t, 1.5); // A1
            createBrassNote(110, t, 1.5); // A2
        }

        // Beat 2: Kick
        if (bar === 2) {
            createKick(t);
        }

        // Beat 2.5: Short Brass syncopation
        if (bar === 3) {
            createBrassNote(55, t, 0.2);
            createBrassNote(110, t, 0.2);
        }

        // Beat 3: Kick + Chord Change
        if (bar === 4) {
            createKick(t);
            createBrassNote(65.41, t, 0.8); // C2
            createBrassNote(130.81, t, 0.8); // C3
        }

        // Beat 4: Kick + Tension
        if (bar === 6) {
            createKick(t);
            createBrassNote(61.74, t, 0.8); // B1
            createBrassNote(123.47, t, 0.8); // B2
        }
    }

    function playAtmosphereV2() {
        if (isMusicPlaying) return;
        if (audioCtx.state === 'suspended') audioCtx.resume();

        isMusicPlaying = true;
        if (musicToggleButton) musicToggleButton.classList.add('is-playing');

        musicBeatCount = 0;

        // Play first note immediately
        scheduleMusic();

        // Loop
        musicTimer = setInterval(() => {
            musicBeatCount += 2; // Move 2 steps (half beats)
            scheduleMusic();
        }, (BEAT_TIME * 1000) / 2); // Run every half beat
    }

    function stopAtmosphere() {
        if (!isMusicPlaying) return;
        isMusicPlaying = false;
        if (musicToggleButton) musicToggleButton.classList.remove('is-playing');

        if (musicTimer) clearInterval(musicTimer);
        musicNodes.forEach(node => {
            try { node.stop(); } catch (e) { }
            try { node.disconnect(); } catch (e) { }
        });
        musicNodes = [];
    }

    if (musicToggleButton) {
        musicToggleButton.onclick = () => {
            if (isMusicPlaying) stopAtmosphere();
            else playAtmosphereV2();
        };
    }

    // --- FEATURES V4.0 ---

    // 19. Cinematic Smoke Effect (Canvas)
    const smokeCanvas = document.getElementById('smokeCanvas');
    const smokeToggle = document.getElementById('smokeToggle');
    let smokeCtx = null;
    let particles = [];
    let smokeAnimationId = null;
    let isSmokeActive = false;

    function initSmoke() {
        if (!smokeCanvas) return;
        smokeCtx = smokeCanvas.getContext('2d');
        resizeSmoke();
        window.addEventListener('resize', resizeSmoke);
    }

    function resizeSmoke() {
        if (smokeCanvas) {
            smokeCanvas.width = window.innerWidth;
            smokeCanvas.height = window.innerHeight;
        }
    }

    class SmokeParticle {
        constructor() {
            this.x = Math.random() * smokeCanvas.width;
            this.y = smokeCanvas.height + Math.random() * 100; // Start below screen
            this.vx = Math.random() * 0.4 - 0.2; // Slight horizontal drift
            this.vy = Math.random() * -0.5 - 0.2; // Rise speed
            this.size = Math.random() * 40 + 20;
            this.maxSize = Math.random() * 80 + 100;
            this.life = Math.random() * 0.5 + 0.2; // Opacity
            this.decay = Math.random() * 0.002 + 0.001;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.size < this.maxSize) this.size += 0.2;
            this.life -= this.decay;
        }

        draw() {
            // Draw a soft radial gradient puff
            const gradient = smokeCtx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
            // Color based on theme mostly light grey/blue ish
            gradient.addColorStop(0, `rgba(200, 200, 220, ${this.life * 0.1})`);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            smokeCtx.fillStyle = gradient;
            smokeCtx.beginPath();
            smokeCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            smokeCtx.fill();
        }
    }

    function animateSmoke() {
        if (!isSmokeActive) return;

        smokeCtx.clearRect(0, 0, smokeCanvas.width, smokeCanvas.height);

        // Spawn new particles (DOUBLE DENSITY)
        if (particles.length < 300) { // Increased limit significantly
            // Spawn multiple per frame for density
            if (Math.random() < 0.8) {
                particles.push(new SmokeParticle());
                if (Math.random() < 0.5) particles.push(new SmokeParticle()); // Chance for double spawn
            }
        }

        // Update and draw
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();

            // Reset if dead
            if (particles[i].life <= 0 || particles[i].y < -200) {
                particles.splice(i, 1);
                i--;
            }
        }

        smokeAnimationId = requestAnimationFrame(animateSmoke);
    }

    function toggleSmoke() {
        isSmokeActive = !isSmokeActive;

        if (isSmokeActive) {
            smokeCanvas.style.display = 'block';
            playSound('flashbang'); // Flashbang sound for ON as requested
            if (smokeToggle) smokeToggle.classList.add('is-playing');
            if (particles.length === 0) {
                // Pre-seed some (Massive initial)
                for (let i = 0; i < 100; i++) particles.push(new SmokeParticle());
            }
            animateSmoke();
        } else {
            smokeCanvas.style.display = 'none';
            playSound('click'); // Click sound for OFF
            if (smokeToggle) smokeToggle.classList.remove('is-playing');
            cancelAnimationFrame(smokeAnimationId);
        }
    }

    // Init Logic
    if (smokeToggle) {
        initSmoke();
        // Start by default? No, user requested toggle. Let's keep off by default or on?
        // Let's turn ON by default for "Wow" factor then user can disable.
        isSmokeActive = true;
        smokeToggle.classList.add('is-playing');
        animateSmoke();

        smokeToggle.addEventListener('click', toggleSmoke);
    }

    // 20. Case Opening Logic (New Feature)
    const caseBtn = document.getElementById('caseOpenBtn');
    const fakeChat = document.getElementById('fake-chat');

    function addChatMessage(msg, color = '#fff') {
        if (!fakeChat) return;
        const line = document.createElement('div');
        line.style.padding = '5px 10px';
        line.style.marginBottom = '5px';
        line.style.fontFamily = 'monospace';
        line.style.fontSize = '12px';
        line.style.textShadow = '1px 1px 0 #000';
        line.style.animation = 'fadeIn 0.3s';
        line.innerHTML = msg;
        line.style.color = color;
        fakeChat.appendChild(line);
        fakeChat.scrollTop = fakeChat.scrollHeight;

        // Removal
        setTimeout(() => {
            line.style.opacity = '0';
            setTimeout(() => line.remove(), 500);
        }, 8000);
    }

    // 21. Visual Case Spinner Logic
    const spinnerModal = document.getElementById('case-spinner-modal');
    const spinnerTrack = document.getElementById('spinnerTrack');
    const caseStatus = document.getElementById('caseStatus');

    // Weapon Database
    const caseWeapons = [
        { name: 'AK-47 | Asiimov', color: '#eb4b4b', tier: 'Covert', icon: '︻デ═一' }, // Rifle style
        { name: 'M4A1-S | Printstream', color: '#d32ce6', tier: 'Classified', icon: '︻╦╤─' }, // Silenced
        { name: 'AWP | Dragon Lore', color: '#FFD700', tier: 'Exceedingly Rare', icon: '▄︻̷̿┻̿═━一' }, // Sniper
        { name: 'Glock-18 | Fade', color: '#d32ce6', tier: 'Classified', icon: '🔫' }, // Pistol
        { name: 'USP-S | Kill Confirmed', color: '#eb4b4b', tier: 'Covert', icon: '🔫' }, // Pistol
        { name: 'Karambit | Fade', color: '#FFD700', tier: 'Exceedingly Rare', icon: '🔪' }, // Knife
        { name: 'Desert Eagle | Blaze', color: '#8847ff', tier: 'Restricted', icon: '🦅' }, // Deagle
        { name: 'P250 | Sand Dune', color: '#b0c3d9', tier: 'Consumer', icon: '🔫' }, // Pistol
        { name: 'MP9 | Bulldozer', color: '#8847ff', tier: 'Restricted', icon: '━╤デ b' } // SMG
    ];

    function generateSpinnerItems() {
        if (!spinnerTrack) return [];
        spinnerTrack.innerHTML = '';
        const items = [];
        // Generate 50 items
        for (let i = 0; i < 50; i++) {
            const weapon = caseWeapons[Math.floor(Math.random() * caseWeapons.length)];
            items.push(weapon);

            const itemDiv = document.createElement('div');
            itemDiv.classList.add('spinner-item');
            itemDiv.style.setProperty('--item-color', weapon.color);
            // Use generic box icon
            itemDiv.innerHTML = `
                <h4>${weapon.tier}</h4>
                <div style="font-size:40px; margin:10px;">📦</div> 
                <p>MYSTERY CASE</p>
            `;
            spinnerTrack.appendChild(itemDiv);
        }
        return items;
    }

    if (caseBtn && spinnerModal) {
        caseBtn.addEventListener('click', () => {
            // Reset
            spinnerTrack.style.transition = 'none';
            spinnerTrack.style.transform = 'translateX(0)';
            caseStatus.textContent = 'OPENING...';
            caseStatus.style.color = '#FFD700';

            // Generate Items
            const items = generateSpinnerItems();

            // Show Modal
            spinnerModal.classList.add('active');
            playSound('buymenu_open');

            // Force reflow
            void spinnerTrack.offsetWidth;

            // Animate
            // Target is item #45 (approx end)
            const itemWidth = 210; // 200px width + 10px margin
            const targetIndex = 45;
            // Add some randomness relative to center of item
            const randomOffset = Math.floor(Math.random() * 100) - 50;
            const scrollPos = (targetIndex * itemWidth) - (window.innerWidth / 2) + (itemWidth / 2) + randomOffset;

            setTimeout(() => {
                spinnerTrack.style.transition = 'transform 6s cubic-bezier(0.15, 1, 0.3, 1)'; // Decelerating ease
                spinnerTrack.style.transform = `translateX(-${scrollPos}px)`;
            }, 100);

            // Result
            setTimeout(() => {
                const winner = items[targetIndex];
                // Simplify Win Message -> ONLY SHOW THE SLOGAN as requested
                caseStatus.innerHTML = `<span style="font-size:1em; color:#fff; letter-spacing:2px; display:block; margin-top:10px; text-transform:uppercase;">IMKONIYATNI BOY BERMA!</span>`;
                caseStatus.classList.add('festive-win'); // Add class for animation
                playSound('buy'); // Win sound

                // Close after delay
                setTimeout(() => {
                    spinnerModal.classList.remove('active');
                    caseStatus.classList.remove('festive-win'); // Clean up
                    caseBtn.style.pointerEvents = 'all';
                }, 5000); // 5s for glory
            }, 6100); // 6s + 100ms

            caseBtn.style.pointerEvents = 'none';
        });
    }


});
