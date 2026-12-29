/**
 * video-gallery.js
 * High-performance project gallery controller with category filtering,
 * lazy-loaded media previews, and an accessible modal lightbox player
 * supporting both video playback and high-resolution graphic design viewing.
 */

(function () {
  'use strict';

  function initVideoGallery() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryCards = document.querySelectorAll('.video-grid .video-card');
    const featuredCards = document.querySelectorAll('.featured-project-card');
    const allInteractiveCards = document.querySelectorAll('[data-lightbox-trigger]');
    
    const modal = document.getElementById('video-modal');
    const modalContainer = modal ? modal.querySelector('.video-modal-container') : null;
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalScreen = document.getElementById('modal-screen');
    const modalTitle = document.getElementById('modal-title');
    const modalCat = document.getElementById('modal-cat');
    const modalDesc = document.getElementById('modal-desc');
    const modalMetaGrid = document.getElementById('modal-meta-grid');
    const modalRole = document.getElementById('modal-role');
    const modalApproach = document.getElementById('modal-approach');
    const modalDeliverable = document.getElementById('modal-deliverable');

    const archiveToggle = document.getElementById('all-works-toggle');
    const archivePanel = document.getElementById('all-works-panel');
    const archiveActionLabel = document.getElementById('all-works-action-label');
    const archiveCollapseBtn = document.getElementById('all-works-collapse-btn');

    let previousActiveElement = null;

    /* -------------------------------------------------------------------------
       0. Collapsible All Works Archive Dropdown
       ------------------------------------------------------------------------- */
    function setArchiveExpanded(isExpanded) {
      if (!archiveToggle || !archivePanel) return;

      archiveToggle.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      archiveToggle.classList.toggle('is-open', isExpanded);

      if (archiveActionLabel) {
        archiveActionLabel.textContent = isExpanded ? 'Hide Archive' : 'Explore Archive';
      }

      if (isExpanded) {
        archivePanel.hidden = false;
        archivePanel.classList.add('is-open');

        // Ensure nested reveal-items are immediately visible when expanded
        archivePanel.querySelectorAll('.reveal-item').forEach(el => {
          el.classList.add('is-revealed');
          el.style.transitionDelay = '0ms';
        });
      } else {
        archivePanel.classList.remove('is-open');
        archivePanel.hidden = true;
      }
    }

    if (archiveToggle && archivePanel) {
      // Default to collapsed on page load so Spotlight stays clean
      setArchiveExpanded(archiveToggle.getAttribute('aria-expanded') === 'true');

      archiveToggle.addEventListener('click', () => {
        const currentlyOpen = archiveToggle.getAttribute('aria-expanded') === 'true';
        setArchiveExpanded(!currentlyOpen);
      });

      if (archiveCollapseBtn) {
        archiveCollapseBtn.addEventListener('click', () => {
          setArchiveExpanded(false);
          archiveToggle.scrollIntoView({ behavior: 'smooth', block: 'center' });
          archiveToggle.focus({ preventScroll: true });
        });
      }
    }

    /* -------------------------------------------------------------------------
       1. Category Filtering
       ------------------------------------------------------------------------- */
    if (filterButtons.length && galleryCards.length) {
      filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          // Update active filter button
          filterButtons.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');

          const filterValue = btn.getAttribute('data-filter') || 'all';

          galleryCards.forEach(card => {
            const category = card.getAttribute('data-category');
            if (filterValue === 'all' || category === filterValue) {
              card.classList.remove('hidden');
              card.setAttribute('aria-hidden', 'false');
              // Ensure displayed cards are immediately marked as revealed
              card.classList.add('is-revealed');
              card.style.transitionDelay = '0ms';
            } else {
              card.classList.add('hidden');
              card.setAttribute('aria-hidden', 'true');
            }
          });
        });
      });
    }

    /* -------------------------------------------------------------------------
       2. Lazy Loading of Video Metadata (First Frame Display)
       ------------------------------------------------------------------------- */
    if ('IntersectionObserver' in window) {
      const mediaObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const card = entry.target;
            const bgVideo = card.querySelector('.card-video-bg');
            if (bgVideo && bgVideo.preload === 'none') {
              bgVideo.preload = 'metadata';
            }
            const bgImg = card.querySelector('.card-image-bg');
            if (bgImg && bgImg.dataset.src) {
              bgImg.src = bgImg.dataset.src;
            }
            observer.unobserve(card);
          }
        });
      }, { rootMargin: '250px 0px' });

      galleryCards.forEach(card => mediaObserver.observe(card));
      featuredCards.forEach(card => mediaObserver.observe(card));
    }

    /* -------------------------------------------------------------------------
       3. Modal Lightbox Player (Videos & Graphic Design Artwork)
       ------------------------------------------------------------------------- */
    function openLightboxModal(card) {
      if (!modal || !modalScreen) return;

      previousActiveElement = document.activeElement;

      const mediaType = card.getAttribute('data-type') || 'video';
      const mediaSrc = card.getAttribute('data-src');
      const titleText = card.getAttribute('data-title') || 'Untitled Project';
      const aspect = card.getAttribute('data-aspect') || '16/9';
      const descText = card.getAttribute('data-desc') || '';
      const catText = card.querySelector('.video-cat-pill') ? card.querySelector('.video-cat-pill').textContent : (card.getAttribute('data-cat-label') || 'PROJECT');

      if (!mediaSrc) return;

      // Update meta information
      if (modalTitle) modalTitle.textContent = titleText;
      if (modalCat) modalCat.textContent = catText;
      if (modalDesc) modalDesc.textContent = descText;

      // Populate rich case-study metadata
      const roleText = card.getAttribute('data-role');
      const approachText = card.getAttribute('data-approach');
      const deliverableText = card.getAttribute('data-deliverable');

      if (modalMetaGrid) {
        if (roleText || approachText || deliverableText) {
          modalMetaGrid.style.display = 'grid';
          if (modalRole) modalRole.textContent = roleText || '—';
          if (modalApproach) modalApproach.textContent = approachText || '—';
          if (modalDeliverable) modalDeliverable.textContent = deliverableText || '—';
        } else {
          modalMetaGrid.style.display = 'none';
        }
      }

      // Reset and configure modal container aspect ratio classes
      if (modalContainer) {
        modalContainer.classList.remove('is-portrait', 'is-landscape', 'is-square', 'is-image');
        if (aspect === '9/16' || card.classList.contains('portrait')) {
          modalContainer.classList.add('is-portrait');
        } else if (aspect === '1/1' || aspect === '4/5' || card.classList.contains('standard')) {
          modalContainer.classList.add('is-square');
        } else {
          modalContainer.classList.add('is-landscape');
        }

        if (mediaType === 'image') {
          modalContainer.classList.add('is-image');
        }
      }

      // Clear previous modal contents
      modalScreen.innerHTML = '';

      if (mediaType === 'image') {
        const img = document.createElement('img');
        img.className = 'modal-active-image';
        img.src = mediaSrc;
        img.alt = titleText;
        modalScreen.appendChild(img);
      } else {
        const player = document.createElement('video');
        player.className = 'modal-active-video';
        player.src = mediaSrc;
        player.controls = true;
        player.autoplay = true;
        player.playsInline = true;
        modalScreen.appendChild(player);
      }

      // Show modal
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden'; // Prevent background page scroll

      // Focus close button for keyboard users
      if (modalCloseBtn) {
        setTimeout(() => modalCloseBtn.focus(), 50);
      }
    }

    function closeLightboxModal() {
      if (!modal) return;

      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = ''; // Restore page scrolling

      // Stop and clean up any playing media to prevent memory leaks
      if (modalScreen) {
        const player = modalScreen.querySelector('video');
        if (player) {
          player.pause();
          player.currentTime = 0;
          player.src = '';
          player.load();
        }
        modalScreen.innerHTML = '';
      }

      // Return keyboard focus to the triggering element
      if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
        previousActiveElement.focus();
      }
    }

    // Bind click and keyboard handlers to all interactive cards
    const bindCard = (card) => {
      card.addEventListener('click', () => openLightboxModal(card));
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      const title = card.getAttribute('data-title') || 'project';
      const type = card.getAttribute('data-type') || 'video';
      card.setAttribute('aria-label', `View ${type}: ${title}`);

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightboxModal(card);
        }
      });
    };

    // Deduplicate cards before binding to prevent duplicate click handlers
    const allCardsToBind = new Set([...galleryCards, ...featuredCards, ...allInteractiveCards]);
    allCardsToBind.forEach(bindCard);

    // Close button click
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeLightboxModal);
    }

    // Backdrop click outside modal container closes modal
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          closeLightboxModal();
        }
      });
    }

    // Escape key closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
        closeLightboxModal();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVideoGallery);
  } else {
    initVideoGallery();
  }
})();
