// Simple and reliable slideshow functionality
class SimpleSlideshow {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 8;
        this.slides = document.querySelectorAll('.slide');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.currentSlideSpan = document.getElementById('currentSlide');
        this.totalSlidesSpan = document.getElementById('totalSlides');
        this.progressBar = document.getElementById('progressBar');
        
        this.init();
    }

    init() {
        console.log('Initializing slideshow...');
        
        // Set total slides
        this.totalSlidesSpan.textContent = this.totalSlides;
        
        // Set initial state
        this.updateDisplay();
        
        // Add event listeners
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeypress(e));
        
        // Touch support for mobile
        this.addTouchSupport();
        
        console.log('Slideshow initialized with', this.totalSlides, 'slides');
    }

    nextSlide() {
        if (this.currentSlide < this.totalSlides) {
            this.currentSlide++;
            this.updateDisplay();
            console.log('Moved to slide', this.currentSlide);
        }
    }

    previousSlide() {
        if (this.currentSlide > 1) {
            this.currentSlide--;
            this.updateDisplay();
            console.log('Moved to slide', this.currentSlide);
        }
    }

    goToSlide(slideNumber) {
        if (slideNumber >= 1 && slideNumber <= this.totalSlides) {
            this.currentSlide = slideNumber;
            this.updateDisplay();
            console.log('Jumped to slide', this.currentSlide);
        }
    }

    updateDisplay() {
        // Update slide visibility
        this.slides.forEach((slide, index) => {
            if (index + 1 === this.currentSlide) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });
        
        // Update slide counter
        this.currentSlideSpan.textContent = this.currentSlide;
        
        // Update progress bar
        const progressWidth = (this.currentSlide / this.totalSlides) * 100;
        this.progressBar.style.width = progressWidth + '%';
        
        // Update navigation buttons
        this.prevBtn.disabled = this.currentSlide === 1;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides;
    }

    handleKeypress(event) {
        switch (event.key) {
            case 'ArrowRight':
            case ' ':
            case 'PageDown':
                event.preventDefault();
                this.nextSlide();
                break;
            case 'ArrowLeft':
            case 'PageUp':
                event.preventDefault();
                this.previousSlide();
                break;
            case 'Home':
                event.preventDefault();
                this.goToSlide(1);
                break;
            case 'End':
                event.preventDefault();
                this.goToSlide(this.totalSlides);
                break;
            case 'Escape':
                event.preventDefault();
                this.showHelp();
                break;
        }
        
        // Handle number keys 1-8
        if (event.key >= '1' && event.key <= '8') {
            event.preventDefault();
            const slideNum = parseInt(event.key);
            this.goToSlide(slideNum);
        }
    }

    addTouchSupport() {
        let startX = 0;
        let startY = 0;

        const slidesContainer = document.getElementById('slidesContainer');

        slidesContainer.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });

        slidesContainer.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;

            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;

            const diffX = startX - endX;
            const diffY = startY - endY;

            // Only trigger if horizontal swipe is more significant than vertical
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                if (diffX > 0) {
                    // Swiped left - go to next slide
                    this.nextSlide();
                } else {
                    // Swiped right - go to previous slide
                    this.previousSlide();
                }
            }

            // Reset
            startX = 0;
            startY = 0;
        });
    }

    showHelp() {
        const helpText = `
Creative Parking Solutions - Navigation Help

Current: Slide ${this.currentSlide} of ${this.totalSlides}

Keyboard Shortcuts:
• Arrow Keys or Space - Navigate slides
• Numbers 1-8 - Jump to specific slide
• Home - Go to first slide
• End - Go to last slide
• Escape - Show this help

Touch/Mouse:
• Click navigation buttons
• Swipe left/right on mobile
        `.trim();
        
        alert(helpText);
    }

    // Method to get current state (useful for debugging)
    getState() {
        return {
            currentSlide: this.currentSlide,
            totalSlides: this.totalSlides,
            isFirstSlide: this.currentSlide === 1,
            isLastSlide: this.currentSlide === this.totalSlides
        };
    }
}

// Auto-start functionality (optional)
class AutoStart {
    constructor(slideshow, intervalSeconds = 30) {
        this.slideshow = slideshow;
        this.intervalMs = intervalSeconds * 1000;
        this.autoInterval = null;
        this.isRunning = false;
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.autoInterval = setInterval(() => {
                if (this.slideshow.currentSlide < this.slideshow.totalSlides) {
                    this.slideshow.nextSlide();
                } else {
                    this.stop(); // Stop at the end
                }
            }, this.intervalMs);
            console.log('Auto-advance started');
        }
    }

    stop() {
        if (this.isRunning) {
            this.isRunning = false;
            if (this.autoInterval) {
                clearInterval(this.autoInterval);
                this.autoInterval = null;
            }
            console.log('Auto-advance stopped');
        }
    }

    toggle() {
        if (this.isRunning) {
            this.stop();
        } else {
            this.start();
        }
    }
}

// Simple analytics tracker
class SlideTracker {
    constructor(slideshow) {
        this.slideshow = slideshow;
        this.viewTimes = {};
        this.startTime = Date.now();
        this.currentSlideStartTime = Date.now();
        
        // Track initial slide
        this.trackSlideView(this.slideshow.currentSlide);
        
        // Override slideshow's updateDisplay to track slide changes
        const originalUpdate = this.slideshow.updateDisplay.bind(this.slideshow);
        this.slideshow.updateDisplay = () => {
            this.trackSlideView(this.slideshow.currentSlide);
            originalUpdate();
        };
    }

    trackSlideView(slideNumber) {
        const now = Date.now();
        
        // Record time spent on current slide
        if (this.currentSlideStartTime) {
            if (!this.viewTimes[slideNumber]) {
                this.viewTimes[slideNumber] = 0;
            }
            this.viewTimes[slideNumber] += now - this.currentSlideStartTime;
        }
        
        this.currentSlideStartTime = now;
        console.log('Tracked view for slide', slideNumber);
    }

    getStats() {
        const totalTime = Date.now() - this.startTime;
        const slidesViewed = Object.keys(this.viewTimes).length;
        
        return {
            totalSessionTime: Math.round(totalTime / 1000), // seconds
            slidesViewed: slidesViewed,
            averageTimePerSlide: Math.round(totalTime / slidesViewed / 1000), // seconds
            slideViewTimes: this.viewTimes
        };
    }
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Creative Parking Solutions slideshow...');
    
    // Create slideshow
    const slideshow = new SimpleSlideshow();
    
    // Optional: Create auto-advance (uncomment to enable)
    // const autoStart = new AutoStart(slideshow, 45); // 45 seconds per slide
    
    // Create analytics tracker
    const tracker = new SlideTracker(slideshow);
    
    // Make objects globally available for debugging
    window.slideshow = slideshow;
    // window.autoStart = autoStart;
    window.tracker = tracker;
    
    // Add some helpful console commands
    console.log('Slideshow ready! Available commands:');
    console.log('• slideshow.goToSlide(n) - Go to slide n');
    console.log('• slideshow.getState() - Get current state');
    console.log('• tracker.getStats() - Get viewing statistics');
    // console.log('• autoStart.start() - Start auto-advance');
    // console.log('• autoStart.stop() - Stop auto-advance');
    
    // Focus the slides container for keyboard navigation
    const slidesContainer = document.getElementById('slidesContainer');
    if (slidesContainer) {
        slidesContainer.setAttribute('tabindex', '0');
        slidesContainer.focus();
    }
    
    console.log('Creative Parking Solutions slideshow initialized successfully!');
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Page hidden - slideshow paused');
        // Could pause auto-advance here if enabled
    } else {
        console.log('Page visible - slideshow resumed');
        // Could resume auto-advance here if enabled
    }
});

// Handle errors gracefully
window.addEventListener('error', (e) => {
    console.error('Slideshow error:', e.error);
    alert('An error occurred with the slideshow. Please refresh the page.');
});

// Handle window resize (for responsive design)
window.addEventListener('resize', () => {
    console.log('Window resized - slideshow adapting');
    // No specific action needed, CSS handles responsiveness
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    console.log('Cleaning up slideshow resources...');
    if (window.tracker) {
        const stats = window.tracker.getStats();
        console.log('Final session stats:', stats);
    }
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        SimpleSlideshow,
        AutoStart,
        SlideTracker
    };
}