const navigationEntries = window.performance.getEntriesByType("navigation");
const isPageReload = navigationEntries.length > 0
    && navigationEntries[0].type === "reload";

if (isPageReload) {
    if (window.location.hash) {
        window.history.replaceState(
            window.history.state,
            "",
            window.location.pathname + window.location.search
        );
    }

    const resetPageScroll = () => {
        window.history.scrollRestoration = "manual";
        window.scrollTo(0, 0);
        window.requestAnimationFrame(() => window.scrollTo(0, 0));
    };

    resetPageScroll();
    window.addEventListener("pageshow", resetPageScroll, { once: true });
}

const updateViewportScrollbarWidth = () => {
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty("--viewport-scrollbar-width", `${scrollbarWidth}px`);
    document.documentElement.style.setProperty("--viewport-scrollbar-half-width", `${scrollbarWidth / 2}px`);
};

updateViewportScrollbarWidth();
window.addEventListener("resize", updateViewportScrollbarWidth);
window.addEventListener("load", updateViewportScrollbarWidth);

new MutationObserver(updateViewportScrollbarWidth).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"]
});

document.querySelectorAll(".site-menu").forEach((menu) => {
    const toggle = menu.querySelector(".site-menu-toggle");
    const backdrop = menu.querySelector(".site-menu-backdrop");
    const panel = menu.querySelector(".site-menu-panel");
    const panelLinks = Array.from(panel.querySelectorAll("a"));

    backdrop.setAttribute("tabindex", "-1");
    panel.inert = true;

    const setMenuOpen = (isOpen, restoreFocus = false) => {
        menu.classList.toggle("is-open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        panel.setAttribute("aria-hidden", String(!isOpen));
        panel.inert = !isOpen;

        if (restoreFocus) {
            toggle.focus();
        }
    };

    toggle.addEventListener("click", () => {
        const isOpen = !menu.classList.contains("is-open");
        setMenuOpen(isOpen);

        if (isOpen) {
            window.requestAnimationFrame(() => panelLinks[0]?.focus());
        }
    });

    backdrop.addEventListener("click", () => {
        setMenuOpen(false, true);
    });

    menu.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("is-open")) {
            setMenuOpen(false, true);
            return;
        }

        if (event.key === "Tab" && menu.classList.contains("is-open")) {
            const focusableItems = [toggle, ...panelLinks];
            const currentIndex = focusableItems.indexOf(document.activeElement);

            if (event.shiftKey) {
                if (currentIndex <= 0) {
                    event.preventDefault();
                    panelLinks[panelLinks.length - 1]?.focus();
                }
            } else if (currentIndex === focusableItems.length - 1) {
                event.preventDefault();
                toggle.focus();
            }
        }
    });

    menu.querySelectorAll(".site-menu-panel a").forEach((link) => {
        link.addEventListener("click", () => {
            setMenuOpen(false, true);
        });
    });
});

let navigationIntroStarted = false;

window.startNavigationIntro = () => {
    if (navigationIntroStarted) {
        return;
    }

    navigationIntroStarted = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const navigation = document.querySelector(".site-header nav");

    if (!navigation) {
        return;
    }

    if (!window.gsap) {
        console.error("GSAP did not load; the navigation intro animation was skipped.");
        return;
    }

    const animationTargets = [
        navigation.querySelector(".site-logo")?.closest("a"),
        ...navigation.querySelectorAll(".nav-links a"),
        navigation.querySelector(".booking-button"),
        navigation.querySelector(".site-menu-toggle")
    ].filter((element) => element && element.getClientRects().length > 0);

    const intro = window.gsap.timeline();
    intro.from(animationTargets, {
        y: -40,
        duration: 1.05,
        stagger: 0.18,
        ease: "power3.out",
        clearProps: "transform"
    }, 0);
    intro.from(animationTargets, {
        autoAlpha: 0,
        duration: 1.5,
        stagger: 0.18,
        ease: "power2.out",
        clearProps: "opacity,visibility"
    }, 0);
};

window.startNavigationIntro();
