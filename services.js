const serviceCategoryLinks = document.querySelectorAll(".service-filters a");
const serviceCategoryOffset = 36;
const servicesPage = document.querySelector(".services-page");
const serviceFilters = document.querySelector(".service-filters");
const serviceDetailCards = document.querySelectorAll(".service-detail-card");

const updateServiceFilterState = () => {
    const filtersBounds = serviceFilters.getBoundingClientRect();
    const filtersStyles = getComputedStyle(serviceFilters);
    const stickyTop = Number.parseFloat(filtersStyles.top);
    const filtersAreStuck = filtersStyles.position === "sticky"
        && filtersBounds.top <= stickyTop;
    const shadowWidth = Number.parseFloat(getComputedStyle(serviceFilters, "::after").width);
    const shadowRight = filtersBounds.left + shadowWidth;
    const hasCardsUnderneath = Array.from(serviceDetailCards).some((card) => {
        const cardBounds = card.getBoundingClientRect();

        return cardBounds.bottom > filtersBounds.bottom
            && cardBounds.top < filtersBounds.bottom
            && cardBounds.right > filtersBounds.left
            && cardBounds.left < shadowRight;
    });

    servicesPage.classList.toggle("filters-stuck", filtersAreStuck);
    serviceFilters.classList.toggle("has-cards-underneath", hasCardsUnderneath);
};

const updateCurrentServiceCategory = (hash = window.location.hash) => {
    let activeLink = null;

    serviceCategoryLinks.forEach((link) => {
        if (link.hash === hash) {
            link.setAttribute("aria-current", "location");
            activeLink = link;
        } else {
            link.removeAttribute("aria-current");
        }
    });

    if (activeLink) {
        const filters = document.querySelector(".service-filters");
        const filtersStyles = getComputedStyle(filters);
        const hasHorizontalOverflow = filtersStyles.overflowX === "auto"
            && filters.scrollWidth > filters.clientWidth;

        if (hasHorizontalOverflow) {
            const linkLeft = activeLink.offsetLeft;
            const linkWidth = activeLink.offsetWidth;
            const targetLeft = linkLeft - (filters.clientWidth - linkWidth) / 2;

            filters.scrollTo({
                left: Math.max(0, targetLeft),
                behavior: "smooth"
            });
        }
    }
};

const updateCurrentServiceCategoryFromScroll = () => {
    const categories = document.querySelectorAll(".service-category");

    if (!categories.length) {
        return;
    }

    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        updateCurrentServiceCategory(`#${categories[categories.length - 1].id}`);
        return;
    }

    const siteHeader = document.querySelector(".site-header");
    const serviceFilters = document.querySelector(".service-filters");
    const targetTop = siteHeader.getBoundingClientRect().height + (
        getComputedStyle(serviceFilters).position === "sticky"
            ? serviceFilters.getBoundingClientRect().height
            : 0
    ) + serviceCategoryOffset;

    let currentCategory = categories[0];
    let smallestDistance = Number.POSITIVE_INFINITY;

    categories.forEach((category) => {
        const categoryTop = category.getBoundingClientRect().top;
        const distance = Math.abs(categoryTop - targetTop);

        if (distance < smallestDistance) {
            smallestDistance = distance;
            currentCategory = category;
        }
    });

    const activeHash = `#${currentCategory.id}`;
    updateCurrentServiceCategory(activeHash);
};

const scrollToServiceCategory = (hash, behavior) => {
    const category = document.getElementById(hash.slice(1));

    if (!category) {
        return false;
    }

    const siteHeaderHeight = document.querySelector(".site-header").getBoundingClientRect().height;
    const serviceFilters = document.querySelector(".service-filters");
    const filtersHeight = getComputedStyle(serviceFilters).position === "sticky"
        ? serviceFilters.getBoundingClientRect().height
        : 0;
    const visibleOffset = siteHeaderHeight + filtersHeight + serviceCategoryOffset;

    window.scrollTo({
        top: Math.max(0, window.scrollY + category.getBoundingClientRect().top - visibleOffset),
        behavior
    });

    return true;
};

const navigateToCurrentServiceCategory = () => {
    const hash = window.location.hash;
    updateCurrentServiceCategory(hash);

    if (!hash) {
        window.scrollTo(0, 0);
        window.requestAnimationFrame(() => {
            window.scrollTo(0, 0);
        });
        return;
    }

    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            scrollToServiceCategory(hash, "auto");
        });
    });
};

serviceCategoryLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        event.preventDefault();
        window.history.pushState(null, "", link.hash);
        updateCurrentServiceCategory(link.hash);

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
window.history.scrollRestoration = "manual";
navigateToCurrentServiceCategory();

window.addEventListener("load", () => {
    if (window.location.hash) {
        navigateToCurrentServiceCategory();
    }
});

let scrollSpyFrame = null;

const scheduleServiceCategoryScrollUpdate = () => {
    if (scrollSpyFrame !== null) {
        return;
    }

    scrollSpyFrame = window.requestAnimationFrame(() => {
        scrollSpyFrame = null;
        updateServiceFilterState();
        updateCurrentServiceCategoryFromScroll();
    });
};

window.addEventListener("scroll", scheduleServiceCategoryScrollUpdate, { passive: true });
window.addEventListener("resize", scheduleServiceCategoryScrollUpdate);
window.addEventListener("load", scheduleServiceCategoryScrollUpdate);
scheduleServiceCategoryScrollUpdate();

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
    const descriptionTemplate = card.querySelector(".service-popup-description");
    const description = descriptionTemplate
        ? descriptionTemplate.content.firstElementChild.cloneNode(true)
        : card.querySelector(".service-description").cloneNode(true);
    serviceDialogDescription.replaceChildren(description);
    const detailText = card.dataset.detail || "";
    const cancellationPolicyLabel = "📍 Cancellation Policy";
    const cancellationPolicyIndex = detailText.indexOf(cancellationPolicyLabel);
    serviceDialogDetail.replaceChildren();

    if (cancellationPolicyIndex === -1) {
        serviceDialogDetail.textContent = detailText;
    } else {
        const additionalDetails = detailText.slice(0, cancellationPolicyIndex).trim();
        const cancellationPolicy = detailText.slice(cancellationPolicyIndex).trim();
        serviceDialogDetail.textContent = additionalDetails;

        if (additionalDetails) {
            serviceDialogDetail.append(document.createTextNode("\n\n"));
        }

        const cancellationPolicyElement = document.createElement("span");
        cancellationPolicyElement.className = "service-dialog-cancellation-policy";
        cancellationPolicyElement.textContent = cancellationPolicy;
        serviceDialogDetail.append(cancellationPolicyElement);
    }

    serviceDialogDetail.hidden = !detailText;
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
