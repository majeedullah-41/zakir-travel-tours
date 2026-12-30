/**
 * Zakir Travel & Tours — Shared Progressive UI/UX Enhancements
 * Handles accessible mobile menu, scroll progress bar, back-to-top button,
 * reduced-motion-safe scroll reveals, delegated card spotlight, accessible
 * modals (backdrop click, Escape, focus management), pauseable marquee,
 * WhatsApp confirmation toasts, and decorative icon aria-hidden semantics.
 *
 * Non-destructive: works alongside js/homepage-live.js on both file:// and https://
 */
(function (window, document) {
    "use strict";

    const prefersReducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ------------------------------------------------------------------------
    // 1. Accessible Mobile Navigation Menu
    // ------------------------------------------------------------------------
    function initMobileMenu() {
        const btn = document.getElementById("mobileMenuBtn");
        const menu = document.getElementById("mobileMenu");
        if (!btn || !menu || btn.dataset.uxBound === "1") return;
        btn.dataset.uxBound = "1";

        const setOpen = (isOpen) => {
            menu.classList.toggle("hidden", !isOpen);
            btn.setAttribute("aria-expanded", String(isOpen));
            const icon = btn.querySelector("i");
            if (icon) {
                icon.classList.toggle("fa-bars", !isOpen);
                icon.classList.toggle("fa-xmark", isOpen);
            }
        };

        btn.setAttribute("aria-expanded", String(!menu.classList.contains("hidden")));
        btn.setAttribute("aria-controls", "mobileMenu");

        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const willOpen = menu.classList.contains("hidden");
            setOpen(willOpen);
        });

        // Close on link click inside menu
        menu.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => setOpen(false));
        });

        // Close on outside click
        document.addEventListener("click", (e) => {
            if (
                !menu.classList.contains("hidden") &&
                !menu.contains(e.target) &&
                !btn.contains(e.target)
            ) {
                setOpen(false);
            }
        });

        // Close on Escape
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !menu.classList.contains("hidden")) {
                setOpen(false);
                btn.focus();
            }
        });
    }

    // ------------------------------------------------------------------------
    // 2. Scroll Progress Indicator & Back-to-Top Button
    // ------------------------------------------------------------------------
    function initScrollChrome() {
        let bar = document.getElementById("scrollProgressBar");
        if (!bar) {
            bar = document.createElement("div");
            bar.id = "scrollProgressBar";
            bar.setAttribute("aria-hidden", "true");
            document.body.prepend(bar);
        }

        let topBtn = document.getElementById("backToTopBtn");
        if (!topBtn) {
            topBtn = document.createElement("button");
            topBtn.id = "backToTopBtn";
            topBtn.type = "button";
            topBtn.setAttribute("aria-label", "Back to top");
            topBtn.innerHTML = '<i class="fa-solid fa-arrow-up text-sm" aria-hidden="true"></i>';
            topBtn.addEventListener("click", () => {
                window.scrollTo({
                    top: 0,
                    behavior: prefersReducedMotion ? "auto" : "smooth"
                });
            });
            document.body.appendChild(topBtn);
        }

        const glassHeader = document.querySelector("header.glass-header");

        let ticking = false;
        const updateScrollUI = () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
            const docHeight =
                document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
            bar.style.transform = `scaleX(${progress.toFixed(4)})`;
            topBtn.classList.toggle("is-visible", scrollTop > 480);
            if (glassHeader) {
                glassHeader.classList.toggle("is-scrolled", scrollTop > 32);
            }
            ticking = false;
        };

        window.addEventListener(
            "scroll",
            () => {
                if (!ticking) {
                    window.requestAnimationFrame(updateScrollUI);
                    ticking = true;
                }
            },
            { passive: true }
        );
        updateScrollUI();
    }

    // ------------------------------------------------------------------------
    // 3. Reduced-Motion-Safe Scroll Reveals & Delegated Card Spotlight
    // ------------------------------------------------------------------------
    function initRevealsAndSpotlight() {
        const dynamicContainers = [
            "#specialDealsShowcaseContainer",
            "#umrahPackagesGrid",
            "#visaServicesGrid",
            "#workPermitsGrid",
            "#featuredWorkPermitsContainer"
        ];

        const makeDynamicVisible = () => {
            dynamicContainers.forEach((sel) => {
                document.querySelectorAll(`${sel} .reveal-on-scroll`).forEach((el) => {
                    el.classList.add("is-visible");
                });
            });
        };

        const targets = document.querySelectorAll(
            "#about-agency .lg\\:col-span-6 > div:first-child, main section .card-hover-lift, main section .grid > div"
        );

        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            targets.forEach((el) => el.classList.add("is-visible"));
            makeDynamicVisible();
        } else {
            const revealSet = new Set();
            targets.forEach((el, idx) => {
                // Skip elements inside dynamic Firestore containers so async updates never stay hidden
                if (el.closest(dynamicContainers.join(","))) return;
                // Skip elements already inside hidden containers/modals
                if (el.closest("[role='dialog'], #adminPortalDrawer")) return;
                el.classList.add("reveal-on-scroll");
                el.style.setProperty("--reveal-delay", `${(idx % 4) * 60}ms`);
                revealSet.add(el);
            });

            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-visible");
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
            );

            revealSet.forEach((el) => observer.observe(el));

            // Safety fallback: ensure nothing remains permanently invisible
            setTimeout(() => {
                revealSet.forEach((el) => {
                    const rect = el.getBoundingClientRect();
                    if (rect.top < window.innerHeight + 120) {
                        el.classList.add("is-visible");
                    }
                });
                makeDynamicVisible();
            }, 1200);
        }

        // Event-delegated card hover spotlight (also covers dynamically rendered cards)
        document.addEventListener("mousemove", (e) => {
            const target = e.target instanceof Element ? e.target : null;
            if (!target) return;
            const card = target.closest(".card-hover-lift");
            if (!card) return;
            const rect = card.getBoundingClientRect();
            card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
            card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
        }, { passive: true });
    }

    // ------------------------------------------------------------------------
    // 4. Accessible Modals (Backdrop Close, Escape, Focus Trap/Restore)
    // ------------------------------------------------------------------------
    function initAccessibleModals() {
        const modalConfigs = [
            { id: "bookingModal", closeFn: "closeBookingModal" },
            { id: "promotionalFlyerModal", closeFn: "closePromotionalFlyerModal" },
            { id: "polandPosterModal", closeFn: "closePolandPosterModal" }
        ];

        let lastTriggerEl = null;

        document.addEventListener("click", (e) => {
            const target = e.target instanceof Element ? e.target : null;
            if (!target) return;
            const trigger = target.closest("button, a, [data-book-service], [data-open-flyer]");
            if (trigger && !trigger.closest("[role='dialog']")) {
                lastTriggerEl = trigger;
            }
        }, true);

        const getFocusable = (container) =>
            Array.from(
                container.querySelectorAll(
                    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
            ).filter((el) => el.offsetParent !== null);

        const closeModalByConfig = (cfg) => {
            if (typeof window[cfg.closeFn] === "function") {
                window[cfg.closeFn]();
            } else {
                const el = document.getElementById(cfg.id);
                if (el) el.classList.add("hidden");
            }
        };

        modalConfigs.forEach((cfg) => {
            const modal = document.getElementById(cfg.id);
            if (!modal || modal.dataset.uxModalBound === "1") return;
            modal.dataset.uxModalBound = "1";

            // Backdrop click closes modal
            modal.addEventListener("click", (e) => {
                if (e.target === modal) {
                    closeModalByConfig(cfg);
                }
            });

            // Observe hidden class to manage body scroll lock and focus
            let wasHidden = modal.classList.contains("hidden");
            const observer = new MutationObserver(() => {
                const isHidden = modal.classList.contains("hidden");
                if (isHidden === wasHidden) return;
                wasHidden = isHidden;

                if (!isHidden) {
                    document.body.style.overflow = "hidden";
                    setTimeout(() => {
                        const firstInput =
                            modal.querySelector(
                                'input:not([readonly]):not([type="hidden"]), select, textarea'
                            ) || getFocusable(modal)[0];
                        if (firstInput && typeof firstInput.focus === "function") {
                            firstInput.focus({ preventScroll: true });
                        }
                    }, 40);
                } else {
                    const anyOpen = modalConfigs.some((c) => {
                        const m = document.getElementById(c.id);
                        return m && !m.classList.contains("hidden");
                    });
                    const drawer = document.getElementById("adminPortalDrawer");
                    const drawerOpen = drawer && !drawer.classList.contains("hidden");
                    if (!anyOpen && !drawerOpen) {
                        document.body.style.overflow = "";
                    }
                    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
                        try {
                            lastTriggerEl.focus({ preventScroll: true });
                        } catch (_) {}
                    }
                }
            });

            observer.observe(modal, { attributes: true, attributeFilter: ["class"] });
        });

        // Escape key & Tab trap inside open dialog
        document.addEventListener("keydown", (e) => {
            const openCfg = modalConfigs.find((cfg) => {
                const m = document.getElementById(cfg.id);
                return m && !m.classList.contains("hidden");
            });
            if (!openCfg) return;

            const modal = document.getElementById(openCfg.id);
            if (!modal) return;

            if (e.key === "Escape") {
                closeModalByConfig(openCfg);
                return;
            }

            if (e.key === "Tab") {
                const focusable = getFocusable(modal);
                if (!focusable.length) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });
    }

    // ------------------------------------------------------------------------
    // 5. WhatsApp Handoff Confirmation Toast
    // ------------------------------------------------------------------------
    function showToast(message) {
        let container = document.getElementById("uxToastContainer");
        if (!container) {
            container = document.createElement("div");
            container.id = "uxToastContainer";
            container.setAttribute("role", "status");
            container.setAttribute("aria-live", "polite");
            container.setAttribute("aria-atomic", "true");
            document.body.appendChild(container);
        }

        const toast = document.createElement("div");
        toast.className = "ux-toast";
        toast.innerHTML =
            '<i class="fa-brands fa-whatsapp text-emerald-400 text-lg mt-0.5 shrink-0" aria-hidden="true"></i>' +
            `<span>${message}</span>`;

        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add("is-leaving");
            setTimeout(() => toast.remove(), 220);
        }, 4000);
    }

    function initWhatsAppFeedback() {
        document.addEventListener("submit", (e) => {
            const form = e.target;
            if (!(form instanceof HTMLFormElement)) return;
            // Avoid duplicate toast when homepage-live.js already renders its lead-capture toast
            if (typeof window.showPublicToast === "function") return;
            const onsubmitAttr = form.getAttribute("onsubmit") || "";
            if (
                onsubmitAttr.includes("submitModalInquiry") ||
                onsubmitAttr.includes("handleStandaloneFlightSubmit") ||
                form.id === "europeInquiryForm"
            ) {
                showToast("Opening WhatsApp with your inquiry details. Our team will respond shortly.");
            }
        });

        document.addEventListener("click", (e) => {
            const target = e.target instanceof Element ? e.target : null;
            if (!target) return;
            if (typeof window.showPublicToast === "function") return;
            const calcBtn = target.closest('button[onclick*="sendCalculatorToWhatsApp"]');
            if (calcBtn) {
                showToast("Opening WhatsApp with your custom Umrah package estimate.");
            }
        });
    }

    // ------------------------------------------------------------------------
    // 6. Airline Marquee Pause/Play Toggle (visa-services.html)
    // ------------------------------------------------------------------------
    function initMarqueeToggle() {
        const toggleBtn = document.getElementById("marqueeToggleBtn");
        const track = document.getElementById("visaPartnerAirlinesList");
        if (!toggleBtn || !track || toggleBtn.dataset.uxBound === "1") return;
        toggleBtn.dataset.uxBound = "1";

        toggleBtn.addEventListener("click", () => {
            const isPaused = track.classList.toggle("is-paused");
            toggleBtn.setAttribute("aria-pressed", String(isPaused));
            toggleBtn.innerHTML = isPaused
                ? '<i class="fa-solid fa-play text-[10px]" aria-hidden="true"></i><span>Play</span>'
                : '<i class="fa-solid fa-pause text-[10px]" aria-hidden="true"></i><span>Pause</span>';
        });
    }

    // ------------------------------------------------------------------------
    // 7. Decorative Icon Semantics (aria-hidden on icons paired with text)
    // ------------------------------------------------------------------------
    function markDecorativeIcons(root) {
        const scope = root || document;
        scope.querySelectorAll("i.fa-solid, i.fa-brands, i.fa-regular").forEach((icon) => {
            if (icon.hasAttribute("aria-hidden") || icon.hasAttribute("aria-label")) return;
            const parent = icon.parentElement;
            if (!parent) return;
            const text = (parent.textContent || "").trim();
            if (text.length > 0 || parent.hasAttribute("aria-label")) {
                icon.setAttribute("aria-hidden", "true");
            }
        });
    }

    function initIconSemanticsObserver() {
        markDecorativeIcons(document);
        if (!("MutationObserver" in window)) return;
        const dynamicIds = [
            "specialDealsShowcaseContainer",
            "umrahPackagesGrid",
            "visaServicesGrid",
            "workPermitsGrid",
            "featuredWorkPermitsContainer"
        ];
        dynamicIds.forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            new MutationObserver(() => markDecorativeIcons(el)).observe(el, {
                childList: true,
                subtree: true
            });
        });
    }

    // Boot
    function init() {
        initMobileMenu();
        initScrollChrome();
        initRevealsAndSpotlight();
        initAccessibleModals();
        initWhatsAppFeedback();
        initMarqueeToggle();
        initIconSemanticsObserver();
    }

    window.zakirShowToast = showToast;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})(window, document);
