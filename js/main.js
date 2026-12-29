/**
 * main.js
 * Primary controller for navigation, mobile drawer,
 * active scroll link highlighting, and smooth back-to-top interaction.
 */

(function () {
  'use strict';

  function initApp() {
    /* -------------------------------------------------------------------------
       1. Mobile Navigation Drawer & Keyboard Accessibility
       ------------------------------------------------------------------------- */
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    function openMobileDrawer() {
      if (!mobileDrawer || !mobileToggle) return;
      mobileDrawer.classList.add('open');
      mobileToggle.setAttribute('aria-expanded', 'true');
      mobileDrawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeMobileDrawer() {
      if (!mobileDrawer || !mobileToggle) return;
      mobileDrawer.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileDrawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', () => {
        const isOpen = mobileDrawer.classList.contains('open');
        if (isOpen) {
          closeMobileDrawer();
        } else {
          openMobileDrawer();
        }
      });

      // Close drawer upon clicking any mobile navigation link
      mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
          closeMobileDrawer();
        });
      });

      // Keyboard Accessibility: Escape key closes the mobile drawer
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
          closeMobileDrawer();
          mobileToggle.focus();
        }
      });

      // Auto-close drawer if viewport resized wider than tablet breakpoint (1024px)
      window.addEventListener('resize', () => {
        if (window.innerWidth > 1024 && mobileDrawer.classList.contains('open')) {
          closeMobileDrawer();
        }
      }, { passive: true });
    }

    /* -------------------------------------------------------------------------
       2. Active Navigation Link Highlighting on Scroll & Click Handling
       ------------------------------------------------------------------------- */
    const trackedSectionIds = ['showreel', 'about', 'services', 'process', 'skills', 'experience', 'work', 'contact'];
    const desktopNavLinks = document.querySelectorAll('.desktop-nav .nav-link');
    const allNavLinks = document.querySelectorAll('.desktop-nav .nav-link, .mobile-nav-link');
    const siteHeader = document.getElementById('site-header');

    function applyActiveNav(activeId) {
      desktopNavLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (activeId && href === `#${activeId}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      mobileLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (activeId && href === `#${activeId}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }

    function updateActiveSection() {
      const headerH = siteHeader ? siteHeader.offsetHeight : 76;
      // Reading probe line located comfortably below the sticky header (~32% of viewport)
      const probeY = Math.max(headerH + 20, Math.min(window.innerHeight * 0.32, 280));

      // Guard for bottom of page: highlight Contact when reached
      const docHeight = document.documentElement.scrollHeight;
      const isAtBottom = (window.innerHeight + window.scrollY) >= (docHeight - 60);

      if (isAtBottom) {
        applyActiveNav('contact');
        return;
      }

      let activeId = null;
      const actionBanner = document.querySelector('.action-banner-section');
      const bannerHeight = actionBanner ? actionBanner.offsetHeight : 0;

      // Evaluate sections from bottom to top for deterministic, priority-correct detection
      for (let i = trackedSectionIds.length - 1; i >= 0; i--) {
        const id = trackedSectionIds[i];
        const el = document.getElementById(id);
        if (!el) continue;

        const rect = el.getBoundingClientRect();
        // For experience, bridge the callout banner before work begins
        const bottomThreshold = (id === 'experience') ? (rect.bottom + bannerHeight) : rect.bottom;

        if (rect.top <= probeY && bottomThreshold > headerH) {
          activeId = id;
          break;
        }
      }

      applyActiveNav(activeId);
    }

    // High-performance scroll listener throttled with requestAnimationFrame
    let scrollRafId = null;
    function onScrollCheckActive() {
      if (scrollRafId) return;
      scrollRafId = requestAnimationFrame(() => {
        updateActiveSection();
        scrollRafId = null;
      });
    }

    window.addEventListener('scroll', onScrollCheckActive, { passive: true });
    window.addEventListener('resize', onScrollCheckActive, { passive: true });

    // Robust IntersectionObserver integration with root margins offsetting the sticky header
    if ('IntersectionObserver' in window) {
      const headerH = siteHeader ? siteHeader.offsetHeight : 76;
      const sectionObserver = new IntersectionObserver(() => {
        updateActiveSection();
      }, {
        rootMargin: `-${headerH}px 0px -40% 0px`,
        threshold: [0, 0.1, 0.25, 0.5]
      });

      trackedSectionIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) sectionObserver.observe(el);
      });
    }

    // Accessible Smooth-scroll click handler with sticky header offset compensation
    allNavLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;

        const targetId = href.slice(1);
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;

        e.preventDefault();

        // Close mobile drawer if currently open
        if (mobileDrawer && mobileDrawer.classList.contains('open')) {
          closeMobileDrawer();
        }

        const headerH = siteHeader ? siteHeader.offsetHeight : 76;
        const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - headerH;

        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: 'smooth'
        });

        // Set active link immediately on click for snappy user feedback
        applyActiveNav(targetId);
      });
    });

    // Run initial active detection on page load
    updateActiveSection();

    /* -------------------------------------------------------------------------
       3. Back to Top Action
       ------------------------------------------------------------------------- */
    const backToTopBtn = document.getElementById('back-to-top-btn');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      });
    }

    /* -------------------------------------------------------------------------
       4. Header Blur & Border Depth on Scroll
       ------------------------------------------------------------------------- */
    const header = document.getElementById('site-header');
    if (header) {
      const updateHeaderScroll = () => {
        header.classList.toggle('header-scrolled', window.scrollY > 40);
      };
      window.addEventListener('scroll', updateHeaderScroll, { passive: true });
      updateHeaderScroll();
    }

    /* -------------------------------------------------------------------------
       5. Non-Hero Subtle Scroll Reveals (Progressive Enhancement)
       ------------------------------------------------------------------------- */
    function initScrollReveals() {
      // Respect user's motion preferences
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        return; // Retain 100% visibility, unshifted
      }

      if (!('IntersectionObserver' in window)) {
        return; // Fallback: elements remain fully visible
      }

      // Mark document ready to enable reveal transitions in CSS
      document.documentElement.classList.add('js-reveal-ready');

      const revealItems = document.querySelectorAll('.reveal-item');
      if (!revealItems.length) return;

      const revealObserver = new IntersectionObserver((entries, observer) => {
        let galleryCardCount = 0;
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const el = entry.target;
            // For gallery video cards in view, apply a subtle natural stagger
            if (el.classList.contains('video-card') && !el.classList.contains('is-revealed')) {
              el.style.transitionDelay = `${galleryCardCount * 50}ms`;
              galleryCardCount++;
            }
            el.classList.add('is-revealed');
            observer.unobserve(el);
          }
        });
      }, {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px'
      });

      revealItems.forEach(el => revealObserver.observe(el));
    }

    initScrollReveals();

    /* -------------------------------------------------------------------------
       6. Timeline Project Link Smooth Navigation & Spotlight
       ------------------------------------------------------------------------- */
    const timelineProjectLinks = document.querySelectorAll('.timeline-project-link');
    if (timelineProjectLinks.length) {
      timelineProjectLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          const targetSrc = link.getAttribute('data-project-src');
          if (!targetSrc) return;
          e.preventDefault();

          const workSection = document.getElementById('work');
          if (workSection) {
            workSection.scrollIntoView({ behavior: 'smooth' });
          }

          setTimeout(() => {
            const matchingCard = document.querySelector(`[data-src="${targetSrc}"]`);
            if (matchingCard) {
              // Auto-expand the All Works dropdown if the target card resides inside it
              const archivePanel = document.getElementById('all-works-panel');
              const archiveToggle = document.getElementById('all-works-toggle');
              if (archivePanel && archivePanel.hidden && archivePanel.contains(matchingCard) && archiveToggle) {
                archiveToggle.click();
              }
              // If currently hidden by category filter, activate 'All' tab
              if (matchingCard.classList.contains('hidden')) {
                const allFilterBtn = document.querySelector('.filter-btn[data-filter="all"]');
                if (allFilterBtn) allFilterBtn.click();
              }
              matchingCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
              matchingCard.classList.add('is-spotlighted');
              setTimeout(() => {
                matchingCard.classList.remove('is-spotlighted');
              }, 2200);
            }
          }, 450);
        });
      });
    }

    /* -------------------------------------------------------------------------
       7. Animated Professional Achievement Counters
       ------------------------------------------------------------------------- */
    /**
     * Centralized Configuration for Confirmed Professional Metrics
     * 1. 6+ YEARS OF EXPERIENCE
     * 2. 300+ VIDEOS EDITED
     * 3. 20+ BRANDS & PROGRAMS COMBINED
     */
    const ACHIEVEMENT_METRICS = {
      yearsExperience: 6,       // 6+ Years of Experience
      videosEdited: 300,        // 300+ Videos Edited
      brandsAndPrograms: 20     // 20+ Brands & Programs Combined
    };

    function initAchievementCounters() {
      const statsBanner = document.getElementById('experience-stats');
      if (!statsBanner) return;

      const counterElements = statsBanner.querySelectorAll('.stat-counter-number');
      if (!counterElements.length) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Helper to retrieve target metric value
      function getTargetValue(el) {
        const statId = el.getAttribute('data-stat-id');
        if (statId && ACHIEVEMENT_METRICS[statId] !== undefined) {
          return ACHIEVEMENT_METRICS[statId];
        }
        return parseInt(el.getAttribute('data-target'), 10) || 0;
      }

      // Accessibility / Reduced Motion Fallback: set final values immediately
      if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        counterElements.forEach(el => {
          el.textContent = getTargetValue(el);
        });
        return;
      }

      let hasAnimated = false;

      function animateCounter(el, target, duration, delay) {
        let startTime = null;

        function step(currentTime) {
          if (!startTime) startTime = currentTime;
          const elapsed = currentTime - startTime;

          if (elapsed < delay) {
            requestAnimationFrame(step);
            return;
          }

          const progress = Math.min((elapsed - delay) / duration, 1);
          // Smooth ease-out cubic deceleration: f(t) = 1 - (1 - t)^3
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(eased * target);

          el.textContent = current;

          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            el.textContent = target; // Ensure exact final integer
            const card = el.closest('.stat-counter-card');
            if (card) {
              card.classList.add('is-finished');
            }
          }
        }

        requestAnimationFrame(step);
      }

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !hasAnimated) {
            hasAnimated = true;
            observer.unobserve(entry.target);

            counterElements.forEach((el, index) => {
              const target = getTargetValue(el);
              // ~1.65s duration with 130ms sequential stagger (1.5-2s window)
              const duration = 1650;
              const delay = index * 130;

              animateCounter(el, target, duration, delay);
            });
          }
        });
      }, {
        threshold: 0.25,
        rootMargin: '0px 0px -40px 0px'
      });

      observer.observe(statsBanner);
    }

    initAchievementCounters();

    /* -------------------------------------------------------------------------
       8. Cinematic Card Pointer Spotlight (Signature Microinteraction)
       ------------------------------------------------------------------------- */
    function initCardSpotlight() {
      // Respect touch devices and reduced-motion preferences
      const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!isFinePointer || prefersReducedMotion) return;

      const interactiveCards = document.querySelectorAll(
        '.video-card, .featured-project-card, .process-card, .service-card, .timeline-item'
      );
      if (!interactiveCards.length) return;

      interactiveCards.forEach(card => {
        let isHovered = false;

        card.addEventListener('mouseenter', () => {
          isHovered = true;
        }, { passive: true });

        card.addEventListener('mouseleave', () => {
          isHovered = false;
          card.style.removeProperty('--spotlight-x');
          card.style.removeProperty('--spotlight-y');
        }, { passive: true });

        card.addEventListener('mousemove', (e) => {
          if (!isHovered) return;
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty('--spotlight-x', `${x}px`);
          card.style.setProperty('--spotlight-y', `${y}px`);
        }, { passive: true });
      });
    }

    initCardSpotlight();

    /* -------------------------------------------------------------------------
       9. Quick Email Copy Action with Feedback
       ------------------------------------------------------------------------- */
    function initEmailCopy() {
      const copyBtn = document.getElementById('btn-quick-copy');
      if (!copyBtn) return;

      const email = copyBtn.getAttribute('data-copy') || 'aneezrahumanar710@gmail.com';
      const feedbackText = copyBtn.querySelector('.copy-feedback-text');

      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(() => {
            if (feedbackText) feedbackText.textContent = 'Copied!';
            copyBtn.classList.add('copied');
            setTimeout(() => {
              if (feedbackText) feedbackText.textContent = 'Copy Address';
              copyBtn.classList.remove('copied');
            }, 2200);
          }).catch(() => {
            window.location.href = `mailto:${email}`;
          });
        } else {
          window.location.href = `mailto:${email}`;
        }
      });
    }

    initEmailCopy();

    /* -------------------------------------------------------------------------
       10. Cinema Showreel Video Player Controller
       ------------------------------------------------------------------------- */
    function initShowreelPlayer() {
      const container = document.getElementById('showreel-cinema-frame');
      const video = document.getElementById('showreel-player');
      const overlay = document.getElementById('showreel-overlay');
      const playBtn = document.getElementById('showreel-play-btn');
      const errorBanner = document.getElementById('showreel-error');

      if (!container || !video || !overlay) return;

      function startPlayback() {
        // Enable native controls upon interaction
        video.controls = true;

        // Ensure preload is set to load video stream upon gesture
        if (video.preload !== 'auto') {
          video.preload = 'auto';
        }

        // Hide overlay smoothly
        overlay.classList.add('is-playing');
        overlay.setAttribute('aria-hidden', 'true');

        // Play video
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.warn('Showreel playback notice:', err);
            if (video.paused) {
              overlay.classList.remove('is-playing');
              overlay.setAttribute('aria-hidden', 'false');
              video.controls = false;
            }
          });
        }
      }

      // Click on overlay or play button triggers playback
      overlay.addEventListener('click', () => {
        startPlayback();
      });

      if (playBtn) {
        playBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          startPlayback();
        });
      }

      // Keyboard accessibility (Space or Enter on overlay)
      overlay.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startPlayback();
        }
      });

      // Video event listeners
      video.addEventListener('play', () => {
        overlay.classList.add('is-playing');
        overlay.setAttribute('aria-hidden', 'true');
      });

      video.addEventListener('ended', () => {
        video.controls = false;
        overlay.classList.remove('is-playing');
        overlay.setAttribute('aria-hidden', 'false');
        const playTitle = overlay.querySelector('.play-caption-title');
        if (playTitle) {
          playTitle.textContent = 'REPLAY SHOWREEL';
        }
      });

      video.addEventListener('error', () => {
        if (errorBanner) {
          errorBanner.style.display = 'flex';
          errorBanner.setAttribute('aria-hidden', 'false');
        }
      });
    }

    initShowreelPlayer();

    /* -------------------------------------------------------------------------
       11. Interactive Creative Process Roadmap Controller
       ------------------------------------------------------------------------- */
    function initCreativeRoadmap() {
      const section = document.getElementById('process');
      const activeTrack = document.getElementById('route-active-track');
      const traveler = document.getElementById('roadmap-traveler');
      const hudStage = document.getElementById('hud-active-stage');
      const hudPct = document.getElementById('hud-progress-pct');
      const hudBar = document.getElementById('hud-progress-fill');
      const terminalBanner = document.getElementById('roadmap-terminal');
      const waypointGroups = document.querySelectorAll('.roadmap-waypoint-group');
      const dossierCards = document.querySelectorAll('.roadmap-dossier-card');

      if (!section) return;

      // Explicit State Model: NOT_STARTED -> ANIMATING -> COMPLETED
      const ROADMAP_STATES = {
        NOT_STARTED: 'NOT_STARTED',
        ANIMATING: 'ANIMATING',
        COMPLETED: 'COMPLETED'
      };

      // In-memory state tracking for current page instance (never persisted across reloads)
      let roadmapState = ROADMAP_STATES.NOT_STARTED;
      let maxProgress = 0;
      let sectionObserver = null;
      let rafId = null;

      const STAGES = [
        { num: '01', title: 'THE BRIEF', sub: 'Understand the Vision' },
        { num: '02', title: 'CREATIVE DIRECTION', sub: 'Establish Visual Language' },
        { num: '03', title: 'PRODUCTION', sub: 'Edit, Animate & Grade' },
        { num: '04', title: 'REFINEMENT', sub: 'Calibrate & Polish' },
        { num: '05', title: 'DELIVERY', sub: 'Final Handover' },
        { num: 'FINAL', title: 'PROJECT DELIVERED', sub: 'Broadcast & Launch Ready' }
      ];

      // Normalized progress thresholds for stage activation
      const THRESHOLDS = [0.15, 0.38, 0.60, 0.82, 0.96];

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // SVG Path length calibration
      let totalLength = 1250;
      if (activeTrack && typeof activeTrack.getTotalLength === 'function') {
        try {
          const measured = activeTrack.getTotalLength();
          if (measured > 0) totalLength = measured;
        } catch (e) {
          totalLength = 1250;
        }
      }

      if (activeTrack) {
        activeTrack.style.strokeDasharray = `${totalLength} ${totalLength}`;
        activeTrack.style.strokeDashoffset = prefersReducedMotion ? '0' : `${totalLength}`;
      }

      function setStageActive(stageIndex) {
        const safeIndex = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
        const stage = STAGES[safeIndex];

        if (hudStage) {
          hudStage.textContent = safeIndex === 5 
            ? 'DESTINATION // PROJECT DELIVERED' 
            : `STAGE ${stage.num} // ${stage.title}`;
        }

        // Update waypoint markers on SVG
        waypointGroups.forEach((wp, idx) => {
          if (idx < safeIndex) {
            wp.classList.add('is-passed');
            wp.classList.remove('is-active');
          } else if (idx === safeIndex) {
            wp.classList.add('is-active');
            wp.classList.remove('is-passed');
          } else {
            wp.classList.remove('is-active', 'is-passed');
          }
        });

        // Update dossier cards
        dossierCards.forEach((card, idx) => {
          if (idx < safeIndex) {
            card.classList.add('is-passed');
            card.classList.remove('is-active');
          } else if (idx === safeIndex) {
            card.classList.add('is-active');
            card.classList.remove('is-passed');
          } else {
            card.classList.remove('is-active', 'is-passed');
          }
        });

        if (terminalBanner) {
          if (safeIndex >= 4) {
            terminalBanner.classList.add('is-unlocked');
          } else {
            terminalBanner.classList.remove('is-unlocked');
          }
        }
      }

      function setCompletedState() {
        roadmapState = ROADMAP_STATES.COMPLETED;
        maxProgress = 1;

        section.setAttribute('data-roadmap-state', ROADMAP_STATES.COMPLETED);
        section.classList.add('is-roadmap-completed');

        // Lock route at 100% drawn
        if (activeTrack) {
          activeTrack.style.strokeDashoffset = '0';
        }

        // Position traveler at final destination beacon (progress = 1.0)
        if (traveler && activeTrack && totalLength > 0) {
          try {
            const pt = activeTrack.getPointAtLength(totalLength);
            traveler.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
            traveler.style.opacity = '1';
          } catch (err) {}
        }

        // Lock HUD to 100%
        if (hudPct) hudPct.textContent = '100%';
        if (hudBar) hudBar.style.width = '100%';

        // Unlock stage 5 / destination
        setStageActive(5);

        // Clean up listeners - once completed, no more scroll processing needed
        window.removeEventListener('scroll', onScroll);
        if (sectionObserver) {
          sectionObserver.disconnect();
          sectionObserver = null;
        }
      }

      // Accessibility: Reduced Motion immediate completion
      if (prefersReducedMotion) {
        setCompletedState();
        return;
      }

      // Initialize default in-memory state
      section.setAttribute('data-roadmap-state', ROADMAP_STATES.NOT_STARTED);
      if (hudPct) hudPct.textContent = '0%';
      if (hudBar) hudBar.style.width = '0%';
      if (hudStage) hudStage.textContent = 'STAGE 01 // THE BRIEF';
      setStageActive(0);

      function updateRoadmapVisuals(progress) {
        // Animate SVG path stroke
        if (activeTrack && totalLength > 0) {
          const offset = totalLength * (1 - progress);
          activeTrack.style.strokeDashoffset = `${offset.toFixed(1)}`;
        }

        // Move traveler along the bezier path
        if (traveler && activeTrack && totalLength > 0) {
          const pointDist = progress * totalLength;
          try {
            const pt = activeTrack.getPointAtLength(pointDist);
            traveler.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
            traveler.style.opacity = progress > 0.02 ? '1' : '0.4';
          } catch (err) {}
        }

        // Update HUD percentage
        const percentInt = Math.round(progress * 100);
        if (hudPct) hudPct.textContent = `${percentInt}%`;
        if (hudBar) hudBar.style.width = `${percentInt}%`;

        // Determine active stage
        let currentStageIndex = 0;
        if (progress < THRESHOLDS[0]) {
          currentStageIndex = 0;
        } else if (progress < THRESHOLDS[1]) {
          currentStageIndex = 1;
        } else if (progress < THRESHOLDS[2]) {
          currentStageIndex = 2;
        } else if (progress < THRESHOLDS[3]) {
          currentStageIndex = 3;
        } else if (progress < THRESHOLDS[4]) {
          currentStageIndex = 4;
        } else {
          currentStageIndex = 5; // PROJECT DELIVERED
        }

        setStageActive(currentStageIndex);
      }

      function updateRoadmapOnScroll() {
        // Guard: Once COMPLETED is reached, scrolling back up must not return roadmap to NOT_STARTED or ANIMATING
        if (roadmapState === ROADMAP_STATES.COMPLETED) {
          return;
        }

        const rect = section.getBoundingClientRect();
        const windowHeight = window.innerHeight;

        // If user is already past the entire roadmap section (e.g. refreshed down-page or fast scroll)
        if (rect.bottom < windowHeight * 0.2) {
          setCompletedState();
          return;
        }

        // Active scroll travel trigger through the section
        const startTrigger = windowHeight * 0.70;
        const scrolled = startTrigger - rect.top;

        // If above the activation zone, stay in NOT_STARTED
        if (scrolled <= 0) {
          if (roadmapState === ROADMAP_STATES.NOT_STARTED) {
            return;
          }
        }

        // Transition from NOT_STARTED to ANIMATING
        if (roadmapState === ROADMAP_STATES.NOT_STARTED) {
          roadmapState = ROADMAP_STATES.ANIMATING;
          section.setAttribute('data-roadmap-state', ROADMAP_STATES.ANIMATING);
        }

        // Calculate total distance dynamically up to the terminal banner / end of roadmap
        let totalDistance = 0;
        if (terminalBanner && terminalBanner.offsetTop > 150) {
          totalDistance = Math.max(250, terminalBanner.offsetTop - windowHeight * 0.05);
        } else {
          totalDistance = Math.max(250, rect.height - windowHeight * 0.40);
        }

        const rawProgress = scrolled / totalDistance;
        // Monotonic progression: route progress does not reverse
        const progress = Math.max(maxProgress, Math.min(1, rawProgress));
        maxProgress = progress;

        if (progress >= 1.0) {
          setCompletedState();
        } else {
          updateRoadmapVisuals(progress);
        }
      }

      function onScroll() {
        if (roadmapState === ROADMAP_STATES.COMPLETED) return;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            updateRoadmapOnScroll();
            rafId = null;
          });
        }
      }

      function onResize() {
        if (roadmapState === ROADMAP_STATES.COMPLETED) {
          if (activeTrack) activeTrack.style.strokeDashoffset = '0';
          return;
        }
        onScroll();
      }

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });

      // IntersectionObserver integration for robust viewport tracking
      if ('IntersectionObserver' in window) {
        sectionObserver = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (roadmapState === ROADMAP_STATES.COMPLETED) {
              if (sectionObserver) sectionObserver.disconnect();
              return;
            }
            // If section is scrolled past from top to bottom
            if (entry.boundingClientRect.bottom < 0) {
              setCompletedState();
            } else if (entry.isIntersecting) {
              updateRoadmapOnScroll();
            }
          });
        }, {
          threshold: [0, 0.25, 0.5, 0.75, 1.0]
        });

        sectionObserver.observe(section);
      }

      // Interactive Click Handlers on Cards & Waypoints
      dossierCards.forEach((card, idx) => {
        card.addEventListener('click', () => {
          if (roadmapState === ROADMAP_STATES.COMPLETED) return;
          setStageActive(idx);
        });
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (roadmapState === ROADMAP_STATES.COMPLETED) return;
            setStageActive(idx);
          }
        });
      });

      waypointGroups.forEach((wp, idx) => {
        wp.addEventListener('click', () => {
          const matchingCard = dossierCards[idx];
          if (matchingCard) {
            matchingCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          if (roadmapState === ROADMAP_STATES.COMPLETED) return;
          setStageActive(idx);
        });
      });

      // Initial execution pass
      updateRoadmapOnScroll();
    }

    initCreativeRoadmap();

    /* -------------------------------------------------------------------------
       7. Theme Controller (Light Mode & Dark Mode with Persistence)
       ------------------------------------------------------------------------- */
    function initThemeSystem() {
      const STORAGE_KEY = 'ar_portfolio_theme';
      const themeToggleBtn = document.getElementById('theme-toggle');
      const mobileThemeBtn = document.getElementById('mobile-theme-toggle');
      const drawerThemeBtn = document.getElementById('mobile-drawer-theme');
      const metaThemeColor = document.querySelector('meta[name="theme-color"]');

      function getCurrentTheme() {
        return document.documentElement.getAttribute('data-theme') || 'dark';
      }

      function updateUI(theme) {
        const isLight = theme === 'light';
        const nextModeLabel = isLight ? 'Switch to dark mode' : 'Switch to light mode';
        const currentModeName = isLight ? 'Light Mode' : 'Dark Mode';

        [themeToggleBtn, mobileThemeBtn].forEach(btn => {
          if (btn) {
            btn.setAttribute('aria-label', nextModeLabel);
            btn.setAttribute('title', nextModeLabel);
          }
        });

        if (drawerThemeBtn) {
          drawerThemeBtn.setAttribute('aria-label', nextModeLabel);
          const statusText = drawerThemeBtn.querySelector('.mobile-theme-status-text');
          if (statusText) statusText.textContent = currentModeName;
        }

        if (metaThemeColor) {
          metaThemeColor.setAttribute('content', isLight ? '#F8F7F4' : '#080808');
        }
      }

      function setTheme(newTheme, persist) {
        document.documentElement.setAttribute('data-theme', newTheme);
        if (persist) {
          try {
            localStorage.setItem(STORAGE_KEY, newTheme);
          } catch (e) {
            // Ignore private mode or storage quota errors
          }
        }
        updateUI(newTheme);
        window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: newTheme } }));
      }

      function toggleTheme() {
        const current = getCurrentTheme();
        const targetTheme = current === 'light' ? 'dark' : 'light';
        setTheme(targetTheme, true);
      }

      // Initialize UI to match document attribute
      updateUI(getCurrentTheme());

      // Attach click listeners to all theme buttons
      [themeToggleBtn, mobileThemeBtn, drawerThemeBtn].forEach(btn => {
        if (btn) {
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleTheme();
          });
        }
      });
    }

    initThemeSystem();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
