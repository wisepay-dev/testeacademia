import './style.css'

document.addEventListener('DOMContentLoaded', () => {
  
  // Check user preferences for animations
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     HERO ENTRANCE SEQUENCE
     ========================================================================== */
  const animateHero = () => {
    if (prefersReducedMotion) return; // Handled by CSS Fallback

    const items = document.querySelectorAll('.animate-hero-item');
    const visual = document.querySelector('.animate-hero-visual');
    const lines = document.querySelectorAll('.reveal-text');

    requestAnimationFrame(() => {
      // 1. Eyebrow & lines
      lines.forEach((line, index) => {
        line.style.transition = `transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${0.1 + (index * 0.1)}s`;
        line.style.transform = 'translateY(0)';
      });

      // 2. Fade items (description, buttons)
      items.forEach((item, index) => {
        if(item.querySelector('.reveal-text')) return; // Skip headline wrapper
        item.style.transition = `opacity 0.8s ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${0.4 + (index * 0.1)}s`;
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
      });

      // 3. Visual Reveal
      if (visual) {
        visual.style.transition = `clip-path 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.3s, opacity 0.5s ease 0.3s`;
        visual.style.opacity = '1';
        visual.style.clipPath = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
      }
    });
  };
  
  setTimeout(animateHero, 100);

  /* ==========================================================================
     SCROLL PROGRESS BAR
     ========================================================================== */
  const progressBar = document.querySelector('.scroll-progress');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!progressBar) return;
    if (!ticking) {
      requestAnimationFrame(() => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + '%';
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* ==========================================================================
     NAVBAR SHRINK ON SCROLL
     ========================================================================== */
  const navbar = document.getElementById('navbar');
  let navTicking = false;
  
  window.addEventListener('scroll', () => {
    if (!navTicking) {
      requestAnimationFrame(() => {
        if (window.scrollY > 50) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
        navTicking = false;
      });
      navTicking = true;
    }
  }, { passive: true });

  /* ==========================================================================
     MOBILE MENU
     ========================================================================== */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-cta');

  if (hamburger && mobileMenu) {
    const toggleMenu = () => {
      const isOpen = mobileMenu.classList.contains('is-open');
      if (isOpen) {
        mobileMenu.classList.remove('is-open');
        hamburger.classList.remove('active');
        mobileMenu.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      } else {
        mobileMenu.classList.add('is-open');
        hamburger.classList.add('active');
        mobileMenu.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden'; // Lock scroll
        
        // Stagger animation for links
        if (!prefersReducedMotion) {
          mobileLinks.forEach((link, index) => {
            link.style.opacity = '0';
            link.style.transform = 'translateY(20px)';
            setTimeout(() => {
              link.style.transition = 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
              link.style.opacity = '1';
              link.style.transform = 'translateY(0)';
            }, 200 + (index * 50));
          });
        }
      }
    };

    hamburger.addEventListener('click', toggleMenu);
    mobileLinks.forEach(link => {
      link.addEventListener('click', toggleMenu);
    });

    // Close on ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        toggleMenu();
      }
    });
  }

  /* ==========================================================================
     INTERSECTION OBSERVER (Reveal Elements)
     ========================================================================== */
  if (!prefersReducedMotion) {
    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1
    };

    const countUp = (el) => {
      const target = parseInt(el.getAttribute('data-target'), 10);
      const duration = 2000;
      const step = target / (duration / 16); 
      let current = 0;

      const updateCounter = () => {
        current += step;
        if (current < target) {
          el.innerText = Math.ceil(current);
          requestAnimationFrame(updateCounter);
        } else {
          el.innerText = target;
        }
      };
      updateCounter();
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          
          // Check if it has a count-up child
          const counter = entry.target.querySelector('.count-up');
          if (counter && !counter.classList.contains('counted')) {
            counter.classList.add('counted');
            countUp(counter);
          }
          
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    document.querySelectorAll('.reveal-fade-up, .reveal-clip').forEach(el => {
      revealObserver.observe(el);
    });
  }

  /* ==========================================================================
     PARALLAX EFFECT (Subtle Image scroll)
     ========================================================================== */
  if (!prefersReducedMotion) {
    const parallaxImages = document.querySelectorAll('.parallax-img');
    let parallaxTicking = false;
    
    window.addEventListener('scroll', () => {
      if (window.innerWidth < 1024) return;
      
      if (!parallaxTicking) {
        requestAnimationFrame(() => {
          parallaxImages.forEach(img => {
            const speed = 0.15;
            const rect = img.getBoundingClientRect();
            // Offset calculation preventing overflow
            const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * speed;
            // Cap the parallax offset so it doesn't break boundaries
            const maxOffset = 40;
            const cappedOffset = Math.max(Math.min(offset, maxOffset), -maxOffset);
            
            img.style.transform = `translateY(${cappedOffset}px)`;
          });
          parallaxTicking = false;
        });
        parallaxTicking = true;
      }
    }, { passive: true });
  }

  /* ==========================================================================
     CUSTOM CURSOR & MAGNETIC BUTTONS (Desktop Only)
     ========================================================================== */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorOutline = document.getElementById('cursor-outline');
  const isPointerFine = window.matchMedia('(pointer: fine)').matches;

  if (isPointerFine && cursorDot && cursorOutline) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let outlineX = mouseX;
    let outlineY = mouseY;
    let isMouseMoving = false;

    window.addEventListener('mousemove', (e) => {
      isMouseMoving = true;
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    }, { passive: true });

    const animateCursor = () => {
      if(isMouseMoving) {
        outlineX += (mouseX - outlineX) * 0.2;
        outlineY += (mouseY - outlineY) * 0.2;
        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;
      }
      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    const interactives = document.querySelectorAll('a, button, .interactive-img');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    // Magnetic Buttons (Super subtle, capped at 4px)
    const magneticBtns = document.querySelectorAll('.magnetic-btn');
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        const cappedX = Math.max(Math.min(x * 0.1, 4), -4);
        const cappedY = Math.max(Math.min(y * 0.1, 4), -4);

        btn.style.transform = `translate(${cappedX}px, ${cappedY}px)`;
      }, { passive: true });
      
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0px, 0px)';
      });
    });
  }

});
