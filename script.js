/* ==========================================================
   Ian Wanderley · Portfolio
   Smooth scroll, scroll-spy nav, reveal animations, mobile menu.
   ========================================================== */

(() => {
  'use strict';

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Nav: scrolled state + mobile toggle ---------- */
  const nav = document.querySelector('.nav');
  const navMenu = document.querySelector('.nav__menu');
  const navToggle = document.querySelector('.nav__toggle');

  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    const closeMenu = () => {
      navMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    };
    navMenu.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  /* ---------- Scroll-spy: highlight current section in nav ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__menu a');

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const matches = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', matches);
      if (matches) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        // pick the entry currently most in view
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealTargets = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealTargets.length) {
    const reveal = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
    );
    revealTargets.forEach((el) => reveal.observe(el));
  } else {
    // Fallback: just show everything
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Gameplay loops: play while on screen, with a pause button ---------- */
  // Without JS, or with reduced motion, the poster frame is all that shows.
  const loops = document.querySelectorAll('video.project__loop');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (loops.length && !reduceMotion && 'IntersectionObserver' in window) {
    const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>';
    const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';

    loops.forEach((video) => {
      video.muted = true; // some WebKit builds only autoplay when muted is set from JS too
      video.dataset.userPaused = 'false';
      const title = video.closest('.project')?.querySelector('h3')?.textContent.trim() || 'Project';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'project__loop-toggle';

      // The label follows what the video is really doing, so a blocked autoplay shows "Play"
      const render = () => {
        const paused = video.paused;
        button.innerHTML = (paused ? ICON_PLAY : ICON_PAUSE) + (paused ? 'Play' : 'Pause');
        button.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} ${title} gameplay video`);
      };
      button.addEventListener('click', () => {
        if (video.paused) {
          video.dataset.userPaused = 'false';
          video.preload = 'auto';
          video.play().catch(render);
        } else {
          video.dataset.userPaused = 'true';
          video.pause();
        }
      });
      video.addEventListener('play', render);
      video.addEventListener('pause', render);
      render();
      video.parentElement.appendChild(button);
    });

    const watcher = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting && video.dataset.userPaused !== 'true') {
            video.preload = 'auto';
            video.play().catch(() => video.pause());
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.35 }
    );
    loops.forEach((video) => watcher.observe(video));
  }
})();
