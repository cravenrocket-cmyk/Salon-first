const reviewProfileDialogs = document.querySelectorAll(".stylist-dialog--review-profile");
const unlockPageScroll = () => document.documentElement.classList.remove("dialog-open");

const reviewDateElements = document.querySelectorAll(".stylist-review-date[datetime]");

const formatRelativeReviewDate = (dateString) => {
    const [year, month, day] = dateString.split("-").map(Number);
    const reviewDay = Date.UTC(year, month - 1, day);
    const today = new Date();
    const todayDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const daysAgo = Math.floor((todayDay - reviewDay) / 86400000);

    if (daysAgo < 0) {
        const daysUntil = -daysAgo;
        return daysUntil === 1 ? "Tomorrow" : `In ${daysUntil} days`;
    }

    if (daysAgo === 0) {
        return "Today";
    }

    if (daysAgo === 1) {
        return "1 day ago";
    }

    if (daysAgo < 7) {
        return `${daysAgo} days ago`;
    }

    if (daysAgo < 30) {
        const weeksAgo = Math.floor(daysAgo / 7);
        return `${weeksAgo} week${weeksAgo === 1 ? "" : "s"} ago`;
    }

    if (daysAgo < 365) {
        const monthsAgo = Math.floor(daysAgo / 30);
        return `${monthsAgo} month${monthsAgo === 1 ? "" : "s"} ago`;
    }

    const yearsAgo = Math.floor(daysAgo / 365);
    return `${yearsAgo} year${yearsAgo === 1 ? "" : "s"} ago`;
};

const updateRelativeReviewDates = () => {
    reviewDateElements.forEach((dateElement) => {
        dateElement.textContent = formatRelativeReviewDate(dateElement.dateTime);
    });
};

updateRelativeReviewDates();
window.setInterval(updateRelativeReviewDates, 60 * 60 * 1000);
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        updateRelativeReviewDates();
    }
});

const updateInfoScrollThumb = (dialog) => {
    const info = dialog.querySelector(".stylist-dialog-info");
    const scrollArea = dialog.querySelector(".stylist-dialog-info-scroll-area");
    const scrollThumb = dialog.querySelector(".stylist-dialog-info-scroll-thumb");
    const trackHeight = scrollArea.clientHeight;
    const scrollRange = info.scrollHeight - info.clientHeight;

    if (trackHeight <= 0 || scrollRange <= 0) {
        scrollThumb.hidden = true;
        return;
    }

    const thumbHeight = Math.min(
        trackHeight,
        Math.max(24, trackHeight * info.clientHeight / info.scrollHeight)
    );
    const thumbTravel = trackHeight - thumbHeight;
    const thumbOffset = thumbTravel * info.scrollTop / scrollRange;

    scrollThumb.style.height = `${thumbHeight}px`;
    scrollThumb.style.transform = `translateY(${thumbOffset}px)`;
    scrollThumb.hidden = false;
};

reviewProfileDialogs.forEach((dialog) => {
    dialog.querySelector(".stylist-dialog-info").addEventListener("scroll", () => {
        updateInfoScrollThumb(dialog);
    });
});

window.addEventListener("resize", () => {
    reviewProfileDialogs.forEach(updateInfoScrollThumb);
});

document.querySelectorAll("[data-dialog-open]").forEach((trigger) => {
    const dialog = document.getElementById(trigger.dataset.dialogOpen);
    const closeButton = dialog.querySelector(".stylist-dialog-close");

    trigger.addEventListener("click", () => {
        dialog.showModal();
        document.documentElement.classList.add("dialog-open");

        if (dialog.matches(".stylist-dialog--review-profile")) {
            updateInfoScrollThumb(dialog);
        }
    });

    dialog.addEventListener("close", unlockPageScroll);
    dialog.addEventListener("cancel", unlockPageScroll);

    closeButton.addEventListener("click", () => {
        dialog.close();
        unlockPageScroll();
    });

    dialog.addEventListener("click", (event) => {
        const bounds = dialog.getBoundingClientRect();
        const clickedOutside = event.clientX < bounds.left
            || event.clientX > bounds.right
            || event.clientY < bounds.top
            || event.clientY > bounds.bottom;

        if (clickedOutside) {
            dialog.close();
            unlockPageScroll();
        }
    });
});

const reviewDialog = document.getElementById("client-review-dialog");
const reviewDialogCloseButton = reviewDialog.querySelector(".stylist-dialog-close");

document.querySelectorAll("[data-review-expand]").forEach((button) => {
    const card = button.closest(".client-review-card");

    button.addEventListener("click", () => {
        reviewDialog.querySelector("#client-review-dialog-title").textContent = card.querySelector("h3").textContent;
        const comment = card.querySelector("p").cloneNode(true);
        comment.className = "client-review-dialog-comment";
        reviewDialog.querySelector(".client-review-dialog-text").replaceChildren(comment);
        reviewDialog.querySelector(".client-review-dialog-rating").replaceChildren(
            card.querySelector(".client-review-stars").cloneNode(true)
        );
        reviewDialog.showModal();
        document.documentElement.classList.add("dialog-open");
    });
});

reviewDialog.addEventListener("close", unlockPageScroll);
reviewDialog.addEventListener("cancel", unlockPageScroll);

reviewDialogCloseButton.addEventListener("click", () => {
    reviewDialog.close();
    unlockPageScroll();
});

reviewDialog.addEventListener("click", (event) => {
    const bounds = reviewDialog.getBoundingClientRect();
    const clickedOutside = event.clientX < bounds.left
        || event.clientX > bounds.right
        || event.clientY < bounds.top
        || event.clientY > bounds.bottom;

    if (clickedOutside) {
        reviewDialog.close();
        unlockPageScroll();
    }
});
