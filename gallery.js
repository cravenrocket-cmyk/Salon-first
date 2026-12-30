document.querySelectorAll("[data-before-after-slider]").forEach((slider) => {
    const comparison = slider.closest(".before-after-comparison");

    slider.addEventListener("input", () => {
        comparison.style.setProperty("--comparison-position", `${slider.value}%`);
    });
});
