// Use supabaseClient from supabase.js
const client = window.supabaseClient || supabaseClient;

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('signup-form');
  if (!form) return; // This page is not signup, do nothing

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Clear old errors
    document.querySelectorAll('.form-error').forEach(el => el.textContent = '');

    const fullName = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirm').value;
    const terms = document.getElementById('terms').checked;

    let hasError = false;

    if (!fullName) {
      document.getElementById('name-error').textContent = 'Please enter your full name.';
      hasError = true;
    }
    if (!email) {
      document.getElementById('email-error').textContent = 'Please enter your email.';
      hasError = true;
    }
    if (password.length < 6) {
      document.getElementById('password-error').textContent = 'Password must be at least 6 characters.';
      hasError = true;
    }
    if (password !== confirm) {
      document.getElementById('confirm-error').textContent = 'Passwords do not match.';
      hasError = true;
    }
    if (!terms) {
      document.getElementById('terms-error').textContent = 'You must agree to the terms.';
      hasError = true;
    }

    if (hasError) return;

    const button = form.querySelector('button[type="submit"]');
    button.textContent = 'Creating account...';
    button.disabled = true;

    // 1. Send to Supabase Auth
    const { data, error } = await client.auth.signUp({
      email: email,
      password: password,
      options: {
        data: { full_name: fullName }
      }
    });

    if (error) {
      document.getElementById('email-error').textContent = error.message;
      button.textContent = 'Create account';
      button.disabled = false;
      return;
    }

    // 2. Success - go to login page
    // alert('Account created! Now please log in.');
    // window.location.href = 'login.html';
    // 2. Send welcome email (don't block signup if email fails)
    try {
      await client.functions.invoke("send-welcome-email", {
        body: { name: fullName, email: email }
      });
    } catch (err) {
      console.log("Welcome email failed, but account created", err);
    }

    // 3. Success - go to login page
    alert('Account created! Check your email for a welcome message! Now please log in.');
    window.location.href = 'login.html';

  });


});

// ========== LOGIN - for login.html ==========
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  if (!loginForm) return; // Not on login page, do nothing

  const client = window.supabaseClient || supabaseClient;

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Clear old errors
    document.getElementById('email-error').textContent = '';
    document.getElementById('password-error').textContent = '';

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    let hasError = false;
    if (!email) {
      document.getElementById('email-error').textContent = 'Please enter your email.';
      hasError = true;
    }
    if (!password) {
      document.getElementById('password-error').textContent = 'Please enter your password.';
      hasError = true;
    }
    if (hasError) return;

    const button = loginForm.querySelector('button[type="submit"]');
    button.textContent = 'Logging in...';
    button.disabled = true;

    // Authenticate with Supabase
    const { data, error } = await client.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) {
      // Show error under password field
      document.getElementById('password-error').textContent = error.message;
      button.textContent = 'Log in';
      button.disabled = false;
      return;
    }

    // Success
    console.log('Logged in:', data.user);
    window.location.href = 'payment.html';
  });
});