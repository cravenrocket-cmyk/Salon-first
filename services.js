const serviceCategoryLinks = document.querySelectorAll(".service-filters a");
const serviceScrollArea = document.querySelector(".service-scroll-area");
const usePageScroll = () => window.matchMedia("(max-width: 1024px)").matches;

const updateCurrentServiceCategory = (hash = window.location.hash) => {
    serviceCategoryLinks.forEach((link) => {
        if (link.hash === hash) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
};

const scrollToServiceCategory = (hash, behavior) => {
    const category = document.getElementById(hash.slice(1));

    if (!category) {
        return false;
    }

    if (usePageScroll()) {
        const siteHeaderHeight = document.querySelector(".site-header").getBoundingClientRect().height;
        const serviceFilters = document.querySelector(".service-filters");
        const filtersHeight = getComputedStyle(serviceFilters).position === "sticky"
            ? serviceFilters.getBoundingClientRect().height
            : 0;

        window.scrollTo({
            top: window.scrollY + category.getBoundingClientRect().top - siteHeaderHeight - filtersHeight - 20,
            behavior
        });

        return true;
    }

    const scrollAreaTop = serviceScrollArea.getBoundingClientRect().top;
    const categoryTop = category.getBoundingClientRect().top;
    serviceScrollArea.scrollTo({
        top: serviceScrollArea.scrollTop + categoryTop - scrollAreaTop - 20,
        behavior
    });

    return true;
};

const navigateToCurrentServiceCategory = () => {
    const hash = window.location.hash;
    updateCurrentServiceCategory(hash);

    if (scrollToServiceCategory(hash, "auto") && !usePageScroll()) {
        window.scrollTo(0, 0);
        window.requestAnimationFrame(() => {
            scrollToServiceCategory(hash, "auto");
        });
    }
};

serviceCategoryLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        event.preventDefault();
        window.history.pushState(null, "", link.hash);
        updateCurrentServiceCategory(link.hash);
        if (!usePageScroll()) {
            window.scrollTo(0, 0);
        }

        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth";

        window.requestAnimationFrame(() => {
            scrollToServiceCategory(link.hash, behavior);
        });
    });
});

window.addEventListener("hashchange", navigateToCurrentServiceCategory);
window.addEventListener("popstate", navigateToCurrentServiceCategory);
updateCurrentServiceCategory();

if (window.location.hash) {
    navigateToCurrentServiceCategory();
}

const serviceDialog = document.getElementById("service-dialog");
const serviceDialogTitle = document.getElementById("service-dialog-title");
const serviceDialogDuration = document.getElementById("service-dialog-duration");
const serviceDialogDescription = document.getElementById("service-dialog-description");
const serviceDialogDetail = document.getElementById("service-dialog-detail");
const serviceDialogClose = serviceDialog.querySelector(".service-dialog-close");

const openServiceDialog = (card) => {
    const title = card.querySelector("h3");
    const duration = card.querySelector(".service-duration span");

    serviceDialogTitle.textContent = title.textContent;
    serviceDialogDuration.textContent = duration.textContent;
    serviceDialogDescription.textContent = card.querySelector(".service-description").textContent;
    serviceDialogDetail.textContent = card.dataset.detail || "";
    serviceDialogDetail.hidden = !card.dataset.detail;
    serviceDialog.showModal();
    document.documentElement.classList.add("dialog-open");
};

document.querySelectorAll(".service-detail-card").forEach((card, index) => {
    const title = card.querySelector("h3");
    title.id = `service-card-title-${index + 1}`;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-labelledby", title.id);
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-controls", serviceDialog.id);

    card.addEventListener("click", () => {
        openServiceDialog(card);
    });

    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openServiceDialog(card);
        }
    });
});

serviceDialog.addEventListener("close", () => {
    document.documentElement.classList.remove("dialog-open");
});

serviceDialogClose.addEventListener("click", () => {
    serviceDialog.close();
});

serviceDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        event.preventDefault();
        serviceDialog.close();
    }
});

serviceDialog.addEventListener("click", (event) => {
    const bounds = serviceDialog.getBoundingClientRect();
    const clickedOutside = event.clientX < bounds.left
        || event.clientX > bounds.right
        || event.clientY < bounds.top
        || event.clientY > bounds.bottom;

    if (clickedOutside) {
        serviceDialog.close();
    }
});
