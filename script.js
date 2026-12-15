/**
 * script.js – Shirley's Bridal Shower
 * Handles: navigation, countdown, floating decorations,
 *          scroll-reveal, RSVP form,
 *          back-to-top, active nav links.
 */

'use strict';

/* ============================================================
   UTILITY
   ============================================================ */

/** Returns a random number between min (inclusive) and max (exclusive). */
const rand = (min, max) => Math.random() * (max - min) + min;

/** Pads a number to two digits. */
const pad = (n) => String(Math.floor(n)).padStart(2, '0');

/* ============================================================
   1. NAVIGATION – sticky scroll, hamburger, active links
   ============================================================ */
(function initNavigation() {
  const navbar     = document.getElementById('navbar');
  const hamburger  = document.getElementById('hamburger');
  const navLinks   = document.getElementById('nav-links');
  const allLinks   = navLinks.querySelectorAll('.nav-link');

  /* ---- Sticky background on scroll ---- */
  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Hamburger menu ---- */
  function toggleMenu(open) {
    hamburger.classList.toggle('open', open);
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    // Prevent body scroll when menu is open
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('open');
    toggleMenu(!isOpen);
  });

  // Close menu when a link is clicked
  allLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      toggleMenu(false);
      hamburger.focus();
    }
  });

  /* ---- Smooth-scroll with offset for fixed navbar ---- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = navbar.offsetHeight;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH - 8;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---- Active nav link on scroll (IntersectionObserver) ---- */
  const sections = document.querySelectorAll('section[id], footer[id]');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        allLinks.forEach((link) => {
          link.classList.toggle('active', link.dataset.section === id);
        });
      });
    },
    {
      rootMargin: `-${navbar.offsetHeight + 10}px 0px -60% 0px`,
      threshold: 0,
    }
  );

  sections.forEach((s) => sectionObserver.observe(s));
})();

/* ============================================================
   2. COUNTDOWN TIMER
   ============================================================ */
(function initCountdown() {
  // 6 February 2027, 12:00 noon — arguments constructor = always local time
  const EVENT_DATE = new Date(2027, 1, 6, 12, 0, 0);

  const display   = document.getElementById('countdown-display');
  const celebrate = document.getElementById('countdown-celebrate');
  const daysEl    = document.getElementById('cd-days-num');
  const hoursEl   = document.getElementById('cd-hours-num');
  const minsEl    = document.getElementById('cd-minutes-num');
  const secsEl    = document.getElementById('cd-seconds-num');

  // Guard: if any element is missing, bail silently
  if (!display || !celebrate || !daysEl || !hoursEl || !minsEl || !secsEl) return;

  display.hidden   = false;
  celebrate.hidden = true;

  function tick() {
    const diff = EVENT_DATE.getTime() - Date.now();

    if (diff <= 0) {
      display.hidden   = true;
      celebrate.hidden = false;
      return;
    }

    const totalSecs = Math.floor(diff / 1000);
    const d = Math.floor(totalSecs / 86400);
    const h = Math.floor((totalSecs % 86400) / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;

    // Always update the text directly — no conditional skip
    daysEl.textContent  = String(d).padStart(2, '0');
    hoursEl.textContent = String(h).padStart(2, '0');
    minsEl.textContent  = String(m).padStart(2, '0');
    secsEl.textContent  = String(s).padStart(2, '0');
  }

  tick();
  setInterval(tick, 1000);
})();

/* ============================================================
   3. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');

  // Fallback: if IntersectionObserver never fires (e.g. hidden tab,
  // very small viewport) reveal everything after 800 ms so the page
  // is never permanently blank.
  const fallbackTimer = setTimeout(() => {
    revealEls.forEach((el) => el.classList.add('visible'));
  }, 800);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // Animate only once
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));

  // If all elements are revealed by the observer before the timer
  // fires, cancel the fallback.
  const cancelFallback = new MutationObserver(() => {
    const allVisible = Array.from(revealEls).every((el) =>
      el.classList.contains('visible')
    );
    if (allVisible) {
      clearTimeout(fallbackTimer);
      cancelFallback.disconnect();
    }
  });
  revealEls.forEach((el) =>
    cancelFallback.observe(el, { attributes: true, attributeFilter: ['class'] })
  );
})();

/* ============================================================
   4. FLOATING BUTTERFLIES & HEARTS
   ============================================================ */
(function initFloatingDecorations() {
  const container = document.getElementById('floating-container');
  const emojis    = ['🦋', '🌸', '🌺', '💕', '💗', '🌷', '✨', '🌼', '💫'];

  let active = 0;
  const MAX_ACTIVE = 12;

  function spawnDecoration() {
    if (active >= MAX_ACTIVE) return;

    const el = document.createElement('span');
    el.classList.add('floating-deco');
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.setAttribute('aria-hidden', 'true');

    const size     = rand(1.1, 2.1);
    const left     = rand(2, 96);
    const duration = rand(8, 18);
    const delay    = rand(0, 4);

    el.style.left     = `${left}%`;
    el.style.bottom   = `-${size * 20}px`;
    el.style.fontSize = `${size}rem`;
    el.style.animationDuration = `${duration}s`;
    el.style.animationDelay    = `${delay}s`;

    container.appendChild(el);
    active++;

    el.addEventListener('animationend', () => {
      el.remove();
      active--;
    });
  }

  // Spawn initial batch
  for (let i = 0; i < 6; i++) spawnDecoration();

  // Keep spawning
  setInterval(spawnDecoration, 2200);
})();

/* ============================================================
   6. RSVP FORM VALIDATION
   ============================================================ */
(function initRSVP() {
  const form       = document.getElementById('rsvp-form');
  const successBox = document.getElementById('rsvp-success');
  const banner     = document.getElementById('rsvp-banner');
  const anotherBtn = document.getElementById('rsvp-another');
  const successMsg = document.getElementById('success-msg');

  if (!form) return;

  /* ---- Field references ---- */
  const nameInput   = document.getElementById('rsvp-name');
  const phoneInput  = document.getElementById('rsvp-phone');
  const guestsInput = document.getElementById('rsvp-guests');

  const nameErr     = document.getElementById('name-error');
  const phoneErr    = document.getElementById('phone-error');
  const guestsErr   = document.getElementById('guests-error');
  const attendErr   = document.getElementById('attendance-error');

  /* ---- Real-time radio styling ---- */
  const radioLabels = form.querySelectorAll('.radio-label');
  radioLabels.forEach((label) => {
    const input = label.querySelector('input[type="radio"]');
    input.addEventListener('change', () => {
      radioLabels.forEach((l) => l.classList.remove('selected'));
      label.classList.add('selected');
    });
  });

  /* ---- Validators ---- */
  function clearErrors() {
    [nameErr, phoneErr, guestsErr, attendErr].forEach((el) => { el.textContent = ''; });
    [nameInput, phoneInput, guestsInput].forEach((el) => el.classList.remove('error'));
    banner.hidden = true;
    banner.textContent = '';
  }

  function validateName() {
    const v = nameInput.value.trim();
    if (!v) {
      nameErr.textContent = 'Please enter your full name.';
      nameInput.classList.add('error');
      return false;
    }
    if (v.length < 2) {
      nameErr.textContent = 'Name must be at least 2 characters.';
      nameInput.classList.add('error');
      return false;
    }
    nameErr.textContent = '';
    nameInput.classList.remove('error');
    return true;
  }

  function validatePhone() {
    const v = phoneInput.value.trim();
    if (!v) {
      phoneErr.textContent = 'Please enter your contact number.';
      phoneInput.classList.add('error');
      return false;
    }
    // Allow digits, spaces, +, -, ()
    if (!/^[\d\s\+\-\(\)]{7,20}$/.test(v)) {
      phoneErr.textContent = 'Please enter a valid contact number.';
      phoneInput.classList.add('error');
      return false;
    }
    phoneErr.textContent = '';
    phoneInput.classList.remove('error');
    return true;
  }

  function validateGuests() {
    const v = parseInt(guestsInput.value, 10);
    if (!guestsInput.value || isNaN(v)) {
      guestsErr.textContent = 'Please enter the number of guests.';
      guestsInput.classList.add('error');
      return false;
    }
    if (v < 1) {
      guestsErr.textContent = 'At least 1 guest is required.';
      guestsInput.classList.add('error');
      return false;
    }
    if (v > 20) {
      guestsErr.textContent = 'Please contact the organiser for large groups (20+).';
      guestsInput.classList.add('error');
      return false;
    }
    guestsErr.textContent = '';
    guestsInput.classList.remove('error');
    return true;
  }

  function validateAttendance() {
    const selected = form.querySelector('input[name="attendance"]:checked');
    if (!selected) {
      attendErr.textContent = 'Please select your attendance.';
      return false;
    }
    attendErr.textContent = '';
    return true;
  }

  /* ---- Live validation on blur ---- */
  nameInput.addEventListener('blur',   validateName);
  phoneInput.addEventListener('blur',  validatePhone);
  guestsInput.addEventListener('blur', validateGuests);

  /* ---- Form submit ---- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const ok = validateName() & validatePhone() & validateGuests() & validateAttendance();
    // Note: bitwise & ensures all validators run (no short-circuit)

    if (!ok) {
      // Focus the first error field
      const firstError = form.querySelector('.error, [role="alert"]:not(:empty)');
      if (firstError) firstError.focus?.();
      return;
    }

    /* ---- All valid – collect data ---- */
    const data = {
      fullName:       nameInput.value.trim(),
      contactNumber:  phoneInput.value.trim(),
      numberOfGuests: parseInt(guestsInput.value, 10),
      attendance:     form.querySelector('input[name="attendance"]:checked').value,
    };

    /* ---- Build WhatsApp message and open it ---- */
    const isAttending = data.attendance === 'attending';

    let waMessage;
    if (isAttending) {
      waMessage =
        `Hi! I'd like to confirm my attendance at Shirley's Bridal Shower 🌸\n\n` +
        `Name: ${data.fullName}\n` +
        `Contact: ${data.contactNumber}\n` +
        `Number of guests: ${data.numberOfGuests}\n` +
        `Attendance: ✅ Yes, I'll be there!`;
    } else {
      waMessage =
        `Hi! I wanted to let you know about my RSVP for Shirley's Bridal Shower 🌸\n\n` +
        `Name: ${data.fullName}\n` +
        `Contact: ${data.contactNumber}\n` +
        `Attendance: 😔 Sorry, I can't make it`;
    }

    const waUrl = `https://wa.me/27793906761?text=${encodeURIComponent(waMessage)}`;
    window.open(waUrl, '_blank');

    /* ---- Show success message ---- */
    if (isAttending) {
      successMsg.textContent =
        `We're so excited to celebrate with you, ${data.fullName}! ` +
        `We've noted ${data.numberOfGuests} guest${data.numberOfGuests > 1 ? 's' : ''}. ` +
        'See you on 6 February 2027! 💕';
    } else {
      successMsg.textContent =
        `Thank you for letting us know, ${data.fullName}. ` +
        `We'll miss you on the day! Sending you love from afar. 💕`;
    }

    form.hidden       = true;
    successBox.hidden = false;
    successBox.focus();
  });

  /* ---- "Submit another RSVP" ---- */
  anotherBtn.addEventListener('click', () => {
    form.reset();
    radioLabels.forEach((l) => l.classList.remove('selected'));
    clearErrors();
    form.hidden       = false;
    successBox.hidden = true;
    nameInput.focus();
  });
})();

/* ============================================================
   7. BACK-TO-TOP BUTTON
   ============================================================ */
(function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  function toggleVisibility() {
    const show = window.scrollY > 400;
    btn.hidden = !show;
    btn.classList.toggle('visible', show);
  }

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ============================================================
   8. COPYRIGHT YEAR
   ============================================================ */
(function setCopyrightYear() {
  const el = document.getElementById('copy-year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ============================================================
   9. BRIDE PHOTO FALLBACK
   (Show placeholder if shirley.jpg doesn't load)
   ============================================================ */
(function initBridePhotoFallback() {
  const photo       = document.querySelector('.bride-photo');
  const placeholder = document.querySelector('.bride-placeholder');
  if (!photo || !placeholder) return;

  // If src is empty or the image fails to load, show placeholder
  if (!photo.src || photo.naturalWidth === 0) {
    photo.style.display      = 'none';
    placeholder.style.display = 'flex';
  }

  photo.addEventListener('error', () => {
    photo.style.display       = 'none';
    placeholder.style.display = 'flex';
  });

  photo.addEventListener('load', () => {
    if (photo.naturalWidth === 0) {
      photo.style.display       = 'none';
      placeholder.style.display = 'flex';
    }
  });
})();


