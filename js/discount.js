// === 30% OFF COUNTDOWN TO 31 DEC 2026 11:59PM ===
const offerEnd = new Date('2026-12-31T23:59:59');
const DISCOUNT = 0.30;

function updateCountdown() {
    const now = new Date();
    const diff = offerEnd - now;
    const banner = document.getElementById('offer-banner');

    // Offer expired - hide banner and use normal prices
    if (diff <= 0) {
        if (banner) banner.style.display = 'none';
        return false;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
    return true;
}

const isOfferActive = updateCountdown();
setInterval(updateCountdown, 1000);

// Update plan selection to use discounted price if offer is active
function getFinalPrice(originalPrice) {
    if (!isOfferActive) return originalPrice;
    return Math.round(originalPrice * (1 - DISCOUNT));
}

// Override your existing selection logic:
document.querySelectorAll('.plan-card').forEach(card => {
    card.addEventListener('click', () => {
        document.querySelectorAll('.plan-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        selectedPlan = card.dataset.plan;
        const originalPrice = parseInt(card.dataset.price);
        selectedPrice = getFinalPrice(originalPrice); // 35000 or 70000 during offer
        selectedName = card.dataset.name;
        const formatted = '₦' + selectedPrice.toLocaleString();
        document.getElementById('bank-amount').textContent = formatted;
        document.getElementById('summary-plan').textContent = selectedName;
        document.getElementById('summary-total').textContent = formatted;
        document.getElementById('pay-button').textContent = 'I Have Paid - Submit Receipt (' + formatted + ')';
    });
});

// Set initial price to discounted price on page load
if (isOfferActive) {
    selectedPrice = getFinalPrice(50000); // Foundations default
    const formatted = '₦' + selectedPrice.toLocaleString();
    document.getElementById('bank-amount').textContent = formatted;
    document.getElementById('summary-total').textContent = formatted;
}