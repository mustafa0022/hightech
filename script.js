document.addEventListener('DOMContentLoaded', () => {

    // --- Network Particles Background ---
    const canvas = document.getElementById('networkCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.radius = Math.random() * 2 + 1;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
                if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(0, 210, 255, 0.5)';
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            let numParticles = Math.floor((canvas.width * canvas.height) / 15000);
            for (let i = 0; i < numParticles; i++) {
                particles.push(new Particle());
            }
        }
        initParticles();

        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();

                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 100) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(0, 210, 255, ${1 - distance / 100})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animateParticles);
        }
        animateParticles();
    }

    // --- Cursor Tracking Animation ---
    const cursorGlow = document.getElementById('cursorGlow');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let glowX = mouseX;
    let glowY = mouseY;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animateGlow() {
        if (cursorGlow) {
            // Smoothly interpolate towards mouse position
            glowX += (mouseX - glowX) * 0.08;
            glowY += (mouseY - glowY) * 0.08;
            cursorGlow.style.left = `${glowX}px`;
            cursorGlow.style.top = `${glowY}px`;
            requestAnimationFrame(animateGlow);
        }
    }
    animateGlow();

    // Click effect for cursor glow
    document.addEventListener('mousedown', () => {
        if (cursorGlow) cursorGlow.style.transform = 'translate(-50%, -50%) scale(0.8)';
    });
    document.addEventListener('mouseup', () => {
        if (cursorGlow) cursorGlow.style.transform = 'translate(-50%, -50%) scale(1)';
    });

    // --- Navigation Scroll Effect ---
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- Scroll Reveal Animation ---
    const revealElements = document.querySelectorAll('.reveal');
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // --- Services Carousel Auto-Scroll & Manual Navigation ---
    const servicesTrack = document.getElementById('servicesTrack');
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');

    if (servicesTrack) {
        let isTransitioning = false;

        function moveSliderNext() {
            if (isTransitioning) return;
            isTransitioning = true;

            const card = servicesTrack.querySelector('.service-card');
            const gap = parseFloat(window.getComputedStyle(servicesTrack).gap) || 32;
            const moveDistance = card.offsetWidth + gap;

            servicesTrack.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
            servicesTrack.style.transform = `translateX(-${moveDistance}px)`;

            setTimeout(() => {
                servicesTrack.style.transition = 'none';
                servicesTrack.appendChild(servicesTrack.firstElementChild);
                servicesTrack.style.transform = 'translateX(0)';
                isTransitioning = false;
            }, 600);
        }

        function moveSliderPrev() {
            if (isTransitioning) return;
            isTransitioning = true;

            const card = servicesTrack.querySelector('.service-card');
            const gap = parseFloat(window.getComputedStyle(servicesTrack).gap) || 32;
            const moveDistance = card.offsetWidth + gap;

            // Move last element to the front silently, and translate backwards safely
            servicesTrack.style.transition = 'none';
            servicesTrack.insertBefore(servicesTrack.lastElementChild, servicesTrack.firstElementChild);
            servicesTrack.style.transform = `translateX(-${moveDistance}px)`;

            // Force reflow and animate smoothly into view
            void servicesTrack.offsetWidth;

            servicesTrack.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
            servicesTrack.style.transform = 'translateX(0)';

            setTimeout(() => {
                isTransitioning = false;
            }, 600);
        }

        let carouselTimer = setInterval(moveSliderNext, 3000);

        function resetTimer() {
            clearInterval(carouselTimer);
            carouselTimer = setInterval(moveSliderNext, 3000);
        }

        // Button Event Listeners
        if (btnNext) btnNext.addEventListener('click', () => { moveSliderNext(); resetTimer(); });
        if (btnPrev) btnPrev.addEventListener('click', () => { moveSliderPrev(); resetTimer(); });

        servicesTrack.addEventListener('mouseenter', () => clearInterval(carouselTimer));
        servicesTrack.addEventListener('mouseleave', () => { resetTimer(); });
    }

    // --- Cost Estimator Logic ---
    const serviceTypeSelect = document.getElementById('serviceType');
    const complexitySlider = document.getElementById('complexity');
    const timelineSlider = document.getElementById('timeline');
    const featuresSlider = document.getElementById('features');

    const complexityLabel = document.getElementById('complexityLabel');
    const timelineLabel = document.getElementById('timelineLabel');
    const featuresLabel = document.getElementById('featuresLabel');
    const totalCostDisplay = document.getElementById('totalCost');

    // Mappings for labels
    const complexityMap = { "1": "Basic", "2": "Medium", "3": "Complex", "4": "Enterprise" };
    const timelineMap = { "1": "Relaxed", "2": "Standard", "3": "Urgent" };

    // Base rate constant
    const BASE_RATE = 2000;

    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(amount);
    }

    function calculateCost() {
        // Get values
        const serviceMultiplier = parseFloat(serviceTypeSelect.value);
        const complexityRaw = parseInt(complexitySlider.value);
        const timelineRaw = parseInt(timelineSlider.value);
        const featuresCount = parseInt(featuresSlider.value);

        // Update Labels (UI sync)
        complexityLabel.textContent = complexityMap[complexityRaw];
        timelineLabel.textContent = timelineMap[timelineRaw];
        featuresLabel.textContent = featuresCount;

        // Custom Logic for Cost calculation
        // Feature cost scales with complexity
        const featureCost = featuresCount * 500 * (1 + (complexityRaw * 0.2));

        // Base complexity multiplier
        const complexityMultiplier = 1 + (complexityRaw - 1) * 0.5; // 1x, 1.5x, 2.0x

        // Timeline urgency premium
        let timelinePremium = 1.0;
        if (timelineRaw === 3) timelinePremium = 1.3; // 30% premium for urgent
        if (timelineRaw === 1) timelinePremium = 0.9; // 10% discount for relaxed

        // Calculation
        const rawLowerBound = (BASE_RATE * serviceMultiplier * complexityMultiplier + featureCost) * timelinePremium;

        // Apply a +- 15% range for estimation
        const lowerBound = Math.floor(rawLowerBound * 0.85);
        const upperBound = Math.ceil(rawLowerBound * 1.15);

        // Animate count update (simple replace for now)
        totalCostDisplay.textContent = `${formatCurrency(lowerBound)} - ${formatCurrency(upperBound)}`;
    }

    // Attach Event Listeners
    serviceTypeSelect.addEventListener('change', calculateCost);
    complexitySlider.addEventListener('input', calculateCost);
    timelineSlider.addEventListener('input', calculateCost);
    featuresSlider.addEventListener('input', calculateCost);

    // Initial calculation to set the default values
    calculateCost();

    // Custom slider fill color effect (Dynamic gradients)
    const sliders = document.querySelectorAll('input[type="range"]');
    sliders.forEach(slider => {
        slider.addEventListener('input', (e) => {
            const min = e.target.min || 0;
            const max = e.target.max || 100;
            const val = e.target.value;
            const percentage = ((val - min) * 100) / (max - min);

            // Generate the dynamic gradient based on whether it is the primary (blue) or purple slider
            const isPurple = e.target.classList.contains('custom-slider-purple');
            const color = isPurple ? 'var(--accent-purple)' : 'var(--primary)';

            e.target.style.background = `linear-gradient(to right, ${color} 0%, ${color} ${percentage}%, rgba(255, 255, 255, 0.1) ${percentage}%, rgba(255, 255, 255, 0.1) 100%)`;
        });

        // Trigger event initially to set the background
        slider.dispatchEvent(new Event('input'));
    });
});
