/* ============================================
   ILEEDEE TRADING ACADEMY — main.js
   Frontend only. Auth + payment simulated with localStorage.
   ============================================ */

(function () {
  'use strict';

  // ---------- Pricing (edit these) ----------
  const PLANS = {
    full: {
      id: 'full',
      name: 'Full Academy Access',
      price: 100000,
      currency: 'NGN',
      label: '₦100,000',
      description: 'All courses, videos, assignments and future updates.'
    },
    foundations: {
      id: 'foundations',
      name: 'Foundations Only',
      price: 50000,
      currency: 'NGN',
      label: '₦50,000',
      description: 'Foundations of Trading course only.'
    }
  };

  // ---------- Helpers ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem('ita_users') || '[]');
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem('ita_users', JSON.stringify(users));
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem('ita_session') || 'null');
    } catch {
      return null;
    }
  }

  function setSession(user) {
    if (user) {
      localStorage.setItem('ita_session', JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        paid: !!user.paid,
        plan: user.plan || null
      }));
    } else {
      localStorage.removeItem('ita_session');
    }
  }

  function updateUserPaid(userId, planId) {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return null;

    users[idx].paid = true;
    users[idx].plan = planId;
    users[idx].paidAt = new Date().toISOString();
    saveUsers(users);

    // Refresh session
    setSession(users[idx]);
    return users[idx];
  }

  function isDashboardPage() {
    return /dashboard\.html$/i.test(window.location.pathname) ||
      window.location.pathname.endsWith('/dashboard.html') ||
      !!$('#panel-videos');
  }

  function isPaymentPage() {
    return /payment\.html$/i.test(window.location.pathname) ||
      window.location.pathname.endsWith('/payment.html') ||
      !!$('#payment-form');
  }

  // ---------- Mobile nav ----------
  function initNav() {
    const toggle = $('.menu-toggle');
    const nav = $('.nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
      nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', nav.classList.contains('open'));
    });

    $$('.nav-links a, .nav-cta a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- Auth UI ----------
  function updateAuthUI() {
    const session = getSession();
    const loginBtn = $('#nav-login');
    const signupBtn = $('#nav-signup');
    const dashBtn = $('#nav-dashboard');
    const logoutBtn = $('#nav-logout');

    if (session) {
      if (loginBtn) loginBtn.classList.add('hidden');
      if (signupBtn) signupBtn.classList.add('hidden');
      if (dashBtn) {
        dashBtn.classList.remove('hidden');
        dashBtn.textContent = (session.name || 'Student').split(' ')[0];
      }
      if (logoutBtn) logoutBtn.classList.remove('hidden');
    } else {
      if (loginBtn) loginBtn.classList.remove('hidden');
      if (signupBtn) signupBtn.classList.remove('hidden');
      if (dashBtn) dashBtn.classList.add('hidden');
      if (logoutBtn) logoutBtn.classList.add('hidden');
    }
  }

  function initLogout() {
    const btn = $('#nav-logout');
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      setSession(null);
      window.location.href = 'index.html';
    });
  }

  // ---------- Signup ----------
  function initSignup() {
    const form = $('#signup-form');
    if (!form) return;

    if (getSession()) {
      window.location.href = 'dashboard.html';
      return;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(form);

      const nameEl = $('#name');
      const emailEl = $('#email');
      const passwordEl = $('#password');
      const confirmEl = $('#confirm');
      const termsEl = $('#terms');
      if (!nameEl || !emailEl || !passwordEl || !confirmEl) return;

      const name = nameEl.value.trim();
      const email = emailEl.value.trim().toLowerCase();
      const password = passwordEl.value;
      const confirm = confirmEl.value;
      const terms = termsEl ? termsEl.checked : false;

      let valid = true;
      if (name.length < 2) { showError('name', 'Please enter your full name'); valid = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('email', 'Enter a valid email address'); valid = false; }
      if (password.length < 6) { showError('password', 'Password must be at least 6 characters'); valid = false; }
      if (password !== confirm) { showError('confirm', 'Passwords do not match'); valid = false; }
      if (!terms) { showError('terms', 'You must accept the terms'); valid = false; }
      if (!valid) return;

      const users = getUsers();
      if (users.some(u => u.email === email)) {
        showAlert(form, 'An account with this email already exists.', 'error');
        return;
      }

      const newUser = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name,
        email,
        password, // demo only
        paid: false,
        plan: null,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      saveUsers(users);
      setSession(newUser);

      showAlert(form, 'Account created. Redirecting…', 'success');
      const btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 800);
    });
  }

  // ---------- Login ----------
  function initLogin() {
    const form = $('#login-form');
    if (!form) return;

    if (getSession()) {
      window.location.href = 'dashboard.html';
      return;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(form);

      const emailEl = $('#email');
      const passwordEl = $('#password');
      if (!emailEl || !passwordEl) return;

      const email = emailEl.value.trim().toLowerCase();
      const password = passwordEl.value;

      if (!email || !password) {
        showAlert(form, 'Please fill in both fields.', 'error');
        return;
      }

      const users = getUsers();
      const user = users.find(u => u.email === email && u.password === password);

      if (!user) {
        showAlert(form, 'Invalid email or password.', 'error');
        return;
      }

      // Ensure paid flag exists for older accounts
      if (typeof user.paid === 'undefined') user.paid = false;

      setSession(user);
      showAlert(form, 'Welcome back. Redirecting…', 'success');

      const btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 600);
    });
  }

  // ---------- Dashboard ----------
  function initDashboard() {
    if (!isDashboardPage()) return;

    const session = getSession();
    if (!session) {
      window.location.href = 'login.html';
      return;
    }

    const welcome = $('#dash-welcome');
    if (welcome) {
      welcome.textContent = 'Welcome back, ' + (session.name || 'Student').split(' ')[0];
    }

    // Payment status badge
    const statusEl = $('#payment-status');
    if (statusEl) {
      if (session.paid) {
        statusEl.innerHTML = '<span class="status-badge status-done">Access unlocked</span>';
      } else {
        statusEl.innerHTML = '<span class="status-badge status-pending">Payment required</span>';
      }
    }

    // Show lock wall if not paid
    const lockWall = $('#lock-wall');
    const contentArea = $('#dash-content-area');

    if (!session.paid) {
      if (lockWall) lockWall.classList.remove('hidden');
      if (contentArea) contentArea.classList.add('content-locked');
    } else {
      if (lockWall) lockWall.classList.add('hidden');
      if (contentArea) contentArea.classList.remove('content-locked');
    }

    // Tab switching (only useful when unlocked)
    const links = $$('.dash-nav a[data-panel]');
    const panels = $$('.dash-panel');

    links.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        if (!session.paid) return; // block tabs while locked

        const target = link.getAttribute('data-panel');
        if (!target) return;

        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        panels.forEach(p => {
          p.classList.toggle('hidden', p.id !== target);
        });
      });
    });

    // Upload simulation
    const uploadZone = $('#upload-zone');
    const fileInput = $('#assignment-file');
    const uploadStatus = $('#upload-status');

    if (uploadZone && fileInput) {
      uploadZone.addEventListener('click', () => fileInput.click());
      uploadZone.addEventListener('dragover', (e) => { e.preventDefault(); uploadZone.classList.add('dragover'); });
      uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
      uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
      });
      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files.length) handleFile(fileInput.files[0]);
      });
    }

    function handleFile(file) {
      if (!uploadStatus) return;
      const sizeKB = (file.size / 1024).toFixed(1);
      uploadStatus.innerHTML =
        '<div class="alert alert-success">“' + escapeHtml(file.name) +
        '” selected (' + sizeKB + ' KB).<br>In a real system this would upload to your server.</div>';
    }
  }

  // ---------- Payment page ----------
  function initPayment() {
    if (!isPaymentPage()) return;

    const session = getSession();
    if (!session) {
      window.location.href = 'login.html';
      return;
    }

    // Already paid → dashboard
    if (session.paid) {
      window.location.href = 'dashboard.html';
      return;
    }

    // Show student name
    const nameEl = $('#pay-student-name');
    if (nameEl) nameEl.textContent = session.name || session.email;

    // Plan selection
    let selectedPlan = 'full';
    const planCards = $$('.plan-card');
    const payBtn = $('#pay-button');
    const summaryPrice = $('#summary-price');
    const summaryName = $('#summary-name');

    function selectPlan(planId) {
      selectedPlan = planId;
      const plan = PLANS[planId];
      if (!plan) return;

      planCards.forEach(card => {
        card.classList.toggle('selected', card.dataset.plan === planId);
      });

      if (summaryPrice) summaryPrice.textContent = plan.label;
      if (summaryName) summaryName.textContent = plan.name;
      if (payBtn) payBtn.textContent = 'Pay ' + plan.label;
    }

    planCards.forEach(card => {
      card.addEventListener('click', () => selectPlan(card.dataset.plan));
    });

    // Default
    selectPlan('full');

    // Simulated payment
    if (payBtn) {
      payBtn.addEventListener('click', () => {
        const plan = PLANS[selectedPlan];
        if (!plan) return;

        payBtn.disabled = true;
        payBtn.textContent = 'Processing…';

        // Simulate network delay
        setTimeout(() => {
          updateUserPaid(session.id, plan.id);

          const successBox = $('#payment-success');
          const formBox = $('#payment-form-area');
          if (formBox) formBox.classList.add('hidden');
          if (successBox) successBox.classList.remove('hidden');

          // Auto redirect after short delay
          setTimeout(() => {
            window.location.href = 'dashboard.html';
          }, 2500);
        }, 1400);
      });
    }
  }

  // ---------- Contact ----------
  function initContact() {
    const form = $('#contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors(form);

      const nameEl = $('#c-name');
      const emailEl = $('#c-email');
      const messageEl = $('#c-message');
      if (!nameEl || !emailEl || !messageEl) return;

      const name = nameEl.value.trim();
      const email = emailEl.value.trim();
      const message = messageEl.value.trim();

      let valid = true;
      if (name.length < 2) { showError('c-name', 'Name is required'); valid = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('c-email', 'Valid email required'); valid = false; }
      if (message.length < 10) { showError('c-message', 'Please write a short message'); valid = false; }
      if (!valid) return;

      showAlert(form, 'Message received. I’ll get back to you soon.', 'success');
      form.reset();
    });
  }

  // ---------- Form helpers ----------
  function showError(id, msg) {
    const el = document.getElementById(id + '-error') ||
      document.querySelector('[data-error="' + id + '"]');
    if (el) {
      el.textContent = msg;
      el.classList.add('show');
    }
  }

  function clearErrors(form) {
    form.querySelectorAll('.form-error').forEach(el => {
      el.classList.remove('show');
      el.textContent = '';
    });
    form.querySelectorAll('.alert').forEach(el => el.remove());
  }

  function showAlert(form, msg, type) {
    const existing = form.querySelector('.alert');
    if (existing) existing.remove();
    const div = document.createElement('div');
    div.className = 'alert alert-' + type;
    div.textContent = msg;
    form.prepend(div);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', () => {
    initNav();
    updateAuthUI();
    initLogout();
    initSignup();
    initLogin();
    initDashboard();
    initPayment();
    initContact();
  });
})();



// video update
// Video modal
(function initVideoModal() {
  const modal = document.getElementById('video-modal');
  const frame = document.getElementById('video-frame');
  const closeBtn = document.getElementById('video-modal-close');
  if (!modal || !frame) return;

  function openVideo(url) {
    // add autoplay
    const src = url.includes('?') ? url + '&autoplay=1' : url + '?autoplay=1';
    frame.src = src;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeVideo() {
    frame.src = '';
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.video-item[data-video]').forEach(item => {
    item.addEventListener('click', () => {
      const url = item.getAttribute('data-video');
      if (url) openVideo(url);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeVideo);
  modal.querySelector('.video-modal-backdrop')?.addEventListener('click', closeVideo);
})();
