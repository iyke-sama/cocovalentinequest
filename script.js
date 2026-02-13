// ==================== DOM ELEMENTS ====================

const noBtn = document.getElementById('noBtn');
const yesBtn = document.getElementById('yesBtn');
const successMessage = document.getElementById('successMessage');
const carousel = document.querySelector('.carousel');

// ==================== SCROLL TO NEXT SECTION BUTTON ====================

document.querySelectorAll('.scroll-next-btn').forEach((btn, index) => {
    btn.addEventListener('click', () => {
        const sections = document.querySelectorAll('.section');
        const currentSectionIndex = Array.from(sections).findIndex(section => {
            return section.contains(btn);
        });
        
        if (currentSectionIndex < sections.length - 1) {
            const nextSection = sections[currentSectionIndex + 1];
            nextSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
            // Force animation to restart by removing and re-adding class
            if (nextSection.classList.contains('write-ups')) {
                setTimeout(() => {
                    // Remove the class first
                    nextSection.classList.remove('visible');
                    // Force reflow to restart animation
                    void nextSection.offsetWidth;
                    // Re-add the class to trigger animation
                    nextSection.classList.add('visible');
                }, 100);
            }
        }
    });
});

// ==================== INTERSECTION OBSERVER FOR SCROLL ANIMATIONS ====================

const observerOptions = {
    threshold: 0.05,
    rootMargin: '0px 0px -100px 0px'
};

const animationObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Trigger animations
            entry.target.style.animationPlayState = 'running';
            
            // Add visible class for scroll-triggered animations
            entry.target.classList.add('visible');
            
            // For elements without animation state, manually add animation
            if (entry.target.classList.contains('copy-line')) {
                entry.target.style.opacity = '1';
            }
        }
    });
}, observerOptions);

// Observe animated elements
document.querySelectorAll('.copy-line, .section-title, .carousel-item, .button-container, .interaction-question, .write-ups').forEach(el => {
    animationObserver.observe(el);
});

// ==================== NO BUTTON LOGIC (DODGING INTERACTION) ====================

let dodgeCount = 0;
let noBtnHasDodged = false;

// Escalating text responses for the NO button
const escalatingResponses = [
    'Please?',
    'Pretty please?',
    'Pretty pretty please?',
    'With cherries on top?',
    'With ice cream and cherries?',
    'Just say yes! 💕',
    'Come on... 🥺',
    'You know you want to! 😊',
    'I won\'t stop asking!',
    'Okay, fine. I\'ll wait forever! ❤️'
];

function dodgeButton() {
    dodgeCount++;
    
    // Mark button as dodged on first dodge
    if (!noBtnHasDodged) {
        noBtnHasDodged = true;
        noBtn.classList.add('dodged');
        noBtn.disabled = false;
    }
    
    // Get button container bounds for better movement
    const container = document.querySelector('.button-container');
    const containerRect = container.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();
    
    // Calculate safe boundaries within container
    const maxX = (containerRect.width / 2) - 50;
    const maxY = (containerRect.height / 2) - 40;
    
    // Generate random position within bounds
    let randomX = (Math.random() - 0.5) * maxX * 2;
    let randomY = (Math.random() - 0.5) * maxY * 2;
    
    // Clamp values to prevent button from going off-screen
    randomX = Math.max(-maxX, Math.min(randomX, maxX));
    randomY = Math.max(-maxY, Math.min(randomY, maxY));
    
    noBtn.classList.add('dodging');
    noBtn.style.transform = `translate(${randomX}px, ${randomY}px)`;
    
    // Update button text with escalating responses
    const responseIndex = Math.min(dodgeCount - 1, escalatingResponses.length - 1);
    noBtn.textContent = escalatingResponses[responseIndex];
    
    setTimeout(() => {
        noBtn.classList.remove('dodging');
    }, 300);
    
    // Playful console messages
    if (dodgeCount === 3) {
        console.log('🏃 You\'re persistent! 😏');
    } else if (dodgeCount === 5) {
        console.log('💫 We like your style!');
    } else if (dodgeCount === 7) {
        console.log('💕 Just click YES already!');
    } else if (dodgeCount === 10) {
        console.log('🎉 The button has achieved enlightenment!');
    }
}

// Universal interaction: Both desktop and mobile
noBtn.addEventListener('click', (e) => {
    if (!noBtnHasDodged) {
        e.preventDefault();
        e.stopPropagation();
    }
    // Always trigger dodge on click/tap
    dodgeButton();
    return false;
});

// Desktop: Also trigger on hover
if (window.matchMedia('(hover: hover)').matches) {
    noBtn.addEventListener('mouseenter', dodgeButton);
    
    // Reset transform on mouse leave
    noBtn.addEventListener('mouseleave', () => {
        if (noBtnHasDodged) {
            noBtn.style.transform = 'translate(0, 0)';
        }
    });
}

// ==================== YES BUTTON LOGIC (REVEAL MESSAGE) ====================

yesBtn.addEventListener('click', () => {
    yesBtn.classList.add('clicked');
    
    // Disable both buttons
    yesBtn.disabled = true;
    yesBtn.style.opacity = '0.5';
    yesBtn.style.cursor = 'not-allowed';
    
    noBtn.disabled = true;
    noBtn.style.opacity = '0.5';
    noBtn.style.cursor = 'not-allowed';
    noBtn.style.pointerEvents = 'none';
    
    // Get elements to fade out
    const question = document.querySelector('.interaction-question');
    const subtitle = document.querySelector('.interaction-subtitle');
    const buttonContainer = document.querySelector('.button-container');
    const visual = document.querySelector('.interaction-visual');
    
    // Fade out button container first
    buttonContainer.style.animation = 'popOut 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';
    
    // Fade out text
    question.style.animation = 'popOut 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';
    subtitle.style.animation = 'popOut 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';
    
    // Show success message after fade out completes
    setTimeout(() => {
        successMessage.classList.add('visible');
        
        // Trigger confetti effect
        createConfetti();
    }, 500);
});

// ==================== CONFETTI EFFECT ====================

function createConfetti() {
    const confettiPieces = 30;
    const container = document.querySelector('.interaction-content');
    
    for (let i = 0; i < confettiPieces; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            pointer-events: none;
            z-index: 1000;
        `;
        
        // Random colors matching theme
        const colors = ['#d4a5a5', '#5a2d2d', '#f5d4d4', '#c48888'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        confetti.innerHTML = `
            <div style="
                width: 8px;
                height: 8px;
                background: ${randomColor};
                border-radius: 50%;
                animation: confettiFall ${2 + Math.random() * 1}s linear forwards;
                left: ${Math.random() * 100}vw;
                top: 50%;
            "></div>
        `;
        
        document.body.appendChild(confetti);
        
        // Remove confetti after animation
        setTimeout(() => confetti.remove(), 3000);
    }
}

// Add confetti animation keyframes dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes confettiFall {
        0% {
            opacity: 1;
            transform: translateY(0) rotate(0deg);
        }
        100% {
            opacity: 0;
            transform: translateY(${Math.random() * 300 + 200}px) rotate(${Math.random() * 360}deg);
        }
    }
`;
document.head.appendChild(style);

// ==================== PARALLAX EFFECT FOR HERO SECTION ====================

window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero');
    const scrollPosition = window.scrollY;
    
    if (scrollPosition < window.innerHeight) {
        const heroBackground = document.querySelector('.hero-background');
        if (heroBackground) {
            heroBackground.style.transform = `translateY(${scrollPosition * 0.5}px)`;
        }
        
        const heroVisual = document.querySelector('.hero-visual');
        if (heroVisual) {
            heroVisual.style.transform = `translateY(${scrollPosition * 0.3}px)`;
        }
    }
});

// ==================== SMOOTH CAROUSEL ANIMATION ====================

// The carousel uses CSS animation, but we can add interactivity
const carouselItems = document.querySelectorAll('.carousel-item');

carouselItems.forEach(item => {
    item.addEventListener('click', () => {
        // Pause carousel on click (optional feature)
        carousel.style.animationPlayState = 'paused';
        
        // Show a subtle pulse effect
        item.querySelector('.image-placeholder').style.animation = 'none';
        setTimeout(() => {
            item.querySelector('.image-placeholder').style.animation = '';
        }, 10);
    });
});

// ==================== MOBILE TOUCH OPTIMIZATIONS ====================

// Improve touch experience on mobile
if (window.matchMedia('(hover: none)').matches) {
    // Mobile device detected
    document.querySelectorAll('.btn-yes').forEach(btn => {
        btn.addEventListener('touchstart', function() {
            this.style.backgroundColor = '#4a2020';
        });
        
        btn.addEventListener('touchend', function() {
            this.style.backgroundColor = '#5a2d2d';
        });
    });
}



// ==================== SCROLL PROGRESS INDICATOR ====================

window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    
    
});

// ==================== INFINITE CAROUSEL LOOP ====================

function setupInfiniteCarousel() {
    const carousel = document.querySelector('.carousel');
    if (!carousel) return;
    
    // Get all carousel items
    const items = Array.from(carousel.querySelectorAll('.carousel-item'));
    const itemCount = items.length;
    
   
    items.forEach(item => {
        const clone = item.cloneNode(true);
        carousel.appendChild(clone);
    });
    
    // Reset animation when halfway through
    carousel.addEventListener('animationiteration', () => {
        // Animation naturally loops infinitely
    });
}

// Initialize carousel on page load
document.addEventListener('DOMContentLoaded', setupInfiniteCarousel);
// Also call immediately in case DOM is already loaded
setupInfiniteCarousel();

// ==================== KEYBOARD ACCESSIBILITY ====================

document.addEventListener('keydown', (e) => {
    // Allow YES button activation with Enter key
    if (e.key === 'Enter' && document.activeElement === yesBtn) {
        yesBtn.click();
    }
    
    // Allow NO button interaction with Tab
    if (e.key === 'Tab') {
        e.currentTarget.activeElement?.focus();
    }
});

// ==================== INITIALIZATION ====================

console.log('🌹 Welcome to Modern Romance - A Journey of Hearts 🌹');
console.log('Scroll to explore the experience...');

// Optional: Add page load event for future analytics
window.addEventListener('load', () => {
    // Trigger any post-load optimizations
    console.log('✨ Page fully loaded and optimized');
});

// ==================== PERFORMANCE OPTIMIZATION ====================

// Throttle scroll events for better performance
let ticking = false;

window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            // Perform scroll-based calculations here
            ticking = false;
        });
        ticking = true;
    }
});
