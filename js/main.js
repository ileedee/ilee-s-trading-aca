/* ============================================
   ILEEDEE TRADING ACADEMY — main.js FIXED
   ============================================ */
(function () {
    'use strict';
    const PLANS = {
        full: { id: 'full', name: 'Full Academy Access', price: 100000, currency: 'NGN', label: '₦100,000', description: 'All courses, videos, assignments and future updates.' },
        foundations: { id: 'foundations', name: 'Foundations Only', price: 50000, currency: 'NGN', label: '₦50,000', description: 'Foundations of Trading course only.' }
    };
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
    function getClient() {
        if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient;
        if (typeof window !== 'undefined' && window.supabaseClient) return window.supabaseClient;
        return null;
    }
    async function getSessionUser() {
        const client = getClient();
        if (!client) return null;
        try {
            const { data, error } = await client.auth.getSession();
            if (error || !data.session) return null;
            return data.session.user;
        } catch { return null; }
    }
    // FIXED: takes user object, queries by its email
    async function getProfile(user) {
        const client = getClient();
        if (!client || !user?.email) return null;
        try {
            const { data, error } = await client.from('profiles').select('*').eq('email', user.email.toLowerCase()).maybeSingle();
            if (error) return null;
            return data;
        } catch { return null; }
    }
    function isDashboardPage() {
        return /dashboard\.html$/i.test(window.location.pathname) || !!$('#panel-videos');
    }
    function isPaymentPage() {
        return /payment\.html$/i.test(window.location.pathname) || !!$('#payment-form');
    }
    function initNav() {
        const toggle = $('.menu-toggle');
        const nav = $('.nav');
        if (!toggle || !nav) return;
        toggle.addEventListener('click', () => {
            nav.classList.toggle('open');
            toggle.setAttribute('aria-expanded', nav.classList.contains('open'));
        });
        $$('.nav-links a, .nav-cta a').forEach(link => {
            link.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
        });
    }
    async function updateAuthUI() {
        const loginBtn = $('#nav-login'); const signupBtn = $('#nav-signup');
        const dashBtn = $('#nav-dashboard'); const logoutBtn = $('#nav-logout');
        const user = await getSessionUser();
        if (user) {
            if (loginBtn) loginBtn.classList.add('hidden');
            if (signupBtn) signupBtn.classList.add('hidden');
            if (dashBtn) { dashBtn.classList.remove('hidden'); dashBtn.textContent = String(user.user_metadata?.full_name || user.email || 'Student').split(' ')[0]; }
            if (logoutBtn) logoutBtn.classList.remove('hidden');
        } else {
            if (loginBtn) loginBtn.classList.remove('hidden');
            if (signupBtn) signupBtn.classList.remove('hidden');
            if (dashBtn) dashBtn.classList.add('hidden');
            if (logoutBtn) logoutBtn.classList.add('hidden');
        }
    }
    function initLogout() {
        const btn = $('#nav-logout'); if (!btn) return;
        btn.addEventListener('click', async (e) => { e.preventDefault(); const client = getClient(); if (client) await client.auth.signOut(); window.location.href = 'index.html'; });
    }
    function initSignup() {
        const form = $('#signup-form'); if (!form) return;
        form.addEventListener('submit', async (e) => {
            e.preventDefault(); clearErrors(form);
            const client = getClient(); if (!client) { showAlert(form, 'Supabase is not connected. Check js/supabase.js', 'error'); return; }
            const nameEl = $('#name'); const emailEl = $('#email'); const passwordEl = $('#password'); const confirmEl = $('#confirm'); const termsEl = $('#terms');
            if (!nameEl || !emailEl || !passwordEl || !confirmEl) return;
            const name = nameEl.value.trim(); const email = emailEl.value.trim().toLowerCase();
            const password = passwordEl.value; const confirm = confirmEl.value; const terms = termsEl ? termsEl.checked : false;
            let valid = true;
            if (name.length < 2) { showError('name', 'Please enter your full name'); valid = false; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('email', 'Enter a valid email address'); valid = false; }
            if (password.length < 6) { showError('password', 'Password must be at least 6 characters'); valid = false; }
            if (password !== confirm) { showError('confirm', 'Passwords do not match'); valid = false; }
            if (!terms) { showError('terms', 'You must accept the terms'); valid = false; }
            if (!valid) return;
            const btn = form.querySelector('button[type="submit"]'); if (btn) btn.disabled = true;
            const { data, error } = await client.auth.signUp({ email, password, options: { data: { full_name: name } } });
            if (error) { showAlert(form, error.message || 'Signup failed', 'error'); if (btn) btn.disabled = false; return; }
            showAlert(form, 'Account created. Redirecting…', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
        });
    }
    function initLogin() {
        const form = $('#login-form'); if (!form) return;
        form.addEventListener('submit', async (e) => {
            e.preventDefault(); clearErrors(form);
            const client = getClient(); if (!client) { showAlert(form, 'Supabase is not connected. Check js/supabase.js', 'error'); return; }
            const emailEl = $('#email'); const passwordEl = $('#password'); if (!emailEl || !passwordEl) return;
            const email = emailEl.value.trim().toLowerCase(); const password = passwordEl.value;
            if (!email || !password) { showAlert(form, 'Please fill in both fields.', 'error'); return; }
            const btn = form.querySelector('button[type="submit"]'); if (btn) btn.disabled = true;
            const { data, error } = await client.auth.signInWithPassword({ email, password });
            if (error) { showAlert(form, error.message || 'Invalid email or password.', 'error'); if (btn) btn.disabled = false; return; }
            showAlert(form, 'Welcome back. Redirecting…', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
        });
    }
    // FIXED DASHBOARD
    async function initDashboard() {
        if (!isDashboardPage()) return;
        const user = await getSessionUser();
        if (!user) { window.location.href = 'login.html'; return; }
        const profile = await getProfile(user);
        const displayName = profile?.full_name || user.user_metadata?.full_name || user.email || 'Student';
        // Look by EMAIL first (fixes NULL user_id), then by user_id as backup
        let lastPayment = null;
        const r1 = await getClient().from('payments').select('status').eq('email', user.email.toLowerCase()).order('created_at', { ascending: false }).limit(1).maybeSingle();
        lastPayment = r1.data;
        if (!lastPayment) {
            const r2 = await getClient().from('payments').select('status').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
            lastPayment = r2.data;
        }
        const isPaid = lastPayment?.status === 'approved';
        const isPending = lastPayment?.status === 'pending';
        const welcome = $('#dash-welcome');
        if (welcome) welcome.textContent = 'Welcome back, ' + String(displayName).split(' ')[0];
        const statusEl = $('#payment-status');
        if (statusEl) {
            statusEl.innerHTML = isPaid
                ? '<span class="status-badge status-done">Access unlocked</span>'
                : isPending
                    ? '<span class="status-badge status-pending">Payment awaiting approval</span>'
                    : '<span class="status-badge status-pending">Payment required</span>';
        }
        const lockWall = $('#lock-wall'); const contentArea = $('#dash-content-area');
        const lockTitle = $('#lock-title'); const lockText = $('#lock-text'); const lockAction = $('#lock-action');
        if (!isPaid) {
            if (lockWall) lockWall.classList.remove('hidden');
            if (contentArea) contentArea.classList.add('content-locked');
            if (isPending) {
                if (lockTitle) lockTitle.textContent = 'Payment awaiting approval';
                if (lockText) lockText.textContent = 'We received your receipt. Your courses will unlock once admin approves your payment. Please check back soon.';
                if (lockAction) lockAction.style.display = 'none';
            }
        } else {
            if (lockWall) lockWall.classList.add('hidden');
            if (contentArea) contentArea.classList.remove('content-locked');
        }
        const links = $$('.dash-nav a[data-panel]'); const panels = $$('.dash-panel');
        links.forEach(link => { link.addEventListener('click', (e) => { e.preventDefault(); const target = link.getAttribute('data-panel'); if (!target) return; links.forEach(l => l.classList.remove('active')); link.classList.add('active'); panels.forEach(p => { if (p.id === target) p.classList.remove('hidden'); else p.classList.add('hidden'); }); }); });
        const uploadZone = $('#upload-zone'); const fileInput = $('#assignment-file'); const uploadStatus = $('#upload-status');
        if (uploadZone && fileInput) {
            uploadZone.addEventListener('click', () => fileInput.click());
            uploadZone.addEventListener('dragover', (e) => { e.preventDefault(); uploadZone.classList.add('dragover'); });
            uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
            uploadZone.addEventListener('drop', (e) => { e.preventDefault(); uploadZone.classList.remove('dragover'); if (e.dataTransfer && e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]); });
            fileInput.addEventListener('change', () => { if (fileInput.files && fileInput.files.length) handleFile(fileInput.files[0]); });
        }
        function handleFile(file) { if (!uploadStatus) return; uploadStatus.innerHTML = '<div class="alert alert-success">“' + escapeHtml(file.name) + '” selected. Connect Supabase Storage to upload for real.</div>'; }
    }
    // FIXED: initPayment must NOT auto-mark paid. Payment page has its own inline script.
    async function initPayment() { return; }
    function initContact() {
        const form = $('#contact-form'); if (!form) return;
        form.addEventListener('submit', (e) => { e.preventDefault(); clearErrors(form); const nameEl = $('#c-name'); const emailEl = $('#c-email'); const messageEl = $('#c-message'); if (!nameEl || !emailEl || !messageEl) return; let valid = true; if (nameEl.value.trim().length < 2) { showError('c-name', 'Name is required'); valid = false; } if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) { showError('c-email', 'Valid email required'); valid = false; } if (messageEl.value.trim().length < 10) { showError('c-message', 'Please write a short message'); valid = false; } if (!valid) return; showAlert(form, 'Message received. I’ll get back to you soon.', 'success'); form.reset(); });
    }
    function showError(id, msg) { const el = document.getElementById(id + '-error') || document.querySelector('[data-error="' + id + '"]'); if (el) { el.textContent = msg; el.classList.add('show'); } }
    function clearErrors(form) { form.querySelectorAll('.form-error').forEach(el => { el.classList.remove('show'); el.textContent = ''; }); form.querySelectorAll('.alert').forEach(el => el.remove()); }
    function showAlert(form, msg, type) { if (!form || !form.prepend) return; const existing = form.querySelector('.alert'); if (existing) existing.remove(); const div = document.createElement('div'); div.className = 'alert alert-' + type; div.textContent = msg; form.prepend(div); }
    function escapeHtml(str) { const div = document.createElement('div'); div.textContent = str; return div.innerHTML; }
    document.addEventListener('DOMContentLoaded', () => { initNav(); updateAuthUI(); initLogout(); initSignup(); initLogin(); initDashboard(); initPayment(); initContact(); });
})();