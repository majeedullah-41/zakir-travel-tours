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

    // ------------------------------------------------------------------------
    // 8. Kinetic Button Animations (One Distinct Effect Per Button)
    //    Effects: peel (airplane corner) | spotlight | magnetic | ripple
    // ------------------------------------------------------------------------
    function initKineticButtons() {
        const EXPLICIT_IDS = new Set([
            "navWhatsAppBtn",
            "mobileWhatsAppBtn",
            "floatingWhatsAppBtn",
            "notFoundWhatsAppBtn",
            "openInMapsBtn"
        ]);
        const EXPLICIT_CLASSES = [
            "btn-primary-glow",
            "btn-glass-dark",
            "btn-glass-navy",
            "btn-glass-teal",
            "btn-glass-emerald",
            "btn-glass-frost",
            "btn-shimmer",
            "dest-btn-primary",
            "dest-btn-wa",
            "glass-nav-link",
            "glass-nav-link--active",
            "glass-mobile-btn"
        ];
        const FX_CYCLE = ["peel", "spotlight", "magnetic", "ripple"];
        const FX_VALID = new Set(FX_CYCLE);
        const FX_CLASSES = FX_CYCLE.map((name) => `btn-fx-${name}`);
        const MAGNETIC_IDS = new Set([
            "navWhatsAppBtn",
            "mobileWhatsAppBtn",
            "floatingWhatsAppBtn",
            "backToTopBtn",
            "mobileMenuBtn",
            "openInMapsBtn"
        ]);
        const NON_GROUP_PARENTS = new Set([
            "BODY",
            "MAIN",
            "SECTION",
            "ARTICLE",
            "HEADER",
            "FOOTER",
            "NAV",
            "FORM",
            "UL",
            "OL"
        ]);
        const CANDIDATE_SELECTOR = "button, [role='button'], a";
        const magState = new WeakMap();
        let activeHoverBtn = null;

        const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

        function parseRgba(str) {
            if (!str) return null;
            const m = str.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)/i);
            if (!m) return null;
            return {
                r: parseFloat(m[1]),
                g: parseFloat(m[2]),
                b: parseFloat(m[3]),
                a: m[4] === undefined ? 1 : parseFloat(m[4])
            };
        }

        function perceivedLuminance(rgb) {
            return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
        }

        function isButtonElement(el) {
            if (!(el instanceof Element)) return false;
            if (el.hasAttribute("data-no-kinetic")) return false;
            if (el.classList.contains("skip-link")) return false;
            if (el.tagName === "BUTTON") return true;
            if (el.getAttribute("role") === "button") return true;
            if (el.tagName === "A") {
                if (el.querySelector('img[src*="logo-mark"]')) return false;
                if (el.id && EXPLICIT_IDS.has(el.id)) return true;
                for (let i = 0; i < EXPLICIT_CLASSES.length; i++) {
                    if (el.classList.contains(EXPLICIT_CLASSES[i])) return true;
                }
                if (el.closest("#mobileMenu")) return true;
                const cls = typeof el.className === "string" ? el.className : "";
                if (
                    /\brounded-/.test(cls) &&
                    /\b(?:bg-|border\b|border-)/.test(cls) &&
                    /\b(?:px-|py-|p-|w-|h-)/.test(cls)
                ) {
                    return true;
                }
            }
            return false;
        }

        function resolveSemanticEffect(el) {
            if (el.dataset.btnFxExplicit === "1" && FX_VALID.has(el.dataset.btnFx)) {
                return el.dataset.btnFx;
            }
            const explicit = (el.getAttribute("data-btn-fx") || "").toLowerCase();
            if (FX_VALID.has(explicit)) return explicit;

            const onclick = el.getAttribute("onclick") || "";
            const href = (el.getAttribute("href") || "").toLowerCase();

            // Magnetic: floating, header chrome & dismiss/utility controls
            if (
                (el.id && MAGNETIC_IDS.has(el.id)) ||
                el.classList.contains("glass-mobile-btn") ||
                el.classList.contains("toast-close") ||
                /\bclose[a-z0-9_]*\(/i.test(onclick)
            ) {
                return "magnetic";
            }

            // Spotlight: navigation menus, tabs, switchers & filter bars
            if (
                el.classList.contains("glass-nav-link") ||
                el.classList.contains("glass-nav-link--active") ||
                el.classList.contains("admin-tab-btn") ||
                el.classList.contains("enquiry-filter-btn") ||
                el.hasAttribute("data-deal-filter") ||
                el.hasAttribute("data-wp-prog-filter") ||
                el.id === "marqueeToggleBtn" ||
                el.id === "btnMapSwat" ||
                el.id === "btnMapIslamabad" ||
                /\bswitchmapbranch\(/i.test(onclick) ||
                (el.tagName === "A" && Boolean(el.closest("#mobileMenu")))
            ) {
                return "spotlight";
            }

            // Airplane Peel: hero CTAs
            if (
                el.classList.contains("btn-primary-glow") ||
                el.classList.contains("btn-glass-dark")
            ) {
                return "peel";
            }

            // Ripple: transactional booking, inquiry, apply, WhatsApp, call, flyer/poster & actions
            if (
                el.hasAttribute("data-book-service") ||
                el.hasAttribute("data-wp-apply") ||
                el.hasAttribute("data-open-flyer") ||
                el.hasAttribute("data-programme-poster") ||
                el.hasAttribute("data-wa-country") ||
                el.classList.contains("dest-btn-primary") ||
                el.classList.contains("dest-btn-wa") ||
                href.includes("wa.me/") ||
                href.startsWith("tel:") ||
                href.startsWith("mailto:") ||
                /\b(?:openbookingmodal|selectworkpermitcountry|sendcalculatortowhatsapp)\(/i.test(onclick) ||
                el.tagName === "BUTTON"
            ) {
                return "ripple";
            }

            // Default fallback: Airplane Peel for remaining travel/page exploration links
            return "peel";
        }

        function detectLightSurface(el) {
            const cs = window.getComputedStyle(el);
            const bg = parseRgba(cs.backgroundColor);
            if (bg && bg.a >= 0.45) {
                return perceivedLuminance(bg) > 0.68;
            }
            const fg = parseRgba(cs.color);
            if (fg) {
                return perceivedLuminance(fg) < 0.45;
            }
            return false;
        }

        function classifySize(btn, rect) {
            btn.classList.toggle("btn-kinetic--compact", rect.width <= 64 || rect.height <= 36);
            btn.classList.toggle("btn-kinetic--wide", rect.width >= 320 && rect.height > 36);
        }

        function applyButtonEffect(el, fx) {
            el.classList.remove(...FX_CLASSES);
            el.classList.add("btn-kinetic", `btn-fx-${fx}`);
            el.dataset.btnFx = fx;
            el.dataset.kineticBound = "1";
            el.classList.toggle("btn-kinetic--light", detectLightSurface(el));
        }

        function tagButton(el) {
            if (!isButtonElement(el)) return false;
            if (el.dataset.kineticBound === "1") return true;
            const explicit = (el.getAttribute("data-btn-fx") || "").toLowerCase();
            if (FX_VALID.has(explicit)) {
                el.dataset.btnFxExplicit = "1";
            }
            const fx = resolveSemanticEffect(el);
            applyButtonEffect(el, fx);
            return true;
        }

        function unifySiblingGroup(parent) {
            if (!(parent instanceof Element)) return;
            if (NON_GROUP_PARENTS.has(parent.tagName)) return;
            const directBtns = Array.from(parent.children || []).filter((child) =>
                isButtonElement(child)
            );
            if (directBtns.length < 2) return;

            directBtns.forEach(tagButton);

            let groupFx = "peel";
            const nonExplicit = directBtns.filter((b) => b.dataset.btnFxExplicit !== "1");
            if (!nonExplicit.length) return;

            if (
                directBtns.some(
                    (b) =>
                        b.classList.contains("btn-primary-glow") ||
                        b.classList.contains("btn-glass-dark")
                )
            ) {
                groupFx = "peel";
            } else {
                const resolved = nonExplicit.map((b) => resolveSemanticEffect(b));
                if (resolved.includes("spotlight")) groupFx = "spotlight";
                else if (resolved.includes("ripple")) groupFx = "ripple";
                else if (resolved.includes("magnetic")) groupFx = "magnetic";
                else groupFx = "peel";
            }

            nonExplicit.forEach((btn) => applyButtonEffect(btn, groupFx));
        }

        function scanButtons(root) {
            if (!root) return;
            const touchedParents = new Set();
            const collect = (el) => {
                if (tagButton(el) && el.parentElement) {
                    touchedParents.add(el.parentElement);
                }
            };
            if (root instanceof Element && root.matches(CANDIDATE_SELECTOR)) {
                collect(root);
            }
            if (typeof root.querySelectorAll === "function") {
                root.querySelectorAll(CANDIDATE_SELECTOR).forEach(collect);
            }
            touchedParents.forEach(unifySiblingGroup);
        }

        function getLocalMetrics(btn, rect) {
            const width = btn.offsetWidth || rect.width || 1;
            const height = btn.offsetHeight || rect.height || 1;
            const scaleX = rect.width > 0 ? rect.width / width : 1;
            const scaleY = rect.height > 0 ? rect.height / height : 1;
            return { width, height, scaleX, scaleY };
        }

        function getRenderedTranslate(btn) {
            const raw = window.getComputedStyle(btn).translate;
            if (!raw || raw === "none") return { x: 0, y: 0 };
            const parts = raw.trim().split(/\s+/);
            const x = parseFloat(parts[0]);
            const y = parts.length > 1 ? parseFloat(parts[1]) : 0;
            return {
                x: Number.isFinite(x) ? x : 0,
                y: Number.isFinite(y) ? y : 0
            };
        }

        function clearHoverState(btn) {
            if (!btn) return;
            btn.classList.remove("is-hovered");
            if (btn.dataset.btnFx === "magnetic") {
                btn.style.setProperty("--btn-mag-x", "0px");
                btn.style.setProperty("--btn-mag-y", "0px");
                magState.set(btn, { targetX: 0, targetY: 0 });
                btn.classList.remove("is-magnet-active");
            }
        }

        function getKineticTarget(rawTarget) {
            const target = rawTarget instanceof Element ? rawTarget : null;
            if (!target) return null;
            const existing = target.closest(".btn-kinetic");
            if (existing) return existing;
            const candidate = target.closest(CANDIDATE_SELECTOR);
            if (candidate && tagButton(candidate)) {
                return candidate;
            }
            return null;
        }

        function spawnRipple(btn, clientX, clientY) {
            if (prefersReducedMotion || !btn || btn.disabled) return;
            if (btn.dataset.btnFx !== "ripple") return;
            btn.classList.toggle("btn-kinetic--light", detectLightSurface(btn));

            const rect = btn.getBoundingClientRect();
            const { width: localW, height: localH, scaleX, scaleY } = getLocalMetrics(btn, rect);

            const x = clientX == null ? localW / 2 : (clientX - rect.left) / scaleX;
            const y = clientY == null ? localH / 2 : (clientY - rect.top) / scaleY;
            const maxDistX = Math.max(x, localW - x);
            const maxDistY = Math.max(y, localH - y);
            const size = Math.ceil(Math.hypot(maxDistX, maxDistY) * 2);

            const existingWaves = btn.querySelectorAll(":scope > .btn-ripple-wave");
            if (existingWaves.length >= 3) {
                existingWaves[0].remove();
            }

            const wave = document.createElement("span");
            wave.className = "btn-ripple-wave";
            wave.setAttribute("aria-hidden", "true");
            wave.style.width = `${size}px`;
            wave.style.height = `${size}px`;
            wave.style.left = `${x}px`;
            wave.style.top = `${y}px`;
            btn.appendChild(wave);

            const cleanup = () => wave.remove();
            wave.addEventListener("animationend", cleanup, { once: true });
            setTimeout(cleanup, 700);
        }

        // Initial scan + observe dynamically injected UI (deals, cards, admin tabs)
        scanButtons(document);
        if ("MutationObserver" in window && document.body) {
            new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    mutation.addedNodes.forEach((node) => {
                        if (!(node instanceof Element)) return;
                        if (node.classList.contains("btn-ripple-wave")) return;
                        scanButtons(node);
                    });
                });
            }).observe(document.body, { childList: true, subtree: true });
        }

        // Event-delegated per-effect hover tracking (strictly isolated)
        document.addEventListener(
            "pointermove",
            (e) => {
                const btn = getKineticTarget(e.target);

                if (activeHoverBtn && activeHoverBtn !== btn) {
                    clearHoverState(activeHoverBtn);
                    activeHoverBtn = null;
                }

                if (!btn || btn.disabled) return;

                const fx = btn.dataset.btnFx;
                if (fx === "ripple") return;

                const isEntering = activeHoverBtn !== btn;
                if (isEntering) {
                    btn.classList.toggle("btn-kinetic--light", detectLightSurface(btn));
                    activeHoverBtn = btn;
                }
                btn.classList.add("is-hovered");

                const rect = btn.getBoundingClientRect();
                classifySize(btn, rect);

                if (fx === "spotlight") {
                    const { scaleX, scaleY } = getLocalMetrics(btn, rect);
                    const spotX = (e.clientX - rect.left) / scaleX;
                    const spotY = (e.clientY - rect.top) / scaleY;
                    btn.style.setProperty("--btn-spot-x", `${spotX.toFixed(1)}px`);
                    btn.style.setProperty("--btn-spot-y", `${spotY.toFixed(1)}px`);
                } else if (fx === "magnetic" && !prefersReducedMotion && e.pointerType !== "touch") {
                    const rendered = getRenderedTranslate(btn);
                    const baseLeft = rect.left - rendered.x;
                    const baseTop = rect.top - rendered.y;
                    const halfW = rect.width / 2 || 1;
                    const halfH = rect.height / 2 || 1;
                    const nx = clamp((e.clientX - (baseLeft + halfW)) / halfW, -1, 1);
                    const ny = clamp((e.clientY - (baseTop + halfH)) / halfH, -1, 1);

                    let maxX = 6;
                    let maxY = 4.5;
                    if (btn.classList.contains("btn-kinetic--compact")) {
                        maxX = 3;
                        maxY = 3;
                    } else if (btn.classList.contains("btn-kinetic--wide")) {
                        maxX = 4;
                        maxY = 2.5;
                    }

                    const targetX = +(nx * maxX).toFixed(2);
                    const targetY = +(ny * maxY).toFixed(2);
                    magState.set(btn, { targetX, targetY });
                    btn.classList.add("is-magnet-active");
                    btn.style.setProperty("--btn-mag-x", `${targetX}px`);
                    btn.style.setProperty("--btn-mag-y", `${targetY}px`);
                }
            },
            { passive: true }
        );

        document.addEventListener(
            "pointerout",
            (e) => {
                if (!activeHoverBtn) return;
                if (!e.relatedTarget || !activeHoverBtn.contains(e.relatedTarget)) {
                    clearHoverState(activeHoverBtn);
                    activeHoverBtn = null;
                }
            },
            { passive: true }
        );

        const clearActive = () => {
            if (activeHoverBtn) {
                clearHoverState(activeHoverBtn);
                activeHoverBtn = null;
            }
        };
        window.addEventListener("blur", clearActive);
        document.addEventListener("pointercancel", clearActive, { passive: true });

        // Event-delegated Ripple ONLY on ripple-assigned buttons
        document.addEventListener(
            "pointerdown",
            (e) => {
                if (e.pointerType === "mouse" && e.button !== 0) return;
                const btn = getKineticTarget(e.target);
                if (!btn || btn.disabled || btn.dataset.btnFx !== "ripple") return;
                spawnRipple(btn, e.clientX, e.clientY);
            },
            { passive: true }
        );

        document.addEventListener("keydown", (e) => {
            if (e.repeat) return;
            if (e.key !== "Enter" && e.key !== " ") return;
            const target = e.target instanceof Element ? e.target : null;
            if (!target || !target.matches(".btn-kinetic")) return;
            if (target.dataset.btnFx !== "ripple") return;
            spawnRipple(target, null, null);
        });
    }

    // Boot
    function init() {
        initMobileMenu();
        initScrollChrome();
        initKineticButtons();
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
