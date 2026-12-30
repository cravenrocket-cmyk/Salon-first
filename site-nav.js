document.querySelectorAll(".site-menu").forEach((menu) => {
    const toggle = menu.querySelector(".site-menu-toggle");
    const backdrop = menu.querySelector(".site-menu-backdrop");
    const panel = menu.querySelector(".site-menu-panel");

    const setMenuOpen = (isOpen, restoreFocus = false) => {
        menu.classList.toggle("is-open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        panel.setAttribute("aria-hidden", String(!isOpen));

        if (restoreFocus) {
            toggle.focus();
        }
    };

    toggle.addEventListener("click", () => {
        setMenuOpen(!menu.classList.contains("is-open"));
    });

    backdrop.addEventListener("click", () => {
        setMenuOpen(false, true);
    });

    menu.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("is-open")) {
            setMenuOpen(false, true);
        }
    });

    menu.querySelectorAll(".site-menu-panel a").forEach((link) => {
        link.addEventListener("click", () => {
            setMenuOpen(false, true);
        });
    });
});
