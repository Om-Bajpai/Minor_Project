const stage = document.getElementById('stage');
const cardWrapper = document.getElementById('cardWrapper');
const card = document.getElementById('card');
const spotlight = document.getElementById('spotlight');
const ambient = document.getElementById('ambient');

let isHovered = false;

// Open home.html when the card is clicked
card.addEventListener('click', () => {
    window.open('home.html', '_blank'); // Opens in a new window/tab
});

// Activates tracking environment variables instantly on entry
card.addEventListener('mouseenter', () => {
    isHovered = true;
    stage.classList.add('interactive-mode');
});

document.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    if (isHovered) {
        // Multi-axis 3D interactive tracking equations
        const tiltX = (dy / cy) * 22;
        const tiltY = -(dx / cx) * 26;

        // Sync rotational values safely to the active presentation elements
        stage.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
        cardWrapper.style.transform = `rotateX(${tiltX * 0.3}deg) rotateY(${tiltY * 0.3}deg)`;
    }

    // Real-time spotlight lighting mapping calculation
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlight.style.setProperty('--x', `${x}px`);
    spotlight.style.setProperty('--y', `${y}px`);

    // Ambient backdrop responsive alignment
    ambient.style.transform = `translate(calc(-50% + ${dx * 0.15}px), calc(-50% + ${dy * 0.15}px))`;
});

// Safely detach custom tracking loops and hand over velocity state back to CSS
card.addEventListener('mouseleave', () => {
    isHovered = false;
    stage.classList.remove('interactive-mode');
    
    // Clean up transformations to resume default auto-spin loop
    stage.style.transform = '';
    cardWrapper.style.transform = '';
    ambient.style.transform = `translate(-50%, -50%)`;
});