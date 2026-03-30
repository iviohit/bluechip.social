// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", () => {
    
    // 1. Initialize GSAP and ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // --- Lenis smooth scroll (mobile/touch only — desktop uses native scroll) ---
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (typeof Lenis !== 'undefined' && isTouchDevice) {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothTouch: true,
            touchMultiplier: 1.8,
        });
        // Connect Lenis to GSAP ScrollTrigger
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
    }

    // Hero Custom Load Animation
    const heroTitle = document.getElementById('hero-title');
    const heroReally = document.getElementById('hero-really');
    
    if (heroTitle) {
        // Blur-fade in for cinematic premium feel
        gsap.fromTo(heroTitle, 
            { opacity: 0, filter: "blur(12px)", y: 30 },
            { opacity: 1, filter: "blur(0px)", y: 0, duration: 1.8, delay: 0.3, ease: "expo.out" }
        );
        
        // Draw the rough notation on 'really.' slightly after it lands
        if (heroReally && typeof window.RoughNotation !== "undefined") {
            const heroAnnotate = window.RoughNotation.annotate(heroReally, {
                type: 'circle',
                color: '#3b82f6',
                strokeWidth: 3,
                animationDuration: 1000,
                iterations: 2
            });
            setTimeout(() => {
                heroAnnotate.show();
            }, 1500);
        }
    }

    // Initial styling setup for GSAP
    gsap.set(".reveal-text", { autoAlpha: 0, y: 40 });

    // Iterate through each reveal-text element and apply animation
    const elements = document.querySelectorAll(".reveal-text");
    elements.forEach((el) => {
        gsap.to(el, {
            scrollTrigger: {
                trigger: el,
                start: "top 85%", // Trigger animation when element is 85% down the viewport
                end: "bottom 20%", // Complete when 20% from top
                toggleActions: "play reverse play reverse", // Animates slightly backwards when scrolling up
                // toggleActions: "play none none reverse" // Better to keep it playing forward on way down, fading out on way up
            },
            autoAlpha: 1, // Opacity to 1 and visibility to visible
            y: 0, // Translate to original position
            duration: 1.2,
            ease: "expo.out", // Visceral inert deceleration
        });
    });

    // --- 3D scroll-linked perspective tilts ---
    // Desktop: rotateX flip-up as sections scroll into view
    if (window.matchMedia('(min-width: 768px)').matches) {
        document.querySelectorAll('.story-text').forEach((el) => {
            gsap.fromTo(el,
                { rotateX: 7, transformPerspective: 900, transformOrigin: 'bottom center', opacity: 0.6 },
                {
                    rotateX: 0, opacity: 1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 88%',
                        end: 'top 35%',
                        scrub: 1.2,
                    }
                }
            );
        });
    } else {
        // Mobile: subtle scale + upward drift scrubbed on scroll
        document.querySelectorAll('.story-text').forEach((el) => {
            gsap.fromTo(el,
                { scale: 0.96, y: 18, transformPerspective: 600 },
                {
                    scale: 1, y: 0,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 90%',
                        end: 'top 55%',
                        scrub: 1,
                    }
                }
            );
        });
    }

    // Animate form wrapper smoothly as well
    gsap.set(".form-wrapper", { autoAlpha: 0, scale: 0.95, y: 30 });
    gsap.to(".form-wrapper", {
        scrollTrigger: {
            trigger: ".form-wrapper",
            start: "top 80%",
        },
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 1.5,
        ease: "expo.out"
    });

    // 2. Custom Animated Cursor & Fluid Glow Background
    const cursorDot = document.querySelector(".cursor-dot");
    const glowSpotlight = document.querySelector(".glow-spotlight");

    // Only configure cursor if elements exist (e.g., not strictly on mobile touch devices)
    if (cursorDot && window.matchMedia("(pointer: fine)").matches) {
        
        // Show the glow spot on load
        document.body.classList.add("loaded");
        
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        
        // Use GSAP quickTo for smooth high-perf tracking
        const xTo = gsap.quickTo(cursorDot, "x", {duration: 0.15, ease: "expo.out"});
        const yTo = gsap.quickTo(cursorDot, "y", {duration: 0.15, ease: "expo.out"});
        
        const spotX = gsap.quickTo(glowSpotlight, "x", {duration: 0.6, ease: "expo.out"});
        const spotY = gsap.quickTo(glowSpotlight, "y", {duration: 0.6, ease: "expo.out"});

        // Footer Flashlight References
        const footerContainers = document.querySelectorAll("#dynamic-footer");
        const footerReveals = document.querySelectorAll("#footer-reveal");

        window.addEventListener("mousemove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Move cursor directly
            xTo(mouseX);
            yTo(mouseY);
            
            // Move fluid background glow smoothly tracking mouse
            spotX(mouseX);
            spotY(mouseY);

            // Move the footer color reveal mask
            footerContainers.forEach((container, i) => {
                const reveal = footerReveals[i];
                if (reveal) {
                    const rect = container.getBoundingClientRect();
                    // Performance check: only move mask if within the bounding box
                    if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;
                        reveal.style.clipPath = `circle(150px at ${x}px ${y}px)`;
                    }
                }
            });
        });

        // Toggle mask opacity
        footerContainers.forEach((container, i) => {
            const reveal = footerReveals[i];
            const logo = document.querySelectorAll("#footer-logo-container")[i];
            if(reveal && logo) {
                logo.addEventListener("mouseenter", () => {
                    reveal.style.opacity = "1";
                });
                logo.addEventListener("mouseleave", () => {
                    reveal.style.opacity = "0";
                });
            }
        });

        // Add interactive hover states for the cursor
        const interactives = document.querySelectorAll("input, button, a, img");
        interactives.forEach((el) => {
            el.addEventListener("mouseenter", () => {
                document.body.classList.add("cursor-hover");
            });
            el.addEventListener("mouseleave", () => {
                document.body.classList.remove("cursor-hover");
            });
        });
    }

    // 3. Parallax Background & Complex SVG Reveals
    
    // Parallax background scroll effect
    const parallaxBg = document.getElementById('parallax-bg');
    if (parallaxBg) {
        gsap.to(parallaxBg, {
            y: "-30vh", // Shift up smoothly over full page height
            ease: "none",
            scrollTrigger: {
                trigger: document.body,
                start: "top top",
                end: "bottom bottom",
                scrub: 1.5 // Creates that premium fluid catch-up lag
            }
        });
    }

    // Complex SVG Reveal Pop-ins
    const svgComplex = document.querySelectorAll(".svg-complex");
    svgComplex.forEach((container) => {
        gsap.fromTo(container, 
            { autoAlpha: 0, scale: 0.9, y: 20 },
            {
                scrollTrigger: {
                    trigger: container,
                    start: "top 85%",
                },
                autoAlpha: 1,
                scale: 1,
                y: 0,
                duration: 1.5,
                ease: "expo.out"
            }
        );
    });

    // 4. Rough Notation Text Emphasis
    const roughTargets = document.querySelectorAll(".rough-target");
    roughTargets.forEach((target) => {
        const type = target.getAttribute("data-type") || "underline";
        const color = target.getAttribute("data-color") || "#6366f1";
        const strokeWidth = parseInt(target.getAttribute("data-stroke-width")) || 2;
        const multiline = target.getAttribute("data-multiline") === "true";
        
        // Ensure RoughNotation is loaded
        if (typeof window.RoughNotation !== "undefined") {
            const annotation = window.RoughNotation.annotate(target, {
                type: type,
                color: color,
                strokeWidth: strokeWidth,
                multiline: multiline,
                padding: [2, 4], // Padding to ensure the doodle isn't too tight
                animationDuration: 1200
            });

            // Trigger the annotation drawing when this specific span enters the viewport
            ScrollTrigger.create({
                trigger: target,
                start: "top 80%",
                onEnter: () => annotation.show(),
                onLeaveBack: () => annotation.hide() // Un-draws so it can be re-drawn smoothly!
            });
        }
    });

    // 5. Smooth Billions Stretching Typography
    const stretchContainer = document.querySelector("#stretch-container");
    const stretchO = document.querySelector("#stretch-o");

    if (stretchContainer && stretchO) {
        // Build array of exactly 9 "o"s max
        const oArray = [];
        for(let i = 0; i <= 8; i++) oArray.push("o".repeat(i + 1));
        
        ScrollTrigger.create({
            trigger: stretchContainer,
            start: "top 75%", 
            end: "bottom 30%",
            scrub: 1.2, // 1.2 seconds of smoothing catch-up lag makes it feel incredibly premium
            onUpdate: (self) => {
                // Map scroll progress tightly to the array matching the exact 0's of a billion
                const index = Math.min(8, Math.max(0, Math.floor(self.progress * 9)));
                stretchO.innerText = oArray[index];
            }
        });
    }

    // 6. Form Async Submission
    const contactForm = document.querySelector('form[action*="formspree"]');
    const formSuccess = document.getElementById('form-success');

    if (contactForm && formSuccess) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('form-submit-btn');
            const btnLabel = btn ? btn.querySelector('span.relative') : null;

            if (btn) {
                btn.disabled = true;
                if (btnLabel) btnLabel.textContent = 'Sending…';
            }

            try {
                const res = await fetch(contactForm.action, {
                    method: 'POST',
                    body: new FormData(contactForm),
                    headers: { 'Accept': 'application/json' }
                });

                if (res.ok) {
                    // Genuine success — Formspree accepted it
                    gsap.to(contactForm, { autoAlpha: 0, y: -10, duration: 0.4, ease: 'expo.out', onComplete: () => {
                        contactForm.style.display = 'none';
                        formSuccess.classList.remove('hidden');
                        gsap.fromTo(formSuccess, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' });
                    }});
                } else {
                    // Formspree returned an error (e.g. localhost blocked, bad ID)
                    if (btn) btn.disabled = false;
                    if (btnLabel) btnLabel.textContent = 'Submit Request →';
                    alert('Submission failed (code ' + res.status + '). If testing on localhost, Formspree requires a live domain. Deploy the site first.');
                }
            } catch (err) {
                // Network error
                if (btn) btn.disabled = false;
                if (btnLabel) btnLabel.textContent = 'Submit Request →';
                alert('Network error. Please check your connection and try again.');
            }
        });
    }

});

// 7. Mobile Touch-Reactive Particle System (mobile only — zero desktop cost)
if (window.innerWidth < 768) {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;z-index:1;pointer-events:none;';
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    });

    const PARTICLE_COUNT = 150;
    let touchX = -9999, touchY = -9999, touching = false;

    class Particle {
        constructor() { this.init(true); }
        init(scattered = false) {
            this.x = Math.random() * W;
            this.y = scattered ? Math.random() * H : H + 10;
            this.size = Math.random() * 1.4 + 0.4;
            this.baseVx = (Math.random() - 0.5) * 0.25;
            this.baseVy = -(Math.random() * 0.35 + 0.1);
            this.vx = this.baseVx;
            this.vy = this.baseVy;
            this.opacity = Math.random() * 0.42 + 0.13;
            this.color = Math.random() > 0.82 ? '79,70,229' : '255,255,255';
        }
        update() {
            if (touching) {
                const dx = this.x - touchX;
                const dy = this.y - touchY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 180 && dist > 0) {
                    const force = (180 - dist) / 180;
                    this.vx += (dx / dist) * force * 3.5;
                    this.vy += (dy / dist) * force * 3.5;
                }
            }
            // Ease back to drift velocity
            this.vx += (this.baseVx - this.vx) * 0.04;
            this.vy += (this.baseVy - this.vy) * 0.04;
            this.x += this.vx;
            this.y += this.vy;
            if (this.y < -12) this.init(false);
            if (this.x < -12) this.x = W + 12;
            if (this.x > W + 12) this.x = -12;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color},${this.opacity})`;
            ctx.fill();
        }
    }

    const particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());

    document.addEventListener('touchmove', (e) => {
        touchX = e.touches[0].clientX;
        touchY = e.touches[0].clientY;
        touching = true;
    }, { passive: true });

    document.addEventListener('touchend', () => { touching = false; });

    document.addEventListener('touchstart', (e) => {
        touchX = e.touches[0].clientX;
        touchY = e.touches[0].clientY;
        touching = true;
        // Burst 18 particles outward from tap point
        for (let i = 0; i < 18; i++) {
            const angle = (Math.PI * 2 / 18) * i;
            const p = particles[Math.floor(Math.random() * particles.length)];
            p.x = touchX + Math.cos(angle) * 8;
            p.y = touchY + Math.sin(angle) * 8;
            p.vx = Math.cos(angle) * 5;
            p.vy = Math.sin(angle) * 5;
        }
    }, { passive: true });

    (function loop() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(loop);
    })();
}
