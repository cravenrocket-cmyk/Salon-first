const textRevealTargets = document.querySelectorAll("[data-text-reveal]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && (!window.gsap || !window.ScrollTrigger || !window.SplitText)) {
    console.error("GSAP text reveal dependencies did not load; the text reveal was skipped.");
} else if (!prefersReducedMotion) {
    window.gsap.registerPlugin(window.ScrollTrigger, window.SplitText);

    textRevealTargets.forEach((element) => {
        window.SplitText.create(element, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (split) => window.gsap.from(split.lines, {
                yPercent: 100,
                autoAlpha: 0,
                duration: 0.8,
                stagger: 0.12,
                ease: "power3.out",
                clearProps: "opacity,visibility,transform",
                scrollTrigger: {
                    trigger: element,
                    start: "top 85%",
                    once: true
                }
            })
        });
    });
}

const clientReviewCards = document.querySelectorAll(".client-review-grid .client-review-card");

if (!prefersReducedMotion && clientReviewCards.length) {
    if (!window.gsap || !window.ScrollTrigger) {
        console.error("GSAP review-card reveal dependencies did not load; the reveal was skipped.");
    } else {
        window.gsap.registerPlugin(window.ScrollTrigger);
        clientReviewCards.forEach((card) => card.classList.add("client-review-card--revealing"));
        window.gsap.from(clientReviewCards, {
            y: (index) => index === 1 ? -64 : 64,
            autoAlpha: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity,visibility",
            onComplete: () => {
                clientReviewCards.forEach((card) => card.classList.remove("client-review-card--revealing"));
            },
            scrollTrigger: {
                trigger: clientReviewCards[0].parentElement,
                start: "top 85%",
                once: true
            }
        });
    }
}
