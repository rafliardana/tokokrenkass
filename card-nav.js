
// Check if GSAP is loaded
if (typeof gsap === 'undefined') {
    console.warn('GSAP is not loaded. CardNav animations will not work.');
}

const navElement = document.getElementById('cardNav');
const cardNavContent = document.getElementById('cardNavContent');
const hamburger = document.getElementById('navHamburger');
const cards = document.querySelectorAll('.nav-card');

let isExpanded = false;
let timeline = null;

// Helper to calculate expanded height
function calculateHeight() {
    if (!navElement) return 260;

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (isMobile && cardNavContent) {
        // Save current styles
        const wasVisibility = cardNavContent.style.visibility;
        const wasPosition = cardNavContent.style.position;
        const wasDisplay = cardNavContent.style.display;

        // Prepare for measurement
        cardNavContent.style.visibility = 'hidden';
        cardNavContent.style.display = 'flex'; // Ensure flex layout is active

        // Measure
        const contentHeight = cardNavContent.scrollHeight;

        // Restore
        cardNavContent.style.visibility = wasVisibility;
        cardNavContent.style.display = wasDisplay;

        const topBar = 60;
        const padding = 16;

        return topBar + contentHeight + padding;
    }

    return 260; // Desktop default height
}

function createTimeline() {
    if (!navElement || typeof gsap === 'undefined') return null;

    // Initial Set
    gsap.set(navElement, { height: 60, overflow: 'hidden' });
    gsap.set(cards, { y: 50, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    tl.to(navElement, {
        height: calculateHeight,
        duration: 0.4,
        ease: 'power3.out'
    });

    // Make content visible via autoAlpha (opacity + visibility)
    tl.to(cardNavContent, {
        autoAlpha: 1,
        duration: 0.1
    }, 0);

    tl.to(cards, {
        y: 0,
        opacity: 1,
        duration: 0.4,
        ease: 'power3.out',
        stagger: 0.08
    }, '-=0.1');

    return tl;
}

function toggleHamburgerIcon(isOpen) {
    if (!hamburger) return;
    const lines = hamburger.querySelectorAll('.hamburger-line');
    if (lines.length >= 2) {
        if (isOpen) {
            lines[0].classList.add('translate-y-[4px]', 'rotate-45');
            lines[1].classList.add('-translate-y-[4px]', '-rotate-45');
        } else {
            lines[0].classList.remove('translate-y-[4px]', 'rotate-45');
            lines[1].classList.remove('-translate-y-[4px]', '-rotate-45');
        }
    }
}

function toggleMenu() {
    if (!timeline) return;

    if (!isExpanded) {
        // Open
        isExpanded = true;
        navElement.classList.add('open');
        toggleHamburgerIcon(true);

        // Ensure content is interactive
        if (cardNavContent) {
            cardNavContent.classList.remove('invisible', 'pointer-events-none');
            cardNavContent.classList.add('visible', 'pointer-events-auto');
        }

        timeline.play();

    } else {
        // Close
        isExpanded = false;
        navElement.classList.remove('open');
        toggleHamburgerIcon(false);

        timeline.reverse();

        timeline.eventCallback('onReverseComplete', () => {
             if (cardNavContent) {
                 cardNavContent.classList.add('invisible', 'pointer-events-none');
                 cardNavContent.classList.remove('visible', 'pointer-events-auto');
             }
        });
    }
}

function handleResize() {
    if (!timeline) return;

    // Kill old timeline
    timeline.kill();
    // Recreate
    timeline = createTimeline();

    if (isExpanded && timeline) {
        // If it was open, jump to end state
        timeline.progress(1);
    }
}

function init() {
    // Initialize timeline
    timeline = createTimeline();

    // Event Listeners
    if (hamburger) {
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });

        // Add keyboard support
        hamburger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleMenu();
            }
        });
    }

    window.addEventListener('resize', handleResize);

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (isExpanded && navElement && !navElement.contains(e.target)) {
            toggleMenu();
        }
    });

    // Handle link clicks inside menu (close menu on navigation)
    const links = document.querySelectorAll('.nav-card-link');
    links.forEach(link => {
        link.addEventListener('click', () => {
            if (isExpanded) toggleMenu();
        });
    });
}

// Run init when DOM is ready (or immediately if deferred)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
