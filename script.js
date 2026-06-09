/* ============================================
   SOCT FX - JAVASCRIPT
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ============================================
    // PRELOADER
    // ============================================
    const preloader = document.getElementById('preloader');
    const preloaderVideo = document.querySelector('.preloader-video');

    function hidePreloader() {
        setTimeout(() => preloader.classList.add('hidden'), 2500);
    }

    if (preloaderVideo) {
        preloaderVideo.addEventListener('playing', hidePreloader, { once: true });
        preloaderVideo.play().catch(() => {
            hidePreloader();
        });
    }

    window.addEventListener('load', () => {
        setTimeout(() => preloader.classList.add('hidden'), 4000);
    });
    setTimeout(() => preloader.classList.add('hidden'), 6000);

    // ============================================
    // NAVBAR (with hero-area light mode)
    // ============================================
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('back-to-top');
    const heroSection = document.getElementById('home');

    function updateNavbar() {
        const scrollY = window.scrollY;
        navbar.classList.toggle('scrolled', scrollY > 50);
        backToTop.classList.toggle('visible', scrollY > 400);

        // If we have the light hero, add hero-area class while inside it
        if (heroSection && heroSection.classList.contains('hero-light')) {
            const heroBottom = heroSection.offsetTop + heroSection.offsetHeight;
            navbar.classList.toggle('hero-area', scrollY < heroBottom - 80);
        }
    }

    window.addEventListener('scroll', updateNavbar);
    updateNavbar();

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ============================================
    // THEME TOGGLE (Light / Dark)
    // ============================================
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;

    // Load saved theme or default to dark
    const savedTheme = localStorage.getItem('soct-theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);

    // Smooth transition on body when theme changes
    document.body.style.transition = 'background-color 0.4s ease, color 0.4s ease';

    themeToggle.addEventListener('click', () => {
        const current = html.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('soct-theme', next);

        // Update navbar state immediately
        updateNavbar();
    });

    // ============================================
    // MOBILE NAV
    // ============================================
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('open');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('open');
        });
    });

    // Active nav on scroll
    const sections = document.querySelectorAll('section[id]');
    function updateActiveNav() {
        const scrollY = window.scrollY + 150;
        sections.forEach(section => {
            const sTop = section.offsetTop;
            const sHeight = section.clientHeight;
            const sId = section.getAttribute('id');
            const link = document.querySelector(`.nav-link[href="#${sId}"]`);
            if (link) {
                link.classList.toggle('active', scrollY >= sTop && scrollY < sTop + sHeight);
            }
        });
    }
    window.addEventListener('scroll', updateActiveNav);
    updateActiveNav();

    // ============================================
    // COUNTER ANIMATION (supports both old & new stat elements)
    // ============================================
    const statNumbers = document.querySelectorAll('.stat-number, .hero-stat-number');
    function animateCounter(el) {
        const target = parseInt(el.dataset.target);
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        function update() {
            current += increment;
            if (current < target) {
                el.textContent = Math.floor(current).toLocaleString();
                requestAnimationFrame(update);
            } else {
                el.textContent = target.toLocaleString();
            }
        }
        update();
    }

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    statNumbers.forEach(num => counterObserver.observe(num));

    // ============================================
    // PARTICLE SPHERE ANIMATION (with candlestick morph)
    // ============================================
    const sphereCanvas = document.getElementById('particle-sphere');
    if (sphereCanvas) {
        const sCtx = sphereCanvas.getContext('2d');
        let sW, sH;

        function resizeSphere() {
            const rect = sphereCanvas.parentElement.getBoundingClientRect();
            const size = Math.min(rect.width, rect.height) || 520;
            const dpr = window.devicePixelRatio || 1;
            sphereCanvas.width = size * dpr;
            sphereCanvas.height = size * dpr;
            sphereCanvas.style.width = size + 'px';
            sphereCanvas.style.height = size + 'px';
            sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            sW = size;
            sH = size;
        }
        resizeSphere();
        window.addEventListener('resize', resizeSphere);

        // ---- Candlestick Chart (7 candles + EMA + analysis lines) ----
        // Bigger layout — fills more of the canvas area
        // Price → Screen Y: price 92..148 → Y range 0.60 (bottom) to -0.60 (top)
        const bodyHW = 0.055; // body half-width
        const wickHW = 0.008; // wick half-width
        const candleXs = [-0.55, -0.37, -0.18, 0.0, 0.18, 0.37, 0.55];

        function priceToY(price) { return 0.60 - (price - 92) / 56 * 1.20; }

        // 7 candles: uptrend with pullbacks
        const candles = [
            { x: candleXs[0], wickTop: priceToY(112), bodyTop: priceToY(110), bodyBot: priceToY(98), wickBot: priceToY(95), type: 'bear' },  // O=110 H=112 L=95 C=98
            { x: candleXs[1], wickTop: priceToY(114), bodyTop: priceToY(112), bodyBot: priceToY(100), wickBot: priceToY(97), type: 'bull' },  // O=100 H=114 L=97 C=112
            { x: candleXs[2], wickTop: priceToY(126), bodyTop: priceToY(124), bodyBot: priceToY(113), wickBot: priceToY(110), type: 'bull' },  // O=113 H=126 L=110 C=124
            { x: candleXs[3], wickTop: priceToY(128), bodyTop: priceToY(125), bodyBot: priceToY(118), wickBot: priceToY(115), type: 'bear' },  // O=125 H=128 L=115 C=118
            { x: candleXs[4], wickTop: priceToY(134), bodyTop: priceToY(132), bodyBot: priceToY(120), wickBot: priceToY(117), type: 'bull' },  // O=120 H=134 L=117 C=132
            { x: candleXs[5], wickTop: priceToY(136), bodyTop: priceToY(134), bodyBot: priceToY(126), wickBot: priceToY(123), type: 'bear' },  // O=134 H=136 L=123 C=126
            { x: candleXs[6], wickTop: priceToY(148), bodyTop: priceToY(146), bodyBot: priceToY(128), wickBot: priceToY(125), type: 'bull' },  // O=128 H=148 L=125 C=146
        ];

        // ---- Analysis Lines (EMA + support/resistance + trendline) ----
        function generateAnalysisLineTargets(count) {
            const targets = [];
            const xMin = -0.62, xMax = 0.62;

            // Line 1: Horizontal support at price ~100
            const supportY = priceToY(100);
            const lineN = Math.round(count * 0.15);
            for (let i = 0; i < lineN; i++) {
                const t = i / lineN;
                targets.push({
                    tx: xMin + t * (xMax - xMin) + (Math.random() - 0.5) * 0.005,
                    ty: supportY + (Math.random() - 0.5) * 0.003,
                    part: 'line'
                });
            }

            // Line 2: Horizontal resistance at price ~140
            const resistY = priceToY(140);
            for (let i = 0; i < lineN; i++) {
                const t = i / lineN;
                targets.push({
                    tx: xMin + t * (xMax - xMin) + (Math.random() - 0.5) * 0.005,
                    ty: resistY + (Math.random() - 0.5) * 0.003,
                    part: 'line'
                });
            }

            // Line 3: Diagonal trendline
            const trendN = Math.round(count * 0.15);
            const trendStartY = priceToY(93), trendEndY = priceToY(130);
            for (let i = 0; i < trendN; i++) {
                const t = i / trendN;
                targets.push({
                    tx: xMin + t * (xMax - xMin) + (Math.random() - 0.5) * 0.005,
                    ty: trendStartY + t * (trendEndY - trendStartY) + (Math.random() - 0.5) * 0.003,
                    part: 'line'
                });
            }

            // EMA Line — smoothed moving average through candle closes
            // Closes: 98, 112, 124, 118, 132, 126, 146
            // EMA smoothed: 98, 104, 112, 114, 121, 122, 132
            const emaPoints = [98, 104, 112, 114, 121, 122, 132];
            const emaN = count - targets.length;
            for (let i = 0; i < emaN; i++) {
                const t = i / emaN;
                const idx = t * (emaPoints.length - 1);
                const lo = Math.floor(idx);
                const hi = Math.min(lo + 1, emaPoints.length - 1);
                const frac = idx - lo;
                const smooth = frac * frac * (3 - 2 * frac);
                const price = emaPoints[lo] + (emaPoints[hi] - emaPoints[lo]) * smooth;
                targets.push({
                    tx: xMin + t * (xMax - xMin) + (Math.random() - 0.5) * 0.004,
                    ty: priceToY(price) + (Math.random() - 0.5) * 0.003,
                    part: 'ema'
                });
            }

            return targets;
        }

        // Generate all targets
        function generateAllTargets(count) {
            const lineFraction = 0.16; // 16% for analysis lines (more for EMA visibility)
            const candleCount = Math.round(count * (1 - lineFraction));
            const lineCount = count - candleCount;

            const targets = [];

            // --- Candle body & wick ---
            const bodyFraction = 0.86;
            let totalBodyArea = 0, totalWickLen = 0;
            for (const c of candles) {
                totalBodyArea += (c.bodyBot - c.bodyTop) * bodyHW * 2;
                totalWickLen += (c.bodyTop - c.wickTop) + (c.wickBot - c.bodyBot);
            }

            const bodyCount = Math.round(candleCount * bodyFraction);
            const wickCount = candleCount - bodyCount;

            // Body particles (grid)
            let bodyRemaining = bodyCount;
            for (let ci = 0; ci < candles.length; ci++) {
                const c = candles[ci];
                const bH = c.bodyBot - c.bodyTop;
                const bW = bodyHW * 2;
                const area = bH * bW;
                let n = (ci === candles.length - 1) ? bodyRemaining
                    : Math.round(bodyCount * (area / totalBodyArea));
                bodyRemaining -= n;
                if (n <= 0) continue;

                const aspect = bW / bH;
                const gridRows = Math.max(1, Math.round(Math.sqrt(n / aspect)));
                const gridCols = Math.max(1, Math.ceil(n / gridRows));
                const stepX = bW / gridCols;
                const stepY = bH / gridRows;

                let placed = 0;
                for (let r = 0; r < gridRows && placed < n; r++) {
                    for (let col = 0; col < gridCols && placed < n; col++) {
                        targets.push({
                            tx: c.x - bodyHW + stepX * (col + 0.5) + (Math.random() - 0.5) * stepX * 0.2,
                            ty: c.bodyTop + stepY * (r + 0.5) + (Math.random() - 0.5) * stepY * 0.2,
                            part: 'body'
                        });
                        placed++;
                    }
                }
            }

            // Wick particles
            let wickRemaining = wickCount;
            for (let ci = 0; ci < candles.length; ci++) {
                const c = candles[ci];
                const wTop = c.bodyTop - c.wickTop;
                const wBot = c.wickBot - c.bodyBot;
                const wLen = wTop + wBot;
                let n = (ci === candles.length - 1) ? wickRemaining
                    : Math.round(wickCount * (wLen / totalWickLen));
                wickRemaining -= n;
                if (n <= 0) continue;

                const topN = Math.round(n * (wTop / wLen));
                const botN = n - topN;

                for (let j = 0; j < topN; j++) {
                    targets.push({
                        tx: c.x + (Math.random() - 0.5) * wickHW * 2,
                        ty: c.wickTop + ((j + 0.5) / topN) * wTop,
                        part: 'wick'
                    });
                }
                for (let j = 0; j < botN; j++) {
                    targets.push({
                        tx: c.x + (Math.random() - 0.5) * wickHW * 2,
                        ty: c.bodyBot + ((j + 0.5) / botN) * wBot,
                        part: 'wick'
                    });
                }
            }

            // Analysis lines + EMA
            targets.push(...generateAnalysisLineTargets(lineCount));

            // Safety fill
            while (targets.length < count) {
                const c = candles[Math.floor(Math.random() * candles.length)];
                targets.push({
                    tx: c.x + (Math.random() - 0.5) * bodyHW * 2,
                    ty: c.bodyTop + Math.random() * (c.bodyBot - c.bodyTop),
                    part: 'body'
                });
            }

            // Shuffle
            for (let i = targets.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [targets[i], targets[j]] = [targets[j], targets[i]];
            }

            return targets;
        }

        // ---- Create particles ----
        const POINT_COUNT = 2400;
        const points = [];
        const chartTargets = generateAllTargets(POINT_COUNT);

        for (let i = 0; i < POINT_COUNT; i++) {
            const y = 1 - (i / (POINT_COUNT - 1)) * 2;
            const radiusAtY = Math.sqrt(1 - y * y);
            const theta = ((Math.sqrt(5) - 1) / 2) * i * Math.PI * 2;

            const edgeFactor = Math.pow(radiusAtY, 1.8);
            const radialScatter = 1 + (Math.random() - 0.5) * 0.22 * edgeFactor;
            const tanScatter = edgeFactor * (Math.random() - 0.5) * 0.15;

            points.push({
                sx: Math.cos(theta) * radiusAtY * radialScatter + tanScatter * 0.3,
                sy: y + tanScatter * 0.15,
                sz: Math.sin(theta) * radiusAtY * radialScatter + tanScatter * 0.3,
                targetX: chartTargets[i].tx,
                targetY: chartTargets[i].ty,
                candlePart: chartTargets[i].part,
                baseSize: Math.random() * 1.5 + 0.5,
                delay: Math.random() * 0.08 // moderate stagger
            });
        }

        let rotationY = 0;
        let rotationX = 0.15;
        let mouseInfluenceX = 0;
        let mouseInfluenceY = 0;
        let isHovering = false;
        let morphProgress = 0;

        // Hover detection
        const sphereParent = sphereCanvas.parentElement;
        sphereParent.style.cursor = 'pointer';
        sphereParent.addEventListener('mouseenter', () => { isHovering = true; });
        sphereParent.addEventListener('mouseleave', () => { isHovering = false; });
        sphereParent.addEventListener('touchstart', () => { isHovering = true; }, { passive: true });
        sphereParent.addEventListener('touchend', () => { isHovering = false; }, { passive: true });

        sphereParent.addEventListener('mousemove', (e) => {
            const rect = sphereParent.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            mouseInfluenceX += (mx * 0.3 - mouseInfluenceX) * 0.05;
            mouseInfluenceY += (my * 0.15 - mouseInfluenceY) * 0.05;
        });

        // Cache particle color
        let cachedParticleColor = '30, 30, 30';
        let colorCacheTime = 0;

        function drawSphere() {
            sCtx.clearRect(0, 0, sW, sH);

            // Morph progression — balanced speed
            const target = isHovering ? 1 : 0;
            morphProgress += (target - morphProgress) * 0.12;
            if (Math.abs(morphProgress - target) < 0.01) morphProgress = target;

            // Rotation slows/stops during morph
            const rotSpeed = 0.003 * (1 - morphProgress * 0.98);
            rotationY += rotSpeed;
            const mInv = 1 - morphProgress;
            const cosRY = Math.cos(rotationY + mouseInfluenceX * mInv);
            const sinRY = Math.sin(rotationY + mouseInfluenceX * mInv);
            const cosRX = Math.cos(rotationX + mouseInfluenceY * mInv);
            const sinRX = Math.sin(rotationX + mouseInfluenceY * mInv);

            const radius = sW * 0.50;
            const cx = sW / 2;
            const cy = sH / 2;

            // Refresh cached color
            const now = Date.now();
            if (now - colorCacheTime > 500) {
                cachedParticleColor = getComputedStyle(document.documentElement)
                    .getPropertyValue('--hero-particle-color').trim() || '30, 30, 30';
                colorCacheTime = now;
            }

            const projected = [];

            for (let i = 0; i < points.length; i++) {
                const p = points[i];

                const x1 = p.sx * cosRY - p.sz * sinRY;
                const z1 = p.sx * sinRY + p.sz * cosRY;
                const y2 = p.sy * cosRX - z1 * sinRX;
                const z2 = p.sy * sinRX + z1 * cosRX;

                const sphereX = cx + x1 * radius;
                const sphereY = cy + y2 * radius;
                const depth = (z2 + 1) / 2;

                const chartX = cx + p.targetX * radius;
                const chartY = cy + p.targetY * radius;

                let t = Math.max(0, Math.min(1,
                    (morphProgress - p.delay) / (1 - p.delay + 0.001)
                ));
                const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

                const fx = sphereX + (chartX - sphereX) * ease;
                const fy = sphereY + (chartY - sphereY) * ease;
                const fd = depth + (1 - depth) * ease;

                let morphedSize;
                if (p.candlePart === 'line') morphedSize = 0.35;
                else if (p.candlePart === 'ema') morphedSize = 0.55;
                else if (p.candlePart === 'wick') morphedSize = 0.45;
                else morphedSize = 0.75;
                const dotSize = p.baseSize * (1 - ease) + morphedSize * ease;

                projected.push({
                    x: fx, y: fy, depth: fd, size: dotSize,
                    part: p.candlePart, morph: ease
                });
            }

            // Sort back-to-front
            projected.sort((a, b) => a.depth - b.depth);

            // Render particles
            for (let i = 0; i < projected.length; i++) {
                const pt = projected[i];
                let alpha;
                if (pt.morph > 0.05) {
                    if (pt.part === 'line') {
                        alpha = 0.10 + pt.morph * 0.22;
                    } else if (pt.part === 'ema') {
                        alpha = 0.20 + pt.morph * 0.55; // EMA much more visible
                    } else if (pt.part === 'wick') {
                        alpha = 0.12 + pt.morph * 0.30;
                    } else {
                        alpha = 0.15 + pt.morph * 0.40;
                    }
                } else {
                    alpha = 0.08 + pt.depth * 0.6;
                }
                const r = pt.size * (0.4 + pt.depth * 0.8);

                sCtx.beginPath();
                sCtx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
                sCtx.fillStyle = `rgba(${cachedParticleColor}, ${alpha})`;
                sCtx.fill();
            }

            requestAnimationFrame(drawSphere);
        }

        drawSphere();
    }

    // ============================================
    // LOAD MODULES FROM STATIC DATA
    // ============================================
    let allModules = [];
    let allCategories = [];

    function loadCategories() {
        allCategories = typeof STATIC_CATEGORIES !== 'undefined' ? STATIC_CATEGORIES : [];

        const filterContainer = document.getElementById('module-filter');
        filterContainer.innerHTML = '';

        allCategories.forEach((cat, idx) => {
            const btn = document.createElement('button');
            btn.className = 'filter-btn' + (idx === 0 ? ' active' : '');
            btn.dataset.filter = cat.name;
            btn.textContent = `${cat.icon} ${cat.name}`;
            filterContainer.appendChild(btn);
        });

        bindFilterButtons();
    }

    function loadModules() {
        allModules = typeof STATIC_MODULES !== 'undefined' ? STATIC_MODULES : [];
        // Show first category's modules by default
        if (allCategories.length > 0) {
            const firstCat = allCategories[0].name;
            const filtered = allModules.filter(m => m.category_name === firstCat);
            renderModules(filtered);
        } else {
            renderModules(allModules);
        }
    }

    function renderModules(modules) {
        const grid = document.getElementById('module-grid');

        if (modules.length === 0) {
            grid.innerHTML = `
                <div style="text-align:center;color:var(--text-muted);grid-column:1/-1;padding:60px 0;">
                    <span style="font-size:2rem;display:block;margin-bottom:8px;">📭</span>
                    Belum ada modul di kategori ini.
                </div>
            `;
            return;
        }

        grid.innerHTML = modules.map(mod => {
            const levelClass = mod.level || 'beginner';
            const levelLabel = { beginner: 'BEGINNER', intermediate: 'INTERMEDIATE', advanced: 'ADVANCED' }[levelClass] || 'BEGINNER';
            const isFeatured = mod.is_featured;

            return `
                <div class="module-card ${isFeatured ? 'featured-flag' : ''}" data-category="${mod.category_name}" data-id="${mod.id}">
                    <div class="card-emoji">${mod.icon || '📈'}</div>
                    <div class="card-content">
                        <div class="card-tag ${isFeatured ? 'featured' : levelClass}">${isFeatured ? '⭐ FEATURED' : levelLabel}</div>
                        <h4 class="card-name">${mod.title}</h4>
                        <p class="card-desc">${mod.description}</p>
                    </div>
                    <div class="card-footer">
                        <span class="card-category">${mod.category_name}</span>
                        <button class="card-btn" aria-label="View ${mod.title}" data-module-id="${mod.id}">→</button>
                    </div>
                </div>
            `;
        }).join('');

        grid.querySelectorAll('.card-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const moduleId = btn.dataset.moduleId;
                openModuleDetail(moduleId);
            });
        });

        applyScrollReveal();
    }

    function bindFilterButtons() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filter = btn.dataset.filter;
                const filtered = allModules.filter(m => m.category_name === filter);
                renderModules(filtered);
            });
        });
    }

    // ============================================
    // MODULE DETAIL MODAL
    // ============================================
    const moduleModal = document.getElementById('module-modal');
    const moduleModalClose = document.getElementById('module-modal-close');
    const moduleModalBody = document.getElementById('module-modal-body');

    function openModuleDetail(moduleId) {
        const mod = allModules.find(m => String(m.id) === String(moduleId));
        if (!mod) return;

        const levelColors = {
            beginner: 'background:rgba(0,255,136,0.15);color:#00ff88;',
            intermediate: 'background:rgba(0,206,209,0.15);color:#00ced1;',
            advanced: 'background:rgba(212,175,55,0.15);color:#d4af37;'
        };
        const levelLabel = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }[mod.level] || 'Beginner';

        moduleModalBody.innerHTML = `
            <div class="modal-module-icon">${mod.icon || '📈'}</div>
            <h3 class="modal-title">${mod.title}</h3>
            <div class="modal-module-meta">
                <span class="modal-meta-tag" style="${levelColors[mod.level] || levelColors.beginner}">${levelLabel}</span>
                <span class="modal-meta-tag" style="background:rgba(255,255,255,0.05);color:var(--text-secondary);">${mod.category_name}</span>
                <span class="modal-meta-tag" style="background:rgba(255,255,255,0.05);color:var(--text-muted);">👁️ ${mod.views || 0} views</span>
            </div>
            <p style="color:var(--text-secondary);line-height:1.8;margin-bottom:16px;">${mod.description}</p>
            <div class="modal-module-content">
                <h4 style="font-family:var(--font-graffiti);color:var(--gold);font-size:0.9rem;margin-bottom:12px;">📖 Konten Materi</h4>
                <div class="module-content-body">${mod.content || 'Konten modul akan segera ditambahkan. Stay tuned!'}</div>
            </div>
        `;

        moduleModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    moduleModalClose.addEventListener('click', () => {
        moduleModal.classList.remove('active');
        document.body.style.overflow = '';
    });

    moduleModal.addEventListener('click', (e) => {
        if (e.target === moduleModal) {
            moduleModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // ============================================
    // TESTIMONIAL SLIDER
    // ============================================
    const track = document.querySelector('.testimonial-track');
    const testiCards = document.querySelectorAll('.testimonial-card');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    const dotsContainer = document.getElementById('slider-dots');
    let currentSlide = 0;
    const totalSlides = testiCards.length;

    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('div');
        dot.classList.add('slider-dot');
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    }
    const dots = document.querySelectorAll('.slider-dot');

    function goToSlide(index) {
        currentSlide = index;
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
        dots.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));
    }

    prevBtn.addEventListener('click', () => goToSlide((currentSlide - 1 + totalSlides) % totalSlides));
    nextBtn.addEventListener('click', () => goToSlide((currentSlide + 1) % totalSlides));

    let autoSlide = setInterval(() => goToSlide((currentSlide + 1) % totalSlides), 5000);
    const slider = document.getElementById('testimonial-slider');
    slider.addEventListener('mouseenter', () => clearInterval(autoSlide));
    slider.addEventListener('mouseleave', () => {
        autoSlide = setInterval(() => goToSlide((currentSlide + 1) % totalSlides), 5000);
    });

    // ============================================
    // SCROLL REVEAL
    // ============================================
    function applyScrollReveal() {
        const revealElements = document.querySelectorAll(
            '.section-header, .about-image, .about-content, .featured-image-wrap, ' +
            '.featured-details, .module-card, .gallery-item, .contact-info, .contact-form-wrap, ' +
            '.feature-item, .ft-feature, .topic-item'
        );
        revealElements.forEach(el => {
            if (!el.classList.contains('reveal')) {
                el.classList.add('reveal');
                revealObserver.observe(el);
            }
        });
    }

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('active'), index * 50);
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    applyScrollReveal();

    // ============================================
    // TOPIC ITEM CLICK
    // ============================================
    const topicItems = document.querySelectorAll('.topic-item');
    topicItems.forEach(item => {
        item.addEventListener('click', () => {
            topicItems.forEach(v => v.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // ============================================
    // CONTACT FORM
    // ============================================
    const contactForm = document.getElementById('contact-form');
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('.btn');
        const originalContent = btn.innerHTML;
        
        // Ambil data dari input form
        const name = document.getElementById('form-name').value;
        const email = document.getElementById('form-email').value;
        const whatsapp = document.getElementById('form-phone').value;
        const subject = document.getElementById('form-subject').value;
        const message = document.getElementById('form-message').value;

        // Ubah tombol menjadi status mengirim
        btn.innerHTML = '<span>Mengirim...</span>';
        btn.style.pointerEvents = 'none';

        // Kirim request ke FormSubmit AJAX endpoint
        fetch('https://formsubmit.co/ajax/adminsoctfx@gmail.com', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                Nama: name,
                Email: email,
                WhatsApp: whatsapp,
                Topik: subject || 'Lainnya/Tidak memilih',
                Pesan: message
            })
        })
        .then(response => {
            if (response.ok) {
                btn.innerHTML = '<span>✓ Terkirim!</span>';
                btn.style.background = 'linear-gradient(135deg, var(--gold), var(--gold-dark))';
                contactForm.reset();
            } else {
                throw new Error('Gagal mengirim pesan');
            }
        })
        .catch(err => {
            console.error('Error:', err);
            btn.innerHTML = '<span>✕ Gagal Mengirim!</span>';
            btn.style.background = 'linear-gradient(135deg, #ff4d4d, #cc0000)';
        })
        .finally(() => {
            setTimeout(() => {
                btn.innerHTML = originalContent;
                btn.style.background = '';
                btn.style.pointerEvents = '';
            }, 3000);
        });
    });

    // ============================================
    // SPRAY PAINT CANVAS
    // ============================================
    const canvas = document.getElementById('spray-canvas');
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const particles = [];
    const colors = ['rgba(0,255,136,0.06)', 'rgba(212,175,55,0.05)', 'rgba(0,206,209,0.04)'];

    for (let i = 0; i < 25; i++) {
        particles.push({
            x: Math.random() * canvas.width, y: Math.random() * canvas.height,
            size: Math.random() * 80 + 30, color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, life: 1, decay: 0
        });
    }

    function drawParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p, i) => {
            ctx.beginPath();
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            g.addColorStop(0, p.color); g.addColorStop(1, 'transparent');
            ctx.fillStyle = g;
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            if (p.decay > 0) { p.life -= p.decay; if (p.life <= 0) particles.splice(i, 1); }
        });
        requestAnimationFrame(drawParticles);
    }
    drawParticles();

    let lastSpray = 0;
    document.addEventListener('mousemove', (e) => {
        const now = Date.now();
        if (now - lastSpray < 100) return;
        lastSpray = now;
        if (particles.length < 60) {
            particles.push({
                x: e.clientX, y: e.clientY,
                size: Math.random() * 40 + 15, color: colors[Math.floor(Math.random() * colors.length)],
                vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5, life: 1, decay: 0.005
            });
        }
    });

    // ============================================
    // TRADING INDICATORS ANIMATION (combined panel)
    // ============================================
    function initIndicators() {

        // Helper: generate jagged/volatile data (like real charts)
        function generateVolatileData(length, min, max, volatility, smoothWindow) {
            const raw = [];
            let val = min + Math.random() * (max - min);
            for (let i = 0; i < length; i++) {
                val += (Math.random() - 0.5) * volatility;
                // Occasional sharp spikes
                if (Math.random() < 0.08) val += (Math.random() - 0.5) * volatility * 3;
                val = Math.max(min, Math.min(max, val));
                raw.push(val);
            }
            if (smoothWindow <= 0) return raw;
            const smoothed = [];
            for (let i = 0; i < raw.length; i++) {
                let sum = 0, count = 0;
                for (let j = Math.max(0, i - smoothWindow); j <= Math.min(raw.length - 1, i + smoothWindow); j++) {
                    sum += raw[j]; count++;
                }
                smoothed.push(sum / count);
            }
            return smoothed;
        }

        const canvas = document.getElementById('canvas-indicators');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        // Generate data — volatile, jagged lines like real trading charts
        const dataLen = 300;
        // RSI: very jagged, wide swings
        const rsiData = generateVolatileData(dataLen, 5, 95, 14, 1);
        // MACD: big dramatic curves
        const macdData = generateVolatileData(dataLen, -20, 20, 6, 2);
        // MACD signal: smoother but still strong
        const signalData = generateVolatileData(dataLen, -12, 12, 3, 3);
        // MA line: gentle, relatively flat
        const maData = generateVolatileData(dataLen, 44, 56, 0.6, 4);

        let offset = 0;

        // Update header values
        const hdrVals = {
            macd1: document.querySelector('.macd-val:nth-child(2)'),
            macd2: document.querySelector('.macd-val:nth-child(3)'),
            rsi: document.querySelector('.rsi-val'),
            ma: document.querySelector('.ma-val')
        };

        function draw() {
            const rect = canvas.parentElement.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const w = rect.width;
            const h = rect.height;

            ctx.clearRect(0, 0, w, h);

            // ---- Layout: match reference image ----
            // The entire area represents a combined scale:
            //   Top area:    "sell" zone, level 90.00
            //   Center-top:  level 50.00
            //   Center:      level 0.0000 (MACD zero line)
            //   Lower:       level 10.00
            //   Bottom:      "buy" zone
            //
            // Map: 90 → top, 50 → ~35% from top, 0 → ~60% from top, 10 → ~80% from top

            const padTop = 12;
            const padBot = 4;
            const chartH = h - padTop - padBot;

            // Define Y positions for key levels (matching reference image proportions)
            const level90_y = padTop + chartH * 0.05;
            const level50_y = padTop + chartH * 0.35;
            const level0_y = padTop + chartH * 0.62;
            const level10_y = padTop + chartH * 0.85;

            // Helper: RSI value (0-100) → Y
            function rsiToY(val) {
                // Map 90→level90_y, 10→level10_y (linearly)
                return level90_y + (90 - val) / (90 - 10) * (level10_y - level90_y);
            }

            // Helper: MACD value → Y (centered at level0_y)
            // Range of ~-15 to 15 maps to about level50_y to bottom
            function macdToY(val) {
                const macdRange = 20;
                return level0_y - (val / macdRange) * (level0_y - level90_y) * 0.55;
            }

            // ---- Dotted horizontal level lines — 100% width ----
            ctx.setLineDash([4, 5]);
            ctx.lineWidth = 0.6;

            // Level 90.00
            ctx.strokeStyle = 'rgba(255,255,255,0.18)';
            ctx.beginPath(); ctx.moveTo(0, level90_y); ctx.lineTo(w, level90_y); ctx.stroke();

            // Level 50.00
            ctx.strokeStyle = 'rgba(255,255,255,0.12)';
            ctx.beginPath(); ctx.moveTo(0, level50_y); ctx.lineTo(w, level50_y); ctx.stroke();

            // Level 0.0000 (MACD zero line — slightly stronger)
            ctx.strokeStyle = 'rgba(255,255,255,0.18)';
            ctx.beginPath(); ctx.moveTo(0, level0_y); ctx.lineTo(w, level0_y); ctx.stroke();

            // Level 10.00
            ctx.strokeStyle = 'rgba(255,255,255,0.18)';
            ctx.beginPath(); ctx.moveTo(0, level10_y); ctx.lineTo(w, level10_y); ctx.stroke();

            ctx.setLineDash([]);

            // ---- Level labels on the right side — 100% width ----
            ctx.font = '10px Inter, sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.textAlign = 'right';
            ctx.fillText('90.00', w - 6, level90_y + 4);
            ctx.fillText('50.00', w - 6, level50_y + 4);
            ctx.fillText('0.0000', w - 6, level0_y + 4);
            ctx.fillText('10.00', w - 6, level10_y + 4);

            // Bottom right: animated negative value
            const bottomVal = macdData[(Math.floor(offset) + 100) % dataLen];
            ctx.fillText(bottomVal.toFixed(4), w - 6, padTop + chartH - 2);

            // ---- "sell" / "buy" labels ----
            ctx.font = '10px Inter, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = 'rgba(255,71,87,0.6)';
            ctx.fillText('sell', 6, level90_y - 2);

            // ---- Data lines area: starts from left, spans 75% of width ----
            const lineWidth = w * 0.75;
            const lineStartX = 0;
            const visibleCount = 200;
            const step = lineWidth / visibleCount;

            // ---- MACD Histogram bars ----
            for (let i = 0; i < visibleCount; i++) {
                const mIdx = (Math.floor(offset) + i) % dataLen;
                const sIdx = (Math.floor(offset) + i) % dataLen;
                const diff = macdData[mIdx] - signalData[sIdx];
                const barH = (diff / 20) * (level0_y - level50_y) * 0.7;
                const x = lineStartX + i * step;
                const barWidth = Math.max(1.5, step * 0.6);

                ctx.fillStyle = diff >= 0
                    ? 'rgba(0,229,255,0.3)'
                    : 'rgba(100,100,120,0.35)';
                ctx.fillRect(x - barWidth / 2, level0_y, barWidth, -barH);
            }

            // ---- RSI Line (Cyan, oscillating) ----
            ctx.beginPath();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = '#ffffff';
            ctx.lineJoin = 'miter';
            ctx.lineCap = 'butt';
            ctx.miterLimit = 15;
            for (let i = 0; i < visibleCount; i++) {
                const dataIdx = (Math.floor(offset) + i) % dataLen;
                const val = rsiData[dataIdx];
                const x = lineStartX + i * step;
                const y = rsiToY(val);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();

            // ---- MACD/Signal Line (Red) ----
            ctx.beginPath();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = '#ffffff';
            ctx.lineJoin = 'miter';
            ctx.lineCap = 'butt';
            ctx.miterLimit = 15;
            for (let i = 0; i < visibleCount; i++) {
                const dataIdx = (Math.floor(offset) + i) % dataLen;
                const val = macdData[dataIdx];
                const x = lineStartX + i * step;
                const y = rsiToY(50 + val * 2.5);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();

            // ---- MA Line (blue, relatively flat around 50 level) ----
            ctx.beginPath();
            ctx.lineWidth = 1.0;
            ctx.strokeStyle = 'rgba(255,255,255,0.8)';
            ctx.lineJoin = 'miter';
            ctx.lineCap = 'butt';
            for (let i = 0; i < visibleCount; i++) {
                const dataIdx = (Math.floor(offset) + i) % dataLen;
                const val = maData[dataIdx];
                const x = lineStartX + i * step;
                const y = rsiToY(val);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();

            // ---- Update header values ----
            const currentIdx = Math.floor(offset) % dataLen;
            if (hdrVals.macd1) hdrVals.macd1.textContent = macdData[currentIdx].toFixed(4);
            if (hdrVals.macd2) hdrVals.macd2.textContent = signalData[currentIdx].toFixed(4);
            if (hdrVals.rsi) hdrVals.rsi.textContent = rsiData[currentIdx].toFixed(2);
            if (hdrVals.ma) hdrVals.ma.textContent = (4786 + maData[currentIdx] * 0.5).toFixed(4);

            offset += 0.12;
            requestAnimationFrame(draw);
        }

        draw();
    }

    // Initialize indicators
    initIndicators();

    // ============================================
    // INIT — Load data from static embedded data
    // ============================================
    loadCategories();
    loadModules();

});
