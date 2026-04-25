/* ============================================================
   ETHEREAL SPACES — barba-config.js
   Handles page transitions using Barba.js
   Transition: Overlay wipe (scaleY from bottom → top)
   ============================================================ */

(function () {
    'use strict';

    /* Wait until both Barba and GSAP are ready */
    document.addEventListener('DOMContentLoaded', function () {
        if (typeof barba === 'undefined' || typeof gsap === 'undefined') {
            console.warn('Barba or GSAP not loaded.');
            return;
        }

        /* Create the overlay element used for page transitions */
        const overlay = document.createElement('div');
        overlay.className = 'barba-overlay';
        document.body.appendChild(overlay);

        /* --------------------------------------------------------
           HELPERS
        -------------------------------------------------------- */

        /** Pause Lenis during transitions so scroll doesn't interfere */
        function pauseScroll() {
            if (window._lenis) window._lenis.stop();
        }

        function resumeScroll() {
            if (window._lenis) window._lenis.start();
        }

        /** Re-initialise all animations after a page transition */
        function reinitPage() {
            /* Refresh GSAP ScrollTrigger instances */
            ScrollTrigger.getAll().forEach(function (st) { st.kill(); });
            ScrollTrigger.clearScrollMemory();
            window.scrollTo(0, 0);

            if (window.ES_Animations) {
                window.ES_Animations.init();
            }

            if (window.ES_Main) {
                window.ES_Main.reinit();
            }
        }

        /* --------------------------------------------------------
           TRANSITIONS
        -------------------------------------------------------- */

        const transitions = [
            /* Default transition: overlay slides up then down */
            {
                name: 'overlay-wipe',

                leave: function (data) {
                    pauseScroll();
                    return gsap.timeline()
                        .set(overlay, { scaleY: 0, transformOrigin: 'bottom center', display: 'block' })
                        .to(overlay, {
                            scaleY: 1,
                            duration: 0.6,
                            ease: 'power4.inOut',
                        })
                        .to(data.current.container, {
                            opacity: 0,
                            duration: 0.2,
                        }, '-=0.2');
                },

                enter: function (data) {
                    window.scrollTo(0, 0);
                    return gsap.timeline()
                        .from(data.next.container, {
                            opacity: 0,
                            duration: 0.1,
                        })
                        .to(overlay, {
                            scaleY: 0,
                            transformOrigin: 'top center',
                            duration: 0.6,
                            ease: 'power4.inOut',
                            onComplete: function () {
                                overlay.style.display = 'none';
                                resumeScroll();
                                reinitPage();
                            }
                        }, '-=0.1');
                },
            }
        ];

        /* --------------------------------------------------------
           BARBA INIT
        -------------------------------------------------------- */
        barba.init({
            transitions: transitions,
            views: [
                {
                    namespace: 'home',
                    beforeEnter: function () {
                        /* Nothing extra needed — reinitPage handles it */
                    }
                },
                {
                    namespace: 'portfolio',
                    beforeEnter: function () {
                        /* Nothing extra needed */
                    }
                }
            ],
            /* Prevent transitions on anchor links and mailto/tel */
            prevent: function (data) {
                const href = data.el.getAttribute('href') || '';
                return (
                    href.startsWith('#') ||
                    href.startsWith('mailto') ||
                    href.startsWith('tel') ||
                    href.startsWith('http') ||
                    href.startsWith('https') ||
                    data.el.hasAttribute('data-barba-prevent')
                );
            },
        });

        /* --------------------------------------------------------
           PROGRESS INDICATOR during Barba transitions
        -------------------------------------------------------- */
        barba.hooks.before(function () {
            document.documentElement.setAttribute('data-transitioning', 'true');
        });

        barba.hooks.after(function () {
            document.documentElement.removeAttribute('data-transitioning');
        });

    });

}());
