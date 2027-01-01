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
