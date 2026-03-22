document.addEventListener('DOMContentLoaded', () => {

    /* --- CANVAS UNIVERSE --- */
    const canvas = document.getElementById('universe');
    const ctx = canvas.getContext('2d');
    let width, height;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    let mouse = { x: -1000, y: -1000 };
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseout', () => { mouse.x = -1000; mouse.y = -1000; });

    // Procedural Stars
    const NUM_STARS = 400;
    const stars = [];
    let hyperdriveMode = false;

    for (let i = 0; i < NUM_STARS; i++) {
        stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 1.5 + 0.5,
            vx: (Math.random() - 0.5) * 0.1,
            vy: (Math.random() - 0.5) * 0.1,
            baseAlpha: Math.random() * 0.5 + 0.1,
            color: Math.random() > 0.8 ? '#cdbdff' : (Math.random() > 0.5 ? '#8dcdff' : '#ffffff')
        });
    }

    // Capture scroll for parallax effect vertically
    let lastScrollY = window.scrollY;
    window.addEventListener('scroll', () => {
        let dy = window.scrollY - lastScrollY;
        lastScrollY = window.scrollY;
        
        // Displace stars counter to the scroll direction for an intense depth illusion
        stars.forEach(star => {
            star.y -= dy * 0.5; // Parallax Factor
            if (star.y < 0) star.y += height;
            if (star.y > height) star.y -= height;
        });
    });

    function drawUniverse() {
        // Clear background with trails support during hyperdrive
        ctx.fillStyle = hyperdriveMode ? 'rgba(11, 11, 16, 0.2)' : '#0b0b10';
        ctx.fillRect(0, 0, width, height);

        stars.forEach(star => {
            if (hyperdriveMode) {
                let dx = star.x - width / 2;
                let dy = star.y - height / 2;
                let dist = Math.hypot(dx, dy) || 1;
                star.x += (dx / dist) * 15;
                star.y += (dy / dist) * 15;
                
                if (star.x < 0 || star.x > width || star.y < 0 || star.y > height) {
                    star.x = width / 2 + (Math.random() - 0.5) * 20;
                    star.y = height / 2 + (Math.random() - 0.5) * 20;
                }
            } else {
                star.x += star.vx;
                star.y += star.vy;
                if (star.x < 0) star.x = width; 
                if (star.x > width) star.x = 0;
                if (star.y < 0) star.y = height; 
                if (star.y > height) star.y = 0;
            }

            let alpha = star.baseAlpha;
            let radius = star.r;

            const distToMouse = Math.hypot(star.x - mouse.x, star.y - mouse.y);
            if (distToMouse < 200) {
                const glow = 1 - (distToMouse / 200);
                alpha += glow * 0.8;
                radius += glow * 2.5;

                ctx.beginPath();
                ctx.moveTo(star.x, Math.max(star.y - 2, 0));
                ctx.lineTo(mouse.x, mouse.y);
                ctx.strokeStyle = `rgba(205, 189, 255, ${glow * 0.25})`;
                ctx.stroke();
            }

            ctx.beginPath();
            ctx.arc(star.x, star.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = star.color;
            ctx.globalAlpha = Math.min(alpha, 1);
            ctx.fill();
            
            if (distToMouse < 100) {
                ctx.beginPath();
                ctx.arc(star.x, star.y, radius + 1, 0, Math.PI * 2);
                ctx.fillStyle = '#e9c400';
                ctx.globalAlpha = Math.min(alpha * 0.6, 1);
                ctx.fill();
            }
        });
        
        ctx.globalAlpha = 1; 
        requestAnimationFrame(drawUniverse);
    }
    drawUniverse();


    /* --- PURE CODE SVG GENERATOR --- */
    function createSunflowerSVG() {
        const uniqueId = 'sunGlow-' + Math.random().toString(36).substr(2, 9);
        let svg = `<svg class="sunflower-container" width="55" height="55" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="overflow: visible;">`;
        svg += `<defs>
            <radialGradient id="${uniqueId}" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="rgba(233,196,0,0.8)" />
                <stop offset="100%" stop-color="rgba(233,196,0,0)" />
            </radialGradient>
        </defs>`;
        // Outer glow
        svg += `<circle cx="50" cy="50" r="45" fill="url(#${uniqueId})"/>`;
        
        // Geometric Petals - Pushed outward to radius 26 so they emerge from the dark center
        for (let i = 0; i < 16; i++) {
            let angle = (i * 22.5) * Math.PI / 180;
            let x = 50 + Math.cos(angle) * 26;
            let y = 50 + Math.sin(angle) * 26;
            let rot = i * 22.5;
            svg += `<ellipse cx="${x}" cy="${y}" rx="15" ry="4.5" fill="#e9c400" transform="rotate(${rot} ${x} ${y})"/>`;
        }
        
        // Inner Dark Core
        svg += `<circle cx="50" cy="50" r="14" fill="#221b00" stroke="#7a6700" stroke-width="2"/>`;
        
        // Fibonacci-like random seeds
        for(let i=0; i<35; i++) {
            let r = Math.random() * 11;
            let a = Math.random() * Math.PI * 2;
            svg += `<circle cx="${50 + Math.cos(a)*r}" cy="${50 + Math.sin(a)*r}" r="0.8" fill="#c9a900"/>`;
        }
        svg += `</svg>`;
        return svg;
    }

    /* --- ORBIT SYSTEM LOGIC --- */
    const WORDS = ["Sempiterno", "Etereo", "Resplandor", "Serendipia", "Admiración", "Fulgor", "Sinergia", "Inmarcesible", "Luminiscencia", "Ternura", "Alba", "Nefelibata", "Calidez", "Melifluo", "Infinito" ];
    const container = document.getElementById('orbits-container');
    
    const RINGS = [
        { r: 180, count: 5, speed: 0.003 },
        { r: 290, count: 7, speed: -0.002 },
        { r: 400, count: 9, speed: 0.0015 }
    ];

    let orbitalElements = [];
    
    // Prepare exact pool: 15 words + EXACT calculation of remaining spots for Sunflowers
    let totalSpots = RINGS.reduce((sum, ring) => sum + ring.count, 0); // 21 total spots
    let itemPool = [...WORDS];
    let sunflowerSpots = totalSpots - WORDS.length; // 6 spots
    for(let i=0; i<sunflowerSpots; i++) {
        itemPool.push('SUNFLOWER_SVG');
    }
    // Shuffle the items for pseudo-random yet perfect distribution
    itemPool.sort(() => Math.random() - 0.5);

    RINGS.forEach(ring => {
        const ringDiv = document.createElement('div');
        ringDiv.className = 'orbit-ring';
        ringDiv.style.width = `${ring.r * 2}px`;
        ringDiv.style.height = `${ring.r * 2}px`;
        container.appendChild(ringDiv);

        for (let i = 0; i < ring.count; i++) {
            const itemType = itemPool.pop();
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'orbit-item';

            let isHovered = false;
            itemDiv.addEventListener('mouseenter', () => isHovered = true);
            itemDiv.addEventListener('mouseleave', () => isHovered = false);

            if (itemType === 'SUNFLOWER_SVG') {
                // Restore purely-generated Math SVG sunflowers
                itemDiv.innerHTML = createSunflowerSVG();
            } else {
                // Ensure all our words appear untouched
                const span = document.createElement('div');
                span.className = 'orbit-word';
                span.innerText = itemType;
                itemDiv.appendChild(span);
            }
            
            container.appendChild(itemDiv);

            orbitalElements.push({
                el: itemDiv,
                radius: ring.r,
                angle: (i / ring.count) * Math.PI * 2,
                baseSpeed: ring.speed,
                currentSpeed: ring.speed,
                getIsHovered: () => isHovered
            });
        }
    });

    function animateOrbits() {
        orbitalElements.forEach(item => {
            if (!item.getIsHovered()) {
                item.angle += item.currentSpeed;
            }

            const x = Math.cos(item.angle) * item.radius;
            const y = Math.sin(item.angle) * item.radius;
            
            item.el.style.transform = `translate(${x}px, ${y}px)`;
        });
        requestAnimationFrame(animateOrbits);
    }
    animateOrbits();

    /* --- BUTTON CONTROLS AND INTERACTIVITY --- */
    const btnExplore = document.getElementById('btn-explore');
    const btnShine = document.getElementById('btn-shine');
    
    let exploreTimeout;
    
    if (btnExplore) {
        btnExplore.addEventListener('click', () => {
            hyperdriveMode = true;
            document.body.classList.add('hyperdrive');
            orbitalElements.forEach(o => o.currentSpeed = o.baseSpeed * 8); 
            
            clearTimeout(exploreTimeout);
            exploreTimeout = setTimeout(() => {
                hyperdriveMode = false;
                document.body.classList.remove('hyperdrive');
                orbitalElements.forEach(o => o.currentSpeed = o.baseSpeed); 
            }, 3000); 
        });
    }

    if (btnShine) {
        btnShine.addEventListener('click', () => {
            document.body.classList.toggle('supernova');
            
            if (document.body.classList.contains('supernova')) {
                btnShine.innerText = "Apagar Centro";
                btnShine.style.background = "var(--tertiary)";
                btnShine.style.color = "#000";
            } else {
                btnShine.innerText = "Brillar Intensamente";
                btnShine.style.background = "rgba(11,11,16,0.6)";
                btnShine.style.color = "var(--tertiary)";
            }
        });
    }

    /* --- NARRATIVE SCROLL REVEALS (INTERSECTION OBSERVER) --- */
    const reveals = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            // Animación ida y vuelta (Fade In y Fade Out)
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            } else {
                entry.target.classList.remove('active');
            }
        });
    }, {
        threshold: 0.1, 
        // Solo activará "active" cuando esté dentro de la franja central-inferior segura 
        // Al subir o bajar fuera de la zona (margen 15%), hará Smooth Fade Out
        rootMargin: "-15% 0px -15% 0px"
    });

    reveals.forEach(reveal => {
        revealObserver.observe(reveal);
    });
});
