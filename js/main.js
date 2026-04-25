/* ============================================================
   ETHEREAL SPACES — main.js
   Handles: Custom cursor, Dark/Light mode, Hamburger menu,
            Portfolio filter, Testimonial slider, Contact form,
            Sticky WhatsApp visibility
   ============================================================ */

(function () {
    'use strict';

    /* --------------------------------------------------------
       MODULE: Custom Cursor
       Two-layer cursor: dot (fast) + ring (lagged)
    -------------------------------------------------------- */
    function initCursor() {
        const cursor    = document.getElementById('cursor');
        const dot       = cursor && cursor.querySelector('.cursor-dot');
        const ring      = cursor && cursor.querySelector('.cursor-ring');

        if (!cursor || !dot || !ring) return;

        /* Detect touch device — hide cursor on touch */
        if ('ontouchstart' in window) {
            cursor.style.display = 'none';
            return;
        }

        let mouseX = -100, mouseY = -100;
        let ringX  = -100, ringY  = -100;
        let ringVX = 0, ringVY = 0;
        const STIFFNESS = 0.12;
        const DAMPING   = 0.75;

        /* Move dot instantly */
        document.addEventListener('mousemove', function (e) {
            mouseX = e.clientX;
            mouseY = e.clientY;
            dot.style.left = mouseX + 'px';
            dot.style.top  = mouseY + 'px';
        });

        /* Animate ring with spring physics */
        function animateRing() {
            const dx = mouseX - ringX;
            const dy = mouseY - ringY;

            ringVX = ringVX * DAMPING + dx * STIFFNESS;
            ringVY = ringVY * DAMPING + dy * STIFFNESS;

            ringX += ringVX;
            ringY += ringVY;

            ring.style.left = ringX + 'px';
            ring.style.top  = ringY + 'px';

            requestAnimationFrame(animateRing);
        }

        requestAnimationFrame(animateRing);

        /* Hover state on interactive elements */
        const hoverEls = 'a, button, [data-hover], .p-item, .service-card, .filter-btn';

        document.addEventListener('mouseover', function (e) {
            if (e.target.closest(hoverEls)) {
                document.body.classList.add('cursor-hover');
            }
        });

        document.addEventListener('mouseout', function (e) {
            if (e.target.closest(hoverEls)) {
                document.body.classList.remove('cursor-hover');
            }
        });

        /* Hide when leaving window */
        document.addEventListener('mouseleave', function () {
            cursor.style.opacity = '0';
        });

        document.addEventListener('mouseenter', function () {
            cursor.style.opacity = '1';
        });
    }

    /* --------------------------------------------------------
       MODULE: Dark / Light Mode Toggle
    -------------------------------------------------------- */
    function initThemeToggle() {
        const html    = document.documentElement;
        const btn     = document.getElementById('themeBtn');

        if (!btn) return;

        /* Restore saved preference */
        const saved = localStorage.getItem('es-theme');
        if (saved) {
            html.setAttribute('data-theme', saved);
        }

        btn.addEventListener('click', function () {
            const current = html.getAttribute('data-theme') || 'light';
            const next    = current === 'light' ? 'dark' : 'light';
            html.setAttribute('data-theme', next);
            localStorage.setItem('es-theme', next);
        });
    }

    /* --------------------------------------------------------
       MODULE: Navigation — Hamburger & Mobile Menu
    -------------------------------------------------------- */
    function initNav() {
        const hamburger  = document.getElementById('hamburger');
        const mobileMenu = document.getElementById('mobileMenu');
        const mobileLinks = mobileMenu && mobileMenu.querySelectorAll('.mobile-nav-link');

        if (!hamburger || !mobileMenu) return;

        function toggleMenu(open) {
            hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
            mobileMenu.classList.toggle('open', open);
            document.body.style.overflow = open ? 'hidden' : '';
        }

        hamburger.addEventListener('click', function () {
            const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
            toggleMenu(!isOpen);
        });

        /* Close when a link is clicked */
        if (mobileLinks) {
            mobileLinks.forEach(function (link) {
                link.addEventListener('click', function () {
                    toggleMenu(false);
                });
            });
        }

        /* Close on escape */
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') toggleMenu(false);
        });
    }

    /* --------------------------------------------------------
       MODULE: Portfolio Filter
       Animate items in/out with GSAP
    -------------------------------------------------------- */
    function initPortfolioFilter() {
        const filterWrap = document.getElementById('portfolioFilter');
        const grid       = document.getElementById('portfolioGrid');

        if (!filterWrap || !grid) return;

        const btns  = filterWrap.querySelectorAll('.filter-btn');
        const items = grid.querySelectorAll('.p-item');

        btns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                const filter = btn.getAttribute('data-filter');

                /* Update active state */
                btns.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');

                /* Animate items */
                items.forEach(function (item) {
                    const cat = item.getAttribute('data-cat');
                    const show = filter === 'all' || cat === filter;

                    if (show) {
                        gsap.to(item, {
                            opacity: 1,
                            scale: 1,
                            duration: 0.5,
                            ease: 'power2.out',
                            pointerEvents: 'all',
                        });
                        item.style.display = '';
                    } else {
                        gsap.to(item, {
                            opacity: 0,
                            scale: 0.95,
                            duration: 0.4,
                            ease: 'power2.in',
                            onComplete: function () {
                                /* Don't actually hide — keep layout intact */
                                item.style.pointerEvents = 'none';
                            }
                        });
                    }
                });
            });
        });
    }

    /* --------------------------------------------------------
       MODULE: Testimonial Slider
       Simple drag + button + dot navigation
    -------------------------------------------------------- */
    function initTestimonialSlider() {
        const slider  = document.getElementById('testimonialSlider');
        const track   = document.getElementById('testimonialTrack');
        const prev    = document.getElementById('tPrev');
        const next    = document.getElementById('tNext');
        const dotsEl  = document.getElementById('tDots');

        if (!slider || !track) return;

        const cards = track.querySelectorAll('.testimonial-card');
        const dots  = dotsEl && dotsEl.querySelectorAll('.t-dot');
        const total = cards.length;
        let current = 0;
        let isDragging = false;
        let startX = 0;

        function goTo(index) {
            /* Clamp */
            index = Math.max(0, Math.min(index, total - 1));
            current = index;

            gsap.to(track, {
                x: '-' + (current * 100) + '%',
                duration: 0.7,
                ease: 'power3.inOut',
            });

            /* Update dots */
            if (dots) {
                dots.forEach(function (d, i) {
                    d.classList.toggle('active', i === current);
                });
            }
        }

        if (prev) {
            prev.addEventListener('click', function () { goTo(current - 1); });
        }

        if (next) {
            next.addEventListener('click', function () { goTo(current + 1); });
        }

        if (dots) {
            dots.forEach(function (dot, i) {
                dot.addEventListener('click', function () { goTo(i); });
            });
        }

        /* Touch / drag support */
        slider.addEventListener('touchstart', function (e) {
            startX = e.touches[0].clientX;
        }, { passive: true });

        slider.addEventListener('touchend', function (e) {
            const diff = startX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) {
                goTo(diff > 0 ? current + 1 : current - 1);
            }
        }, { passive: true });

        /* Mouse drag */
        slider.addEventListener('mousedown', function (e) {
            isDragging = true;
            startX = e.clientX;
        });

        document.addEventListener('mouseup', function (e) {
            if (!isDragging) return;
            isDragging = false;
            const diff = startX - e.clientX;
            if (Math.abs(diff) > 60) {
                goTo(diff > 0 ? current + 1 : current - 1);
            }
        });

        /* Auto-advance every 6 seconds */
        let autoTimer = setInterval(function () {
            goTo(current < total - 1 ? current + 1 : 0);
        }, 6000);

        /* Pause on hover */
        slider.addEventListener('mouseenter', function () { clearInterval(autoTimer); });
        slider.addEventListener('mouseleave', function () {
            autoTimer = setInterval(function () {
                goTo(current < total - 1 ? current + 1 : 0);
            }, 6000);
        });
    }

    /* --------------------------------------------------------
       MODULE: Contact Form
       Client-side validation + success state
    -------------------------------------------------------- */
    function initContactForm() {
        const form    = document.getElementById('contactForm');
        const success = document.getElementById('formSuccess');

        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const name  = form.querySelector('[name="name"]');
            const email = form.querySelector('[name="email"]');
            const phone = form.querySelector('[name="phone"]');

            /* Simple validation */
            let valid = true;

            [name, email, phone].forEach(function (field) {
                if (!field) return;
                if (!field.value.trim()) {
                    field.style.borderColor = '#e05252';
                    valid = false;
                } else {
                    field.style.borderColor = '';
                }
            });

            if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
                email.style.borderColor = '#e05252';
                valid = false;
            }

            if (!valid) return;

            /* Simulate submission */
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                const btnText = submitBtn.querySelector('.btn-text');
                if (btnText) btnText.textContent = 'Sending...';
            }

            setTimeout(function () {
                if (success) {
                    success.classList.add('show');
                    gsap.from(success, { opacity: 0, y: 20, duration: 0.5, ease: 'power3.out' });
                }
            }, 1200);
        });

        /* Remove error styling on focus */
        const fields = form.querySelectorAll('input, textarea, select');
        fields.forEach(function (field) {
            field.addEventListener('focus', function () {
                field.style.borderColor = '';
            });
        });
    }

    /* --------------------------------------------------------
       MODULE: Sticky WhatsApp — hide near footer
    -------------------------------------------------------- */
    function initStickyWa() {
        const wa     = document.getElementById('stickyWa');
        const footer = document.querySelector('.footer');

        if (!wa || !footer) return;

        /* Show after scrolling past hero */
        window.addEventListener('scroll', function () {
            const scrollY      = window.scrollY;
            const footerTop    = footer.getBoundingClientRect().top + scrollY;
            const nearFooter   = scrollY + window.innerHeight > footerTop + 60;
            const pastHero     = scrollY > 200;

            wa.style.opacity       = (pastHero && !nearFooter) ? '1' : '0';
            wa.style.pointerEvents = (pastHero && !nearFooter) ? 'all' : 'none';
        }, { passive: true });
    }

    /* --------------------------------------------------------
       MODULE: Smooth Anchor Scrolling (hash links)
    -------------------------------------------------------- */
    function initAnchorScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
            anchor.addEventListener('click', function (e) {
                const target = document.querySelector(anchor.getAttribute('href'));
                if (!target) return;
                e.preventDefault();

                if (window._lenis) {
                    window._lenis.scrollTo(target, { offset: -80, duration: 1.6 });
                } else {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    /* --------------------------------------------------------
       MODULE: Marquee speed variance on hover
    -------------------------------------------------------- */
    function initMarquee() {
        const track = document.getElementById('marqueeTrack');
        if (!track) return;

        /* Duplicate content for seamless loop (already duplicated in HTML) */
        track.addEventListener('mouseenter', function () {
            track.style.animationDuration = '60s';
        });
        track.addEventListener('mouseleave', function () {
            track.style.animationDuration = '30s';
        });
    }

    /* --------------------------------------------------------
       EXPOSE PUBLIC API
       Barba calls reinit() after each page transition
    -------------------------------------------------------- */
    window.ES_Main = {
        reinit: function () {
            initPortfolioFilter();
            initTestimonialSlider();
            initContactForm();
            initStickyWa();
            initAnchorScroll();
            initMarquee();
        }
    };

    /* --------------------------------------------------------
       INIT
    -------------------------------------------------------- */
    document.addEventListener('DOMContentLoaded', function () {
        initCursor();
        initThemeToggle();
        initNav();
        initPortfolioFilter();
        initTestimonialSlider();
        initContactForm();
        initStickyWa();
        initAnchorScroll();
        initMarquee();
    });

}());
