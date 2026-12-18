// js/code.js
// Show Dashboard link in nav only when logged in

function updateDashboardNav(session) {
    const nav = document.querySelector('.nav-links');
    if (!nav) return;

    // Remove old one first so it doesn't duplicate
    const oldLink = document.getElementById('nav-dashboard');
    if (oldLink) oldLink.remove();

    // If not logged in, stop here. Dashboard stays hidden.
    if (!session) return;

    // Create the Dashboard link
    const dashboardLink = document.createElement('a');
    dashboardLink.id = 'nav-dashboard';
    dashboardLink.href = 'dashboard.html';
    dashboardLink.textContent = 'Dashboard';

    // Put it before the Login/Logout button if it exists
    const loginBtn = nav.querySelector('a[href="login.html"], #logout-btn, .btn');

    if (loginBtn) {
        nav.insertBefore(dashboardLink, loginBtn);
    } else {
        nav.appendChild(dashboardLink);
    }
}

// 1. Check on page load
supabaseClient.auth.getSession().then(({ data }) => {
    updateDashboardNav(data.session);
});

// 2. Listen for login / logout without refreshing
supabaseClient.auth.onAuthStateChange((event, session) => {
    updateDashboardNav(session);
});