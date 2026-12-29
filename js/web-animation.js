/**
 * web-animation.js
 * Cinematic Scroll-Controlled Video Hero & Shared Progress System
 *
 * Implements:
 * - Direct asset connection to stabilized hero video (assets/videos/hero-stable.mp4).
 * - Shared scroll-progress system coordinating video playback and HTML/CSS typography.
 * - Zero artificial transforms, zoom effects, or parallax shifts, preserving rock-solid face stability.
 * - Symmetrical bidirectional scrubbing: scrolling down advances video, scrolling up reverses it.
 * - Strict metadata load protection: seeking never begins before video metadata and readyState >= 1.
 * - Final frame preservation: video reaches its settled portrait frame at progress ~0.82 and holds
 *   crisp and rock-steady until and while the visitor scrolls into the next section.
 * - End-event guard preventing video EOF blanking, looping, or reset.
 * - Full prefers-reduced-motion accessibility support.
 */

(function () {
  'use strict';

  function initScrollVideoHero() {
    const container = document.getElementById('hero');
    const video = document.getElementById('hero-scroll-video');
    const introStage = document.getElementById('hero-intro-stage');
    const outroStage = document.getElementById('hero-outro-stage');
    const scrollCue = document.getElementById('hero-scroll-cue');

    if (!container || !video) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Guaranteed muted and paused state: never free-run autoplay independently
    video.muted = true;
    video.pause();

    // Start offset past the dark CRT warm-up frames (t = 0.50s)
    const START_TIME = 0.50;
    const END_BUFFER = 0.08;
    let safeDuration = 9.95;

    /* -------------------------------------------------------------------------
       1. Reduced-Motion Mode: Accessible Static Hero State
       ------------------------------------------------------------------------- */
    if (prefersReducedMotion) {
      const showSettledFrame = () => {
        try {
          const finalTime = Math.max(0, (video.duration || 10.03) - END_BUFFER);
          video.currentTime = finalTime;
        } catch (e) {
          // Gracefully ignore gesture errors in sandboxed modes
        }
      };

      if (video.readyState >= 1) {
        showSettledFrame();
      } else {
        video.addEventListener('loadedmetadata', showSettledFrame, { once: true });
      }

      if (introStage) introStage.style.display = 'none';
      if (outroStage) {
        outroStage.style.opacity = '1';
        outroStage.style.pointerEvents = 'auto';
        outroStage.style.visibility = 'visible';
        outroStage.setAttribute('aria-hidden', 'false');
      }
      if (scrollCue) scrollCue.style.display = 'none';
      return;
    }

    /* -------------------------------------------------------------------------
       2. Scroll Measurement & Normalized Progress
       ------------------------------------------------------------------------- */
    function getScrollProgress() {
      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalScrollable = container.offsetHeight - windowHeight;

      if (totalScrollable <= 0) return 0;

      // Distance scrolled down through the sticky container
      const scrolled = -rect.top;
      const rawProgress = scrolled / totalScrollable;

      // Strictly clamp between 0 (hero start) and 1 (climax / exit)
      return Math.max(0, Math.min(1, rawProgress));
    }

    /* -------------------------------------------------------------------------
       3. Shared Progress Controller & Interpolation Loop
       ------------------------------------------------------------------------- */
    let targetProgress = 0;
    let smoothedProgress = 0;
    let targetTime = START_TIME;
    let smoothedTime = START_TIME;
    let isSeeking = false;
    let rafId = null;
    let isMetadataReady = false;

    function applySeek(time) {
      // Rule 6: Strictly prevent seeking before metadata is loaded & readyState is valid
      if (!isMetadataReady || video.readyState < 1 || isNaN(time)) return;

      try {
        video.currentTime = time;
      } catch (err) {
        // Suppress transient seek collisions during rapid scrubbing
      }
    }

    function updateVisualLayers(progress) {
      // 1. Initial Masked Title Stage ("ANEEZ \n RAHUMAN.")
      // Smooth pure opacity dissolve without artificial zoom or parallax shifts
      if (introStage) {
        if (progress <= 0.16) {
          introStage.style.opacity = '1';
          introStage.style.visibility = 'visible';
          introStage.setAttribute('aria-hidden', 'false');
        } else if (progress < 0.46) {
          const fadeProgress = (progress - 0.16) / 0.30;
          introStage.style.opacity = Math.max(0, 1 - fadeProgress).toFixed(3);
          introStage.style.visibility = 'visible';
          introStage.setAttribute('aria-hidden', 'false');
        } else {
          introStage.style.opacity = '0';
          introStage.style.visibility = 'hidden';
          introStage.setAttribute('aria-hidden', 'true');
        }
      }

      // 2. Climax Outro Stage ("ANEEZ RAHUMAN M." + Roles + Tagline + CTAs)
      // Enters gracefully over the settled stabilized portrait
      if (outroStage) {
        if (progress <= 0.62) {
          outroStage.style.opacity = '0';
          outroStage.style.pointerEvents = 'none';
          outroStage.style.visibility = 'hidden';
          outroStage.setAttribute('aria-hidden', 'true');
        } else if (progress < 0.84) {
          const enterProgress = (progress - 0.62) / 0.22;
          outroStage.style.visibility = 'visible';
          outroStage.style.opacity = enterProgress.toFixed(3);
          outroStage.style.pointerEvents = enterProgress > 0.65 ? 'auto' : 'none';
          outroStage.setAttribute('aria-hidden', 'false');
        } else {
          outroStage.style.visibility = 'visible';
          outroStage.style.opacity = '1';
          outroStage.style.pointerEvents = 'auto';
          outroStage.setAttribute('aria-hidden', 'false');
        }
      }

      // 3. Scroll Cue Indicator
      if (scrollCue) {
        if (progress > 0.035) {
          scrollCue.classList.add('is-hidden');
        } else {
          scrollCue.classList.remove('is-hidden');
        }
      }
    }

    function animationTick() {
      // Symmetric lerp damping (0.16) for seamless scroll down AND scroll up
      const progressDiff = targetProgress - smoothedProgress;
      if (Math.abs(progressDiff) > 0.0005) {
        smoothedProgress += progressDiff * 0.16;
      } else {
        smoothedProgress = targetProgress;
      }

      // Rule 7: Map progress to video playback time.
      // Settles into the final stabilized frame at progress ~0.82 and firmly preserves it
      // across the remaining scroll range and through the transition into #about.
      const videoProgress = Math.min(1.0, smoothedProgress / 0.82);
      const totalRange = Math.max(0, safeDuration - START_TIME);
      targetTime = START_TIME + videoProgress * totalRange;

      const timeDiff = targetTime - smoothedTime;
      if (Math.abs(timeDiff) > 0.002) {
        smoothedTime += timeDiff * 0.18;
      } else {
        smoothedTime = targetTime;
      }

      // Only seek if metadata is loaded and seek delta is noticeable
      if (isMetadataReady && Math.abs(video.currentTime - smoothedTime) > 0.015) {
        if (!isSeeking || Math.abs(video.currentTime - smoothedTime) > 0.08) {
          applySeek(smoothedTime);
        }
      }

      // Update coordinated typography layers without artificial transforms
      updateVisualLayers(smoothedProgress);

      // Continue animation loop while settling
      if (Math.abs(progressDiff) > 0.0005 || Math.abs(timeDiff) > 0.002) {
        rafId = requestAnimationFrame(animationTick);
      } else {
        rafId = null;
      }
    }

    function onScrollUpdate() {
      targetProgress = getScrollProgress();

      if (!rafId) {
        rafId = requestAnimationFrame(animationTick);
      }
    }

    /* -------------------------------------------------------------------------
       4. Video Hardware Decoder Initialization & Metadata Safety
       ------------------------------------------------------------------------- */
    function onMetadataLoaded() {
      if (isMetadataReady) return;
      isMetadataReady = true;

      video.muted = true;
      video.pause();

      const duration = video.duration || 10.03;
      safeDuration = Math.max(START_TIME + 0.1, duration - END_BUFFER);

      // Initialize frame based on current scroll position
      targetProgress = getScrollProgress();
      smoothedProgress = targetProgress;
      const initialVideoP = Math.min(1.0, targetProgress / 0.82);
      smoothedTime = START_TIME + initialVideoP * Math.max(0, safeDuration - START_TIME);

      applySeek(smoothedTime);
      updateVisualLayers(smoothedProgress);

      // Warm up hardware decoder for instant bidirectional scrubbing
      const warmup = video.play();
      if (warmup !== undefined) {
        warmup.then(() => {
          video.pause();
          onScrollUpdate();
        }).catch(() => {
          onScrollUpdate();
        });
      } else {
        onScrollUpdate();
      }
    }

    video.addEventListener('seeking', () => {
      isSeeking = true;
    });

    video.addEventListener('seeked', () => {
      isSeeking = false;
      if (Math.abs(smoothedTime - video.currentTime) > 0.03) {
        applySeek(smoothedTime);
      }
    });

    // Guard: Preserve final frame and prevent any end-of-file blanking or looping
    video.addEventListener('ended', (e) => {
      e.preventDefault();
      applySeek(safeDuration);
    });

    // Handle all potential metadata readiness entry points
    if (video.readyState >= 1) {
      onMetadataLoaded();
    } else {
      video.addEventListener('loadedmetadata', onMetadataLoaded, { once: true });
      video.addEventListener('loadeddata', onMetadataLoaded, { once: true });
      video.addEventListener('canplay', onMetadataLoaded, { once: true });
    }

    video.addEventListener('error', () => {
      console.warn('Hero video failed to load, falling back to static visual state.');
      if (scrollCue) scrollCue.style.display = 'none';
      if (introStage) introStage.style.opacity = '1';
    });

    window.addEventListener('scroll', onScrollUpdate, { passive: true });
    window.addEventListener('resize', onScrollUpdate, { passive: true });

    // Initial state pass
    updateVisualLayers(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollVideoHero);
  } else {
    initScrollVideoHero();
  }
})();
