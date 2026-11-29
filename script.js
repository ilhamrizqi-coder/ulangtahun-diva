/* =====================================================================
           1. STATE & URL PARAMETER PERSISTENCE
        ====================================================================== */
        const defaultData = {
            name: "diparptr",
            age: "24",
            message: "Happy Birthday, Bub 🤗. Semoga diumur yang ke-24 ini selalu mendapatkan hal-hal yg baik yaa! Selalu diberi kesehatan, dikelilingi sama orang-orang yg baik dan dilancarkan segala urusannya sama Allah SWT. Semoga setiap hari, diusiamu yang baru ini dipenuhi tawa hangat, ketenangan hati, dan kebahagiaan sederhana. Ohhiyaaa, btw ketawa kamu lucu hehe 💕",
            sender: "ilhamrizqial"
        };

        let greetingState = { ...defaultData };
        let isCandleLit = true;
        let isSurpriseOpened = false;

        // Isi ucapan menggunakan data tetap dari defaultData.
        function loadFromURL() {
            applyGreetingToDOM();
        }

        // Update UI elements with current state
        function applyGreetingToDOM() {
            document.title = `Selamat Ulang Tahun, ${greetingState.name}! 🎉`;
            document.getElementById('introRecipientName').textContent = greetingState.name;
            document.getElementById('mainRecipientName').textContent = greetingState.name;
            document.getElementById('greetingSalutation').textContent = `Untuk ${greetingState.name},`;
            document.getElementById('greetingMessageBody').textContent = greetingState.message;
            document.getElementById('greetingSender').textContent = greetingState.sender;

            const wishRecipientInline = document.getElementById('wishRecipientInline');
            if (wishRecipientInline) wishRecipientInline.textContent = greetingState.name;

            const ageBadge = document.getElementById('ageBadge');
            const wishAgeTitle = document.getElementById('wishAgeTitle');
            const photoCaptionName = document.getElementById('photoCaptionName');
            if (greetingState.age && greetingState.age.length > 0) {
                const formattedAge = isNaN(greetingState.age) ? greetingState.age : `Ke-${greetingState.age}`;
                ageBadge.textContent = formattedAge;
                ageBadge.classList.remove('hidden');
                if (wishAgeTitle) wishAgeTitle.textContent = formattedAge;
                if (photoCaptionName) photoCaptionName.textContent = `${greetingState.name} • ${formattedAge}`;
            } else {
                ageBadge.classList.add('hidden');
                if (wishAgeTitle) wishAgeTitle.textContent = 'Istimewa';
                if (photoCaptionName) photoCaptionName.textContent = greetingState.name;
            }
        }

        // Show clean toast message instead of alert()
        function showToast(message, icon = "✨") {
            const toast = document.getElementById('toastNotification');
            document.getElementById('toastText').textContent = message;
            document.getElementById('toastIcon').textContent = icon;
            toast.classList.remove('opacity-0', 'translate-y-4');
            toast.classList.add('opacity-100', 'translate-y-0');

            clearTimeout(window.toastTimer);
            window.toastTimer = setTimeout(() => {
                toast.classList.remove('opacity-100', 'translate-y-0');
                toast.classList.add('opacity-0', 'translate-y-4');
            }, 3200);
        }

        /* =====================================================================
           2. PEMUTAR LAGU MILIK SENDIRI
           Letakkan file lagu bernama "lagu-saya.mp3" satu folder dengan index.html.
        ====================================================================== */
        const birthdayAudio = document.getElementById('customBirthdayAudio');
        let isPlayingMusic = false;

        const MUSIC_PLAYING_KEY = 'birthdayMusicShouldPlay';
        const MUSIC_TIME_KEY = 'birthdayMusicCurrentTime';

        async function startMusic() {
            if (!birthdayAudio) return;
            try {
                await birthdayAudio.play();
                isPlayingMusic = true;
                localStorage.setItem(MUSIC_PLAYING_KEY, 'true');
                updateAudioUI();
            } catch (error) {
                isPlayingMusic = false;
                localStorage.setItem(MUSIC_PLAYING_KEY, 'false');
                updateAudioUI();
                console.warn('Lagu belum dapat diputar. Pastikan file lagu-saya.mp3 ada di folder yang sama.', error);
                showToast('Tekan tombol Musik untuk mulai memutar lagu 🎵', '🎶');
            }
        }

        function stopMusic() {
            if (birthdayAudio) {
                birthdayAudio.pause();
                birthdayAudio.currentTime = 0;
            }
            isPlayingMusic = false;
            localStorage.setItem(MUSIC_PLAYING_KEY, 'false');
            localStorage.setItem(MUSIC_TIME_KEY, '0');
            updateAudioUI();
        }

        // Simpan posisi lagu saat pindah halaman agar Zona Seru bisa melanjutkannya.
        if (birthdayAudio) {
            const restoreMusicPosition = () => {
                const savedTime = Number(localStorage.getItem(MUSIC_TIME_KEY) || 0);
                if (Number.isFinite(savedTime) && savedTime > 0 && Number.isFinite(birthdayAudio.duration)) {
                    birthdayAudio.currentTime = Math.min(savedTime, Math.max(0, birthdayAudio.duration - 0.5));
                }
                if (localStorage.getItem(MUSIC_PLAYING_KEY) === 'true') {
                    birthdayAudio.play().then(() => {
                        isPlayingMusic = true;
                        updateAudioUI();
                    }).catch(() => {
                        isPlayingMusic = false;
                        updateAudioUI();
                    });
                }
            };
            birthdayAudio.addEventListener('loadedmetadata', restoreMusicPosition, { once: true });
            window.addEventListener('pagehide', () => {
                localStorage.setItem(MUSIC_TIME_KEY, String(birthdayAudio.currentTime || 0));
                localStorage.setItem(MUSIC_PLAYING_KEY, isPlayingMusic ? 'true' : 'false');
            });
        }

        function toggleAudio() {
            if (isPlayingMusic) {
                stopMusic();
            } else {
                startMusic();
            }
        }

        function updateAudioUI() {
            const icon = document.getElementById('audioIcon');
            const label = document.getElementById('audioLabel');
            if (!icon || !label) return;
            icon.textContent = isPlayingMusic ? '🎵' : '🔇';
            label.textContent = isPlayingMusic ? 'Musik On' : 'Musik Off';
        }

        if (birthdayAudio) {
            birthdayAudio.addEventListener('ended', () => {
                isPlayingMusic = false;
                updateAudioUI();
            });
            birthdayAudio.addEventListener('error', () => {
                isPlayingMusic = false;
                updateAudioUI();
            });
        }

        // Sound effect when blowing out candle
        function playBlowSound() {
            try {
                initAudioContext();
                const bufferSize = audioCtx.sampleRate * 0.45;
                const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.14));
                }
                const noise = audioCtx.createBufferSource();
                noise.buffer = buffer;

                const filter = audioCtx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(550, audioCtx.currentTime);

                const gain = audioCtx.createGain();
                gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);

                noise.connect(filter);
                filter.connect(gain);
                gain.connect(audioCtx.destination);
                noise.start();
            } catch (e) {}
        }

        // Magical chime sound for shooting stars & lanterns
        function playMagicChime(baseFreq = 587.33) {
            try {
                initAudioContext();
                const now = audioCtx.currentTime;
                const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 2];
                notes.forEach((freq, idx) => {
                    const osc = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
                    gain.gain.setValueAtTime(0.001, now + idx * 0.08);
                    gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.08 + 0.03);
                    gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.08 + 0.65);
                    osc.connect(gain);
                    gain.connect(audioCtx.destination);
                    osc.start(now + idx * 0.08);
                    osc.stop(now + idx * 0.08 + 0.65);
                });
            } catch (e) {}
        }

        /* =====================================================================
           3. CANVAS CONFETTI & FIREWORKS PARTICLE ENGINE
        ====================================================================== */
        const canvas = document.getElementById('celebrationCanvas');
        const ctx = canvas.getContext('2d');
        let particles = [];
        let fireworks = [];
        let shootingStars = [];
        let prayerLanterns = [];
        const celebrationColors = ['#fbbf24', '#f43f5e', '#38bdf8', '#a855f7', '#34d399', '#fde047', '#fb7185'];

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        class ConfettiParticle {
            constructor(x, y, burst = false, isHeart = false) {
                this.x = x;
                this.y = y;
                this.color = isHeart
                    ? ['#fb7185', '#f43f5e', '#fbbf24', '#f472b6'][Math.floor(Math.random() * 4)]
                    : celebrationColors[Math.floor(Math.random() * celebrationColors.length)];
                this.size = isHeart ? (Math.random() * 10 + 10) : (Math.random() * 8 + 5);
                this.shape = isHeart ? 'heart' : (Math.random() > 0.4 ? 'rect' : 'circle');
                if (burst) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = Math.random() * 11 + 4;
                    this.vx = Math.cos(angle) * speed;
                    this.vy = Math.sin(angle) * speed - 4;
                } else {
                    this.vx = (Math.random() - 0.5) * 3.5;
                    this.vy = Math.random() * 3 + 1.8;
                }
                this.gravity = isHeart ? 0.11 : 0.16;
                this.drag = 0.985;
                this.rotation = Math.random() * 360;
                this.rotationSpeed = (Math.random() - 0.5) * 8;
                this.opacity = 1;
            }
            update() {
                this.vx *= this.drag;
                this.vy = this.vy * this.drag + this.gravity;
                this.x += this.vx;
                this.y += this.vy;
                this.rotation += this.rotationSpeed;
                if (this.y > canvas.height - 40) {
                    this.opacity -= 0.025;
                }
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = Math.max(0, this.opacity);
                ctx.translate(this.x, this.y);
                ctx.rotate((this.rotation * Math.PI) / 180);
                ctx.fillStyle = this.color;
                if (this.shape === 'heart') {
                    const s = this.size / 2;
                    ctx.beginPath();
                    ctx.moveTo(0, s * 0.4);
                    ctx.bezierCurveTo(-s, -s * 0.6, -s * 1.6, s * 0.4, 0, s * 1.4);
                    ctx.bezierCurveTo(s * 1.6, s * 0.4, s, -s * 0.6, 0, s * 0.4);
                    ctx.fill();
                } else if (this.shape === 'rect') {
                    ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
                } else {
                    ctx.beginPath();
                    ctx.arc(0, 0, this.size / 2.2, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }
        }

        class FireworkSpark {
            constructor(x, y, color) {
                this.x = x;
                this.y = y;
                this.color = color;
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 6.5 + 1.5;
                this.vx = Math.cos(angle) * speed;
                this.vy = Math.sin(angle) * speed;
                this.alpha = 1;
                this.decay = Math.random() * 0.018 + 0.012;
                this.gravity = 0.06;
            }
            update() {
                this.vx *= 0.96;
                this.vy = this.vy * 0.96 + this.gravity;
                this.x += this.vx;
                this.y += this.vy;
                this.alpha -= this.decay;
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = Math.max(0, this.alpha);
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, 2.6, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        class ShootingStar {
            constructor() {
                this.x = Math.random() * canvas.width * 0.85 + canvas.width * 0.15;
                this.y = Math.random() * canvas.height * 0.25 - 20;
                const speed = Math.random() * 9 + 13;
                const angle = Math.PI * (0.72 + Math.random() * 0.12); // Diagonal down-left
                this.vx = Math.cos(angle) * speed;
                this.vy = Math.sin(angle) * speed;
                this.length = Math.random() * 110 + 90;
                this.alpha = 1;
                this.color = Math.random() > 0.35 ? '#fef08a' : '#7dd3fc';
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.y > canvas.height * 0.72 || this.x < -50) {
                    this.alpha -= 0.04;
                }
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = Math.max(0, this.alpha);
                const mag = Math.hypot(this.vx, this.vy);
                const tailX = this.x - (this.vx / mag) * this.length;
                const tailY = this.y - (this.vy / mag) * this.length;

                const grad = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
                grad.addColorStop(0, '#ffffff');
                grad.addColorStop(0.3, this.color);
                grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

                ctx.strokeStyle = grad;
                ctx.lineWidth = 3;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(tailX, tailY);
                ctx.stroke();

                // Bright star head
                ctx.fillStyle = '#ffffff';
                ctx.shadowBlur = 16;
                ctx.shadowColor = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, 3.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        class PrayerLantern {
            constructor(labelText = '') {
                this.x = Math.random() * (canvas.width - 100) + 50;
                this.y = canvas.height + 40 + Math.random() * 60;
                this.vy = -(Math.random() * 1.4 + 1.4);
                this.swayOffset = Math.random() * Math.PI * 2;
                this.swaySpeed = Math.random() * 0.025 + 0.015;
                this.scale = Math.random() * 0.35 + 0.85;
                this.alpha = 0.95;
                this.label = labelText;
            }
            update() {
                this.y += this.vy;
                this.swayOffset += this.swaySpeed;
                this.x += Math.sin(this.swayOffset) * 0.75;
                if (this.y < 80) {
                    this.alpha -= 0.012;
                }
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = Math.max(0, this.alpha);
                ctx.translate(this.x, this.y);
                ctx.scale(this.scale, this.scale);

                // Warm ambient lantern aura
                const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
                glow.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
                glow.addColorStop(0.5, 'rgba(251, 146, 60, 0.3)');
                glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(0, 0, 46, 0, Math.PI * 2);
                ctx.fill();

                // Lantern body (trapezoid with rounded top)
                const bodyGrad = ctx.createLinearGradient(0, -24, 0, 20);
                bodyGrad.addColorStop(0, '#fb923c');
                bodyGrad.addColorStop(0.55, '#fbbf24');
                bodyGrad.addColorStop(1, '#fef08a');

                ctx.fillStyle = bodyGrad;
                ctx.beginPath();
                ctx.moveTo(-13, -22);
                ctx.quadraticCurveTo(0, -28, 13, -22);
                ctx.lineTo(17, 14);
                ctx.lineTo(-17, 14);
                ctx.closePath();
                ctx.fill();

                // Lantern bottom rim & inner flame core
                ctx.fillStyle = '#7c2d12';
                ctx.fillRect(-13, 14, 26, 3.5);

                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(0, 7, 4.5, 0, Math.PI * 2);
                ctx.fill();

                // Optional short wish tag below lantern
                if (this.label) {
                    ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
                    ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
                    ctx.textAlign = 'center';
                    ctx.fillText(this.label, 0, 30);
                }

                ctx.restore();
            }
        }

        function summonShootingStars() {
            playMagicChime(659.25);
            const totalStars = 9;
            for (let i = 0; i < totalStars; i++) {
                setTimeout(() => {
                    shootingStars.push(new ShootingStar());
                }, i * 260);
            }
            spawnConfettiBurst(canvas.width * 0.5, canvas.height * 0.25, 30, false);
            showToast(`Bintang jatuh melintas! Pejamkan mata & panjatkan doa untuk ${greetingState.name} 🌠`, "🌠");
        }

        function releasePrayerLanterns() {
            playMagicChime(523.25);
            const inputDraft = document.getElementById('wishTextInput')?.value.trim();
            const tags = [
                inputDraft ? inputDraft.slice(0, 18) + (inputDraft.length > 18 ? '...' : '') : `HBD ${greetingState.name}`,
                'Sehat & Bahagia',
                'Sukses Selalu',
                `Usia ${greetingState.age || '24'} Berkah`,
                'Semua Doa Terkabul',
                'Aamiin ✨'
            ];

            for (let i = 0; i < 8; i++) {
                setTimeout(() => {
                    const label = i < tags.length ? tags[i] : '';
                    prayerLanterns.push(new PrayerLantern(label));
                }, i * 320);
            }
            showToast("Lentera doa diterbangkan ke langit malam! Semoga harapanmu terwujud 🏮✨", "🏮");
        }

        function spawnConfettiBurst(x, y, count = 75, isHeart = false) {
            for (let i = 0; i < count; i++) {
                particles.push(new ConfettiParticle(x, y, true, isHeart));
            }
        }

        function spawnHeartRain(count = 70) {
            for (let i = 0; i < count; i++) {
                setTimeout(() => {
                    const rx = Math.random() * canvas.width;
                    const ry = -20;
                    particles.push(new ConfettiParticle(rx, ry, false, i % 2 === 0));
                }, i * 18);
            }
        }

        function spawnFirework(x, y) {
            const color = celebrationColors[Math.floor(Math.random() * celebrationColors.length)];
            for (let i = 0; i < 55; i++) {
                fireworks.push(new FireworkSpark(x, y, color));
            }
        }

        function launchGrandFireworks() {
            spawnConfettiBurst(canvas.width * 0.5, canvas.height * 0.45, 90);
            const positions = [
                { x: canvas.width * 0.25, y: canvas.height * 0.28, delay: 0 },
                { x: canvas.width * 0.75, y: canvas.height * 0.25, delay: 250 },
                { x: canvas.width * 0.5,  y: canvas.height * 0.20, delay: 500 },
                { x: canvas.width * 0.35, y: canvas.height * 0.38, delay: 780 },
                { x: canvas.width * 0.65, y: canvas.height * 0.35, delay: 1050 }
            ];
            positions.forEach(pos => {
                setTimeout(() => spawnFirework(pos.x, pos.y), pos.delay);
            });
        }

        function animateCanvas() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            for (let i = particles.length - 1; i >= 0; i--) {
                particles[i].update();
                particles[i].draw();
                if (particles[i].opacity <= 0 || particles[i].y > canvas.height + 30) {
                    particles.splice(i, 1);
                }
            }

            for (let i = fireworks.length - 1; i >= 0; i--) {
                fireworks[i].update();
                fireworks[i].draw();
                if (fireworks[i].alpha <= 0) {
                    fireworks.splice(i, 1);
                }
            }

            for (let i = shootingStars.length - 1; i >= 0; i--) {
                shootingStars[i].update();
                shootingStars[i].draw();
                if (shootingStars[i].alpha <= 0) {
                    shootingStars.splice(i, 1);
                }
            }

            for (let i = prayerLanterns.length - 1; i >= 0; i--) {
                prayerLanterns[i].update();
                prayerLanterns[i].draw();
                if (prayerLanterns[i].alpha <= 0 || prayerLanterns[i].y < -80) {
                    prayerLanterns.splice(i, 1);
                }
            }

            requestAnimationFrame(animateCanvas);
        }

        /* =====================================================================
           4. FLOATING BACKGROUND BALLOONS GENERATOR
        ====================================================================== */
        function createBalloons() {
            const container = document.getElementById('balloonsContainer');
            const colors = ['#f43f5e', '#fbbf24', '#a855f7', '#38bdf8', '#ec4899'];
            const count = 10;

            for (let i = 0; i < count; i++) {
                const b = document.createElement('div');
                b.className = 'balloon';
                const size = Math.random() * 34 + 38;
                b.style.width = `${size}px`;
                b.style.height = `${size * 1.2}px`;
                b.style.left = `${Math.random() * 94}%`;
                b.style.background = `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), ${colors[i % colors.length]})`;
                b.style.animationDuration = `${Math.random() * 12 + 14}s`;
                b.style.animationDelay = `${Math.random() * 10}s`;
                container.appendChild(b);
            }
        }

        /* =====================================================================
           5. INTERACTIVE ACTIONS (OPEN SURPRISE, BLOW CANDLE, SHARE, MODAL)
        ====================================================================== */
        function openSurprise() {
            if (isSurpriseOpened) return;
            isSurpriseOpened = true;

            const giftWrapper = document.getElementById('giftBoxWrapper');
            const introScreen = document.getElementById('introScreen');
            const mainCelebration = document.getElementById('mainCelebration');

            // Animate lid opening
            giftWrapper.classList.add('gift-opened');

            // Putar lagu pribadi
            startMusic();

            // Trigger confetti & fireworks
            launchGrandFireworks();

            // Transition screens smoothly
            setTimeout(() => {
                introScreen.classList.add('opacity-0', 'scale-105', 'pointer-events-none');
                mainCelebration.classList.remove('hidden');
                
                requestAnimationFrame(() => {
                    mainCelebration.classList.remove('opacity-0');
                });

                setTimeout(() => {
                    introScreen.style.display = 'none';
                }, 750);
            }, 550);
        }

        function blowCandle() {
            if (!isCandleLit) {
                relightCandle();
                return;
            }
            isCandleLit = false;

            const flame = document.getElementById('candleFlame');
            const blowBtn = document.getElementById('blowBtn');
            const relightBtn = document.getElementById('relightBtn');
            const statusText = document.getElementById('candleStatusText');
            const cakeContainer = document.getElementById('cakeContainer');
            const photoReveal = document.getElementById('birthdayPhotoReveal');
            const sectionBadge = document.getElementById('cakeSectionBadge');
            const sectionTitle = document.getElementById('cakeSectionTitle');

            // Extinguish flame
            flame.style.opacity = '0';
            flame.style.transform = 'scale(0.1)';

            // Play gentle blow sound
            playBlowSound();

            // Activate rising smoke puffs
            ['smoke1', 'smoke2', 'smoke3'].forEach(id => {
                const el = document.getElementById(id);
                el.classList.remove('smoke-active');
                void el.offsetWidth; // trigger reflow
                el.classList.add('smoke-active');
            });

            // Update buttons & text immediately
            blowBtn.classList.add('hidden');
            statusText.innerHTML = `<span class="text-amber-300 font-semibold">Yeay! Semoga semua harapanmu terkabul! 🎉</span>`;

            // Extra celebration burst
            launchGrandFireworks();
            showToast("Lilin ditiup! Menampilkan bintang utama hari ini ✨", "📸");

            // Smooth transition from Birthday Cake to Birthday Person Photo
            setTimeout(() => {
                cakeContainer.classList.add('opacity-0', 'scale-75');
                setTimeout(() => {
                    cakeContainer.classList.add('hidden');
                    photoReveal.classList.remove('hidden');
                    photoReveal.classList.add('flex');

                    sectionBadge.textContent = "Birthday Star 🌟";
                    sectionTitle.textContent = `Selamat Ulang Tahun, ${greetingState.name}!`;
                    relightBtn.classList.remove('hidden');

                    requestAnimationFrame(() => {
                        photoReveal.classList.remove('opacity-0', 'scale-90');
                        photoReveal.classList.add('opacity-100', 'scale-100');
                    });
                }, 400);
            }, 650);
        }

        function relightCandle() {
            isCandleLit = true;
            const flame = document.getElementById('candleFlame');
            const blowBtn = document.getElementById('blowBtn');
            const relightBtn = document.getElementById('relightBtn');
            const statusText = document.getElementById('candleStatusText');
            const cakeContainer = document.getElementById('cakeContainer');
            const photoReveal = document.getElementById('birthdayPhotoReveal');
            const sectionBadge = document.getElementById('cakeSectionBadge');
            const sectionTitle = document.getElementById('cakeSectionTitle');

            photoReveal.classList.remove('opacity-100', 'scale-100');
            photoReveal.classList.add('opacity-0', 'scale-90');

            setTimeout(() => {
                photoReveal.classList.add('hidden');
                photoReveal.classList.remove('flex');
                cakeContainer.classList.remove('hidden');

                flame.style.opacity = '1';
                flame.style.transform = 'scale(1)';

                sectionBadge.textContent = "Make a Wish ✨";
                sectionTitle.textContent = "Pejamkan Mata & Tiup Lilinnya";

                blowBtn.classList.remove('hidden');
                relightBtn.classList.add('hidden');
                statusText.textContent = "Klik kue atau tekan tombol di atas untuk meniup lilin!";

                requestAnimationFrame(() => {
                    cakeContainer.classList.remove('opacity-0', 'scale-75');
                });
            }, 300);
        }

        /* =====================================================================
           6. FITUR PAPAN DOA & HARAPAN (WISH JAR + LOCALSTORAGE)
        ====================================================================== */
        const WISHES_STORAGE_KEY = 'bday_wishes_diparptr_24';
        const AMEN_COUNT_STORAGE_KEY = 'bday_amen_count_diparptr_24';

        const defaultWishes = [
            {
                id: 'wish-default-1',
                author: 'ilhamrizqial',
                text: 'Selamat ulang tahun ke-24 diparptr! Semoga di usia yang baru ini segala urusan dilancarkan, rezeki makin berkah, sehat selalu, dan semua impian yang disemogakan segera terwujud. Aamiin! ✨',
                amens: 24,
                isDefault: true
            },
            {
                id: 'wish-default-2',
                author: 'diparptr',
                text: 'Bismillah, di usia ke-24 ini semoga bisa menjadi pribadi yang lebih kuat, lebih bahagia, dikelilingi hal-hal baik, dan setiap langkah selalu dalam lindungan-Nya. 🤲🌟',
                amens: 12,
                isDefault: true
            }
        ];

        let wishesList = [];
        let totalAmenClicks = 0;

        function loadWishes() {
            try {
                const savedWishes = localStorage.getItem(WISHES_STORAGE_KEY);
                const savedAmens = localStorage.getItem(AMEN_COUNT_STORAGE_KEY);
                wishesList = savedWishes ? JSON.parse(savedWishes) : [...defaultWishes];
                totalAmenClicks = savedAmens ? parseInt(savedAmens, 10) || 36 : 36;
            } catch (e) {
                wishesList = [...defaultWishes];
                totalAmenClicks = 36;
            }
            renderWishes();
        }

        function saveWishesToStorage() {
            try {
                localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishesList));
                localStorage.setItem(AMEN_COUNT_STORAGE_KEY, String(totalAmenClicks));
            } catch (e) {
                console.warn("Gagal menyimpan doa ke localStorage:", e);
            }
        }

        function escapeHTML(str) {
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        }

        function renderWishes() {
            const grid = document.getElementById('wishesGrid');
            const badge = document.getElementById('amenCounterBadge');
            if (!grid) return;

            if (badge) badge.textContent = totalAmenClicks;

            grid.innerHTML = wishesList.map((wish, index) => {
                const accents = [
                    'from-amber-500/15 to-rose-500/15 border-amber-400/30',
                    'from-purple-500/15 to-pink-500/15 border-purple-400/30',
                    'from-emerald-500/15 to-teal-500/15 border-emerald-400/30'
                ];
                const cardStyle = accents[index % accents.length];

                return `
                    <div class="rounded-2xl bg-gradient-to-br ${cardStyle} border p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                        <div>
                            <div class="flex items-center justify-between gap-2 mb-3">
                                <span class="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-white/10 px-3 py-1 rounded-full">
                                    <span>🌟</span>
                                    <span>${escapeHTML(wish.author)}</span>
                                </span>
                                ${!wish.isDefault ? `
                                    <button onclick="deleteWish('${wish.id}')" title="Hapus doa ini"
                                        class="text-xs text-purple-300/60 hover:text-rose-300 px-1.5 py-0.5 rounded transition-colors cursor-pointer">
                                        ✕
                                    </button>
                                ` : ''}
                            </div>
                            <p class="text-sm text-purple-50/95 leading-relaxed mb-4">
                                "${escapeHTML(wish.text)}"
                            </p>
                        </div>

                        <div class="pt-3 border-t border-white/10 flex items-center justify-between">
                            <span class="text-[11px] text-purple-200/70">Semoga terkabul ✨</span>
                            <button onclick="amenSingleWish('${wish.id}', event)"
                                class="px-3 py-1.5 rounded-full bg-white/10 hover:bg-amber-400 hover:text-purple-950 text-amber-200 text-xs font-semibold transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer">
                                <span>🤲 Aamiin</span>
                                <span class="font-bold">(${wish.amens})</span>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function addNewWish(e) {
            e.preventDefault();
            const authorInput = document.getElementById('wishAuthorInput');
            const textInput = document.getElementById('wishTextInput');

            const author = authorInput.value.trim() || greetingState.name || 'Sahabat';
            const text = textInput.value.trim();
            if (!text) return;

            const newWish = {
                id: 'wish-' + Date.now(),
                author: author,
                text: text,
                amens: 1,
                isDefault: false
            };

            wishesList.unshift(newWish);
            totalAmenClicks += 1;
            saveWishesToStorage();
            renderWishes();

            textInput.value = '';

            // Animasi bintang & kembang api kecil saat doa ditambahkan
            const rect = textInput.getBoundingClientRect();
            const burstX = rect.left + rect.width / 2;
            const burstY = Math.max(120, rect.top);
            spawnFirework(burstX, burstY);
            spawnConfettiBurst(burstX, burstY, 45, true);

            showToast("Doa & harapanmu berhasil ditambahkan ke papan! 🌠", "✨");
        }

        function amenSingleWish(id, event) {
            const target = wishesList.find(w => w.id === id);
            if (!target) return;

            target.amens += 1;
            totalAmenClicks += 1;
            saveWishesToStorage();
            renderWishes();

            const x = event?.clientX || canvas.width / 2;
            const y = event?.clientY || canvas.height / 2;
            spawnConfettiBurst(x, y, 25, true);
            showToast(`Aamiin! Doa dari ${target.author} diaminkan 🤲`, "💖");
        }

        function amenAllWishes() {
            wishesList.forEach(w => {
                w.amens += 1;
            });
            totalAmenClicks += wishesList.length;
            saveWishesToStorage();
            renderWishes();

            // Efek hujan konfeti & hati meriah
            spawnHeartRain(75);
            spawnConfettiBurst(canvas.width * 0.5, canvas.height * 0.45, 75, true);
            spawnFirework(canvas.width * 0.3, canvas.height * 0.25);
            spawnFirework(canvas.width * 0.7, canvas.height * 0.25);

            showToast("Aamiin Ya Rabbal 'Alamin! Semua doa & harapan diaminkan 🤲✨", "💖");
        }

        function deleteWish(id) {
            wishesList = wishesList.filter(w => w.id !== id);
            saveWishesToStorage();
            renderWishes();
            showToast("Doa dihapus dari papan.", "🗑️");
        }

        // Initialize everything on window load
        window.onload = function() {
            loadFromURL();
            loadWishes();
            createBalloons();
            animateCanvas();
        };
