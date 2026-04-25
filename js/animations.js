/* ============================================================
   ETHEREAL SPACES — animations.js
   Handles: Lenis smooth scroll, GSAP ScrollTrigger animations,
            Loader, Hero entrance, Parallax, Counters, Marquee
   ============================================================ */

(function () {
    'use strict';

    /* --------------------------------------------------------
       GSAP Plugin Registration
    -------------------------------------------------------- */
    gsap.registerPlugin(ScrollTrigger);

    /* --------------------------------------------------------
       MODULE: Lenis Smooth Scroll
       Integrates with GSAP ScrollTrigger via RAF loop
    -------------------------------------------------------- */
    let lenis;

    function initLenis() {
        lenis = new Lenis({
            duration: 1.4,
            easing: function (t) {
                return 1 - Math.pow(1 - t, 5);
            },
            smoothWheel: true,
            syncTouch: false,
        });

        /* Sync Lenis with GSAP ticker — ensures ScrollTrigger updates */
        gsap.ticker.add(function (time) {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);

        /* Expose globally so Barba can pause/resume it */
        window._lenis = lenis;
    }

    /* --------------------------------------------------------
       MODULE: Loading Screen
       Counts 0–100 over ~1.8s, then slides out
    -------------------------------------------------------- */
    function initLoader() {
        const loader   = document.getElementById('loader');
        const fill     = document.getElementById('loaderFill');
        const numEl    = document.getElementById('loaderNum');

        if (!loader) return;

        /* Block scroll during load */
        document.body.style.overflow = 'hidden';

        let count = 0;
        const total = 100;
        const duration = 1800;
        const startTime = performance.now();

        function updateCounter(now) {
            const elapsed  = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            /* Ease-out quad for the counter feel */
            const eased = 1 - Math.pow(1 - progress, 2);
            count = Math.floor(eased * total);

            if (fill)   fill.style.width = count + '%';
            if (numEl)  numEl.textContent = count;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                /* Slight pause at 100, then animate out */
                setTimeout(hideLoader, 200);
            }
        }

        requestAnimationFrame(updateCounter);
    }

    function hideLoader() {
        const loader = document.getElementById('loader');
        if (!loader) return;

        const tl = gsap.timeline({
            onComplete: function () {
                loader.style.display = 'none';
                document.body.style.overflow = '';
                animateHeroEntrance();
                /* Init all scroll-triggered animations now that scroll is unlocked */
                window.ES_Animations.init();
            }
        });

        tl.to(loader, {
            yPercent: -100,
            duration: 0.9,
            ease: 'power4.inOut',
        });
    }

    /* --------------------------------------------------------
       MODULE: Hero Entrance
       Text lines slide up after loader exits
    -------------------------------------------------------- */
    function animateHeroEntrance() {
        const lines  = document.querySelectorAll('.hh-inner');
        const sub    = document.querySelector('.hero-sub');
        const acts   = document.querySelector('.hero-actions');
        const bottom = document.querySelector('.hero-bottom');
        const eyebrow = document.querySelector('.hero-eyebrow');

        if (!lines.length) return;

        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        tl.to(eyebrow, { opacity: 1, y: 0, duration: 0.8 }, 0)
          .to(lines, {
              y: '0%',
              duration: 1.1,
              stagger: 0.12,
          }, 0.15)
          .to(sub, { opacity: 1, y: 0, duration: 0.9 }, 0.7)
          .to(acts, { opacity: 1, y: 0, duration: 0.8 }, 0.9)
          .to(bottom, { opacity: 1, duration: 0.8 }, 1.1);
    }

    /* --------------------------------------------------------
       MODULE: Hero Parallax
       Image scales and translates on scroll
    -------------------------------------------------------- */
    function initHeroParallax() {
        const heroImg = document.getElementById('heroImg');
        if (!heroImg) return;

        gsap.to(heroImg, {
            yPercent: 20,
            ease: 'none',
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1.5,
            }
        });
    }

    /* --------------------------------------------------------
       MODULE: Scroll-Based Stat Counters
    -------------------------------------------------------- */
    function initCounters() {
        const statEls = document.querySelectorAll('.stat-val[data-count]');
        if (!statEls.length) return;

        statEls.forEach(function (el) {
            const target = parseInt(el.getAttribute('data-count'), 10);

            ScrollTrigger.create({
                trigger: el,
                start: 'top 85%',
                once: true,
                onEnter: function () {
                    gsap.to({ val: 0 }, {
                        val: target,
                        duration: 2,
                        ease: 'power2.out',
                        onUpdate: function () {
                            el.textContent = Math.floor(this.targets()[0].val);
                        }
                    });
                }
            });
        });
    }

    /* --------------------------------------------------------
       MODULE: Reveal-Up — scroll-triggered fade + slide
       Targets elements with class .reveal-up
    -------------------------------------------------------- */
    function initRevealAnimations() {
        const reveals = document.querySelectorAll('.reveal-up');
        if (!reveals.length) return;

        reveals.forEach(function (el) {
            const delay = parseFloat(el.getAttribute('data-delay') || 0) / 1000;

            ScrollTrigger.create({
                trigger: el,
                start: 'top 88%',
                once: true,
                onEnter: function () {
                    gsap.to(el, {
                        opacity: 1,
                        y: 0,
                        duration: 0.9,
                        delay: delay,
                        ease: 'power3.out',
                        overwrite: 'auto',
                    });
                    el.classList.add('in-view');
                }
            });
        });
    }

    /* --------------------------------------------------------
       MODULE: Portfolio Items Stagger Reveal
    -------------------------------------------------------- */
    function initPortfolioReveal() {
        const grids = document.querySelectorAll('.portfolio-grid, .portfolio-masonry');
        if (!grids.length) return;

        grids.forEach(function (grid) {
            const items = grid.querySelectorAll('.p-item');

            gsap.from(items, {
                opacity: 0,
                y: 60,
                scale: 0.96,
                duration: 0.9,
                stagger: { each: 0.1, from: 'start' },
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 85%',
                    once: true,
                }
            });
        });
    }

    /* --------------------------------------------------------
       MODULE: Service Cards Parallax on Hover
    -------------------------------------------------------- */
    function initServiceHover() {
        const cards = document.querySelectorAll('.service-card');
        cards.forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top)  / rect.height - 0.5;
                gsap.to(card, {
                    rotateX: -y * 4,
                    rotateY: x * 4,
                    transformPerspective: 800,
                    duration: 0.5,
                    ease: 'power1.out',
                });
            });
            card.addEventListener('mouseleave', function () {
                gsap.to(card, {
                    rotateX: 0, rotateY: 0,
                    duration: 0.6,
                    ease: 'power2.out',
                });
            });
        });
    }

    /* --------------------------------------------------------
       MODULE: Process Items — slide in alternating sides
    -------------------------------------------------------- */
    function initProcessAnimations() {
        const items = document.querySelectorAll('.process-item');
        if (!items.length) return;

        items.forEach(function (item, i) {
            const from = i % 2 === 0 ? -40 : 40;

            gsap.from(item, {
                opacity: 0,
                x: from,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: item,
                    start: 'top 85%',
                    once: true,
                }
            });
        });
    }

    /* --------------------------------------------------------
       MODULE: About Image Parallax
    -------------------------------------------------------- */
    function initAboutParallax() {
        const img = document.querySelector('.about-main-img');
        if (!img) return;

        gsap.to(img, {
            yPercent: -8,
            ease: 'none',
            scrollTrigger: {
                trigger: '.about-section',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 2,
            }
        });
    }

    /* --------------------------------------------------------
       MODULE: Horizontal Text Scroll (section title)
       Large decorative background text that scrolls horizontally
    -------------------------------------------------------- */
    function initHorizontalTextScroll() {
        /* If we add any full-width text scroll elements */
        const els = document.querySelectorAll('[data-scroll-x]');
        els.forEach(function (el) {
            const dir = el.getAttribute('data-scroll-x') === 'right' ? 1 : -1;
            gsap.to(el, {
                xPercent: dir * 20,
                ease: 'none',
                scrollTrigger: {
                    trigger: el.closest('section') || el.parentElement,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1,
                }
            });
        });
    }

    /* --------------------------------------------------------
       MODULE: Testimonial Background Parallax
    -------------------------------------------------------- */
    function initTestimonialsAnimation() {
        const section = document.querySelector('.testimonials-section');
        if (!section) return;

        gsap.from('.testimonial-wrap', {
            opacity: 0,
            y: 50,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.testimonial-wrap',
                start: 'top 85%',
                once: true,
            }
        });
    }

    /* --------------------------------------------------------
       MODULE: Nav Background on Scroll
    -------------------------------------------------------- */
    function initNavScroll() {
        const nav = document.getElementById('mainNav');
        if (!nav) return;

        let lastScrollY = 0;

        ScrollTrigger.create({
            start: 'top -80',
            end: 99999,
            onUpdate: function (self) {
                const scrollY = window.scrollY;
                if (scrollY > 80) {
                    nav.classList.add('scrolled');
                } else {
                    nav.classList.remove('scrolled');
                }

                /* Hide nav on scroll down, show on scroll up */
                if (scrollY > lastScrollY + 10 && scrollY > 200) {
                    nav.classList.add('hidden');
                } else if (scrollY < lastScrollY - 5) {
                    nav.classList.remove('hidden');
                }
                lastScrollY = scrollY;
            }
        });
    }

    /* --------------------------------------------------------
       MODULE: Scroll Progress Bar
    -------------------------------------------------------- */
    function initScrollProgress() {
        const bar = document.getElementById('scrollProgressBar');
        if (!bar) return;

        gsap.to(bar, {
            width: '100%',
            ease: 'none',
            scrollTrigger: {
                start: 0,
                end: 'max',
                scrub: 0,
                onUpdate: function (self) {
                    bar.style.width = (self.progress * 100) + '%';
                }
            }
        });
    }

    /* --------------------------------------------------------
       MODULE: Footer Reveal
    -------------------------------------------------------- */
    function initFooterAnimation() {
        const footer = document.querySelector('.footer');
        if (!footer) return;

        gsap.from(footer, {
            opacity: 0,
            y: 30,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: footer,
                start: 'top 95%',
                once: true,
            }
        });
    }

    /* --------------------------------------------------------
       MODULE: Video Reel
       - Scroll-triggered clip-path reveal (inset shrinks to 0)
       - Subtle parallax on the video element
       - Play / Pause toggle button
    -------------------------------------------------------- */
    function initVideoReel() {
        const wrap   = document.getElementById('pvWrap');
        const video  = document.getElementById('portfolioVideo');
        const toggle = document.getElementById('vrToggle');

        if (!video) return;

        /* Nudge autoplay (some browsers need this after a lazy scroll-in) */
        video.play().catch(function () { /* silent — muted autoplay blocked */ });

        /* Play / Pause toggle */
        if (toggle) {
            toggle.addEventListener('click', function () {
                if (video.paused) {
                    video.play();
                    toggle.classList.remove('paused');
                    toggle.setAttribute('aria-label', 'Pause video');
                } else {
                    video.pause();
                    toggle.classList.add('paused');
                    toggle.setAttribute('aria-label', 'Play video');
                }
            });
        }

        if (!wrap) return;

        /* Parallax: video travels from -10% → +10% (symmetric around its oversized height) */
        gsap.fromTo(video,
            { yPercent: -10 },
            {
                yPercent: 10,
                ease: 'none',
                scrollTrigger: {
                    trigger: wrap,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1.5,
                }
            }
        );

        /* Pause when completely off-screen to save resources */
        ScrollTrigger.create({
            trigger: wrap,
            start: 'top bottom',
            end: 'bottom top',
            onEnter:     function () { video.play();  },
            onLeave:     function () { video.pause(); },
            onEnterBack: function () { video.play();  },
            onLeaveBack: function () { video.pause(); },
        });
    }

    /* --------------------------------------------------------
       MODULE: Contact Section Image Parallax
    -------------------------------------------------------- */
    function initContactParallax() {
        const img = document.querySelector('.contact-bg-img');
        if (!img) return;

        gsap.to(img, {
            yPercent: -10,
            ease: 'none',
            scrollTrigger: {
                trigger: '.contact-section',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 2,
            }
        });
    }

    /* --------------------------------------------------------
       MODULE: Page Hero (portfolio page) entrance
    -------------------------------------------------------- */
    function initPageHeroAnimation() {
        const hero = document.querySelector('.page-hero');
        if (!hero) return;

        const title = hero.querySelector('.page-hero-title');
        const eyebrow = hero.querySelector('.eyebrow-label');
        const desc = hero.querySelector('p');

        const tl = gsap.timeline({ delay: 0.2 });

        tl.from(eyebrow, { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' })
          .from(title, { opacity: 0, y: 50, duration: 1, ease: 'power4.out' }, '-=0.4')
          .from(desc, { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.5');
    }

    /* --------------------------------------------------------
       PUBLIC API: Initialise everything
       Called on DOMContentLoaded and after each Barba transition
    -------------------------------------------------------- */
    window.ES_Animations = {
        init: function () {
            initRevealAnimations();
            initPortfolioReveal();
            initServiceHover();
            initProcessAnimations();
            initAboutParallax();
            initHeroParallax();
            initCounters();
            initTestimonialsAnimation();
            initScrollProgress();
            initNavScroll();
            initFooterAnimation();
            initVideoReel();
            initContactParallax();
            initHorizontalTextScroll();
            initPageHeroAnimation();
            ScrollTrigger.refresh();
        },

        initLoader: initLoader,
        initLenis: initLenis,
    };

    /* --------------------------------------------------------
       INITIALISE on DOMContentLoaded
    -------------------------------------------------------- */
    document.addEventListener('DOMContentLoaded', function () {
        initLenis();
        initLoader();
        /* Main animations called after loader via animateHeroEntrance → initAll */

        /* For non-home pages (no loader), init animations immediately */
        if (!document.getElementById('loader')) {
            window.ES_Animations.init();
        }
    });

    /* Expose animateHeroEntrance so loader can call it */
    window._animateHeroEntrance = animateHeroEntrance;

}());
