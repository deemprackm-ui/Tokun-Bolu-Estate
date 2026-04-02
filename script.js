/**
 * BOLU, TOKUN & CO. - PREMIUM PORTFOLIO
 * Interactive Elements & Scroll Animations
 * 
 * Features:
 * - GSAP-style scroll reveal animations
 * - Smooth scroll navigation
 * - Mobile menu toggle
 * - Form handling
 * - Intersection Observer for performance
 */

(function() {
    'use strict';

    // ============================================
    // CONFIGURATION
    // ============================================
    
    const CONFIG = {
        // Animation settings
        revealOffset: 0.15, // Trigger animation when 15% of element is visible
        revealDelay: 100,   // Stagger delay between elements
        
        // Navigation settings
        navScrollThreshold: 100,
        
        // Smooth scroll settings
        smoothScrollDuration: 800,
        
        // Performance settings
        throttleDelay: 16, // ~60fps
    };

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================

    /**
     * Throttle function for performance optimization
     * @param {Function} func - Function to throttle
     * @param {number} limit - Time limit in milliseconds
     * @returns {Function} Throttled function
     */
    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Debounce function for resize events
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function} Debounced function
     */
    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }

    /**
     * Easing function for smooth animations
     * @param {number} t - Time (0-1)
     * @returns {number} Eased value
     */
    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    // ============================================
    // SCROLL REVEAL ANIMATION SYSTEM
    // ============================================

    class ScrollReveal {
        constructor() {
            this.elements = [];
            this.observer = null;
            this.init();
        }

        init() {
            // Check for reduced motion preference
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            
            if (prefersReducedMotion) {
                // Show all elements immediately without animation
                document.querySelectorAll('[data-reveal]').forEach(el => {
                    el.style.opacity = '1';
                    el.style.transform = 'none';
                });
                return;
            }

            this.setupObserver();
            this.collectElements();
        }

        setupObserver() {
            const options = {
                root: null,
                rootMargin: '0px',
                threshold: CONFIG.revealOffset
            };

            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.revealElement(entry.target);
                        this.observer.unobserve(entry.target);
                    }
                });
            }, options);
        }

        collectElements() {
            const elements = document.querySelectorAll('[data-reveal]');
            elements.forEach(el => {
                // Set initial state
                el.style.opacity = '0';
                this.setInitialTransform(el);
                this.observer.observe(el);
            });
        }

        setInitialTransform(element) {
            const revealType = element.dataset.reveal;
            
            switch(revealType) {
                case 'fade-up':
                    element.style.transform = 'translateY(40px)';
                    break;
                case 'fade-down':
                    element.style.transform = 'translateY(-40px)';
                    break;
                case 'fade-left':
                    element.style.transform = 'translateX(40px)';
                    break;
                case 'fade-right':
                    element.style.transform = 'translateX(-40px)';
                    break;
                case 'fade-scale':
                    element.style.transform = 'scale(0.95)';
                    break;
                default:
                    element.style.transform = 'translateY(30px)';
            }
            
            // Add transition
            element.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
        }

        revealElement(element) {
            const delay = parseInt(element.dataset.delay) || 0;
            
            setTimeout(() => {
                element.style.opacity = '1';
                element.style.transform = 'none';
                element.classList.add('revealed');
            }, delay);
        }
    }

    // ============================================
    // NAVIGATION SYSTEM
    // ============================================

    class Navigation {
        constructor() {
            this.nav = document.getElementById('nav');
            this.navToggle = document.getElementById('navToggle');
            this.navMenu = document.getElementById('navMenu');
            this.navLinks = document.querySelectorAll('.nav-link');
            
            this.init();
        }

        init() {
            this.handleScroll();
            this.setupMobileMenu();
            this.setupSmoothScroll();
            this.setupActiveLink();
        }

        /**
         * Handle navigation background on scroll
         */
        handleScroll() {
            const scrollHandler = throttle(() => {
                const scrollY = window.scrollY;
                
                if (scrollY > CONFIG.navScrollThreshold) {
                    this.nav.classList.add('scrolled');
                } else {
                    this.nav.classList.remove('scrolled');
                }
            }, CONFIG.throttleDelay);

            window.addEventListener('scroll', scrollHandler, { passive: true });
        }

        /**
         * Mobile menu toggle functionality
         */
        setupMobileMenu() {
            if (!this.navToggle || !this.navMenu) return;

            this.navToggle.addEventListener('click', () => {
                this.navToggle.classList.toggle('active');
                this.navMenu.classList.toggle('active');
                document.body.classList.toggle('menu-open');
            });

            // Close menu when clicking a link
            this.navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    this.navToggle.classList.remove('active');
                    this.navMenu.classList.remove('active');
                    document.body.classList.remove('menu-open');
                });
            });
        }

        /**
         * Smooth scroll to anchor links
         */
        setupSmoothScroll() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', (e) => {
                    const href = anchor.getAttribute('href');
                    if (href === '#') return;
                    
                    const target = document.querySelector(href);
                    if (!target) return;

                    e.preventDefault();
                    
                    const navHeight = this.nav.offsetHeight;
                    const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;
                    
                    this.smoothScrollTo(targetPosition, CONFIG.smoothScrollDuration);
                });
            });
        }

        /**
         * Custom smooth scroll implementation
         * @param {number} targetPosition - Target scroll position
         * @param {number} duration - Animation duration
         */
        smoothScrollTo(targetPosition, duration) {
            const startPosition = window.scrollY;
            const distance = targetPosition - startPosition;
            const startTime = performance.now();

            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = easeOutCubic(progress);
                
                window.scrollTo(0, startPosition + distance * eased);

                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };

            requestAnimationFrame(animate);
        }

        /**
         * Update active navigation link based on scroll position
         */
        setupActiveLink() {
            const sections = document.querySelectorAll('section[id]');
            
            const updateActiveLink = throttle(() => {
                const scrollY = window.scrollY;
                const navHeight = this.nav.offsetHeight;

                sections.forEach(section => {
                    const sectionTop = section.offsetTop - navHeight - 100;
                    const sectionHeight = section.offsetHeight;
                    const sectionId = section.getAttribute('id');

                    if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                        this.navLinks.forEach(link => {
                            link.classList.remove('active');
                            if (link.getAttribute('href') === `#${sectionId}`) {
                                link.classList.add('active');
                            }
                        });
                    }
                });
            }, CONFIG.throttleDelay);

            window.addEventListener('scroll', updateActiveLink, { passive: true });
        }
    }

    // ============================================
    // FORM HANDLING
    // ============================================

    class ContactForm {
        constructor() {
            this.form = document.getElementById('contactForm');
            this.init();
        }

        init() {
            if (!this.form) return;

            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
            this.setupInputAnimations();
        }

        handleSubmit(e) {
            e.preventDefault();
            
            const formData = new FormData(this.form);
            const data = Object.fromEntries(formData);
            
            // Validate form
            if (!this.validateForm(data)) return;

            // Show success message (in production, this would send to server)
            this.showMessage('Thank you for your message. We will get back to you shortly.', 'success');
            
            // Reset form
            this.form.reset();
        }

        validateForm(data) {
            const required = ['name', 'email', 'message'];
            
            for (const field of required) {
                if (!data[field] || data[field].trim() === '') {
                    this.showMessage(`Please fill in the ${field} field.`, 'error');
                    return false;
                }
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(data.email)) {
                this.showMessage('Please enter a valid email address.', 'error');
                return false;
            }

            return true;
        }

        showMessage(message, type) {
            // Remove existing messages
            const existingMessage = this.form.querySelector('.form-message');
            if (existingMessage) existingMessage.remove();

            // Create message element
            const messageEl = document.createElement('div');
            messageEl.className = `form-message form-message--${type}`;
            messageEl.textContent = message;
            
            // Style the message
            messageEl.style.cssText = `
                padding: 1rem;
                margin-top: 1rem;
                font-size: 0.875rem;
                animation: fadeIn 0.3s ease;
                ${type === 'success' 
                    ? 'background-color: #d4edda; color: #155724; border: 1px solid #c3e6cb;' 
                    : 'background-color: #f8d7da; color: #721c24; border: 1px solid #f5c6cb;'}
            `;

            this.form.appendChild(messageEl);

            // Auto-remove success messages
            if (type === 'success') {
                setTimeout(() => {
                    messageEl.style.opacity = '0';
                    setTimeout(() => messageEl.remove(), 300);
                }, 5000);
            }
        }

        setupInputAnimations() {
            const inputs = this.form.querySelectorAll('input, textarea');
            
            inputs.forEach(input => {
                // Add focus animation
                input.addEventListener('focus', () => {
                    input.parentElement.classList.add('focused');
                });
                
                input.addEventListener('blur', () => {
                    input.parentElement.classList.remove('focused');
                });
            });
        }
    }

    // ============================================
    // PARALLAX EFFECTS
    // ============================================

    class ParallaxEffects {
        constructor() {
            this.heroBg = document.querySelector('.hero-bg');
            this.init();
        }

        init() {
            if (!this.heroBg) return;
            
            // Check for touch device (disable parallax on mobile)
            const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
            if (isTouchDevice) return;

            const parallaxHandler = throttle(() => {
                const scrollY = window.scrollY;
                const heroHeight = this.heroBg.parentElement.offsetHeight;
                
                if (scrollY < heroHeight) {
                    const parallaxValue = scrollY * 0.5;
                    this.heroBg.style.transform = `translateY(${parallaxValue}px)`;
                }
            }, CONFIG.throttleDelay);

            window.addEventListener('scroll', parallaxHandler, { passive: true });
        }
    }

    // ============================================
    // COUNTER ANIMATION
    // ============================================

    class CounterAnimation {
        constructor() {
            this.counters = document.querySelectorAll('.stats-number');
            this.init();
        }

        init() {
            if (this.counters.length === 0) return;

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            this.counters.forEach(counter => observer.observe(counter));
        }

        animateCounter(element) {
            const text = element.textContent;
            const number = parseInt(text.replace(/\D/g, ''));
            const suffix = text.replace(/[0-9]/g, '');
            const duration = 2000;
            const startTime = performance.now();

            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = easeOutCubic(progress);
                const current = Math.floor(number * eased);

                element.textContent = current + suffix;

                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };

            requestAnimationFrame(animate);
        }
    }

    // ============================================
    // PROPERTY CARD HOVER EFFECTS
    // ============================================

    class PropertyCards {
        constructor() {
            this.cards = document.querySelectorAll('.property-card');
            this.init();
        }

        init() {
            this.cards.forEach(card => {
                const image = card.querySelector('.property-image img');
                if (!image) return;

                card.addEventListener('mouseenter', () => {
                    image.style.transform = 'scale(1.1)';
                });

                card.addEventListener('mouseleave', () => {
                    image.style.transform = 'scale(1)';
                });
            });
        }
    }

    // ============================================
    // LAZY LOADING FOR IMAGES
    // ============================================

    class LazyLoader {
        constructor() {
            this.images = document.querySelectorAll('img[loading="lazy"]');
            this.init();
        }

        init() {
            if ('loading' in HTMLImageElement.prototype) {
                // Native lazy loading is supported
                return;
            }

            // Fallback for browsers without native lazy loading
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src || img.src;
                        observer.unobserve(img);
                    }
                });
            });

            this.images.forEach(img => observer.observe(img));
        }
    }

    // ============================================
    // INITIALIZATION
    // ============================================

    function init() {
        // Initialize all modules
        new ScrollReveal();
        new Navigation();
        new ContactForm();
        new ParallaxEffects();
        new CounterAnimation();
        new PropertyCards();
        new LazyLoader();

        // Add CSS animation keyframes
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            body.menu-open {
                overflow: hidden;
            }
        `;
        document.head.appendChild(style);

        console.log('🎨 Bolu, Tokun & Co. - Premium Portfolio Loaded');
    }

    // Run initialization when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
