const DEFAULT_REVIEWS = [
  { name: 'Camille R.', rating: 5, comment: 'The Ube Halaya Velvet Cake is heaven! Authentic purple yam flavor and not overly sweet.', date: '2026-11-15' },
  { name: 'Marcus T.', rating: 5, comment: 'Ordered the Ube Crinkle Cookies and Fudge for a birthday—everyone loved the purple aesthetic!', date: '2026-11-22' },
  { name: 'Sofia L.', rating: 5, comment: 'Cute packaging, super friendly service, and the Basque Burnt Cheesecake is pure perfection.', date: '2026-11-29' }
];

function renderReviews(reviews = DEFAULT_REVIEWS) {
  const container = document.getElementById('reviews-grid');
  if (!container) return;
  container.innerHTML = reviews.slice(0, 6).map(r => `
    <div class="review-card">
      <div class="stars">${'★'.repeat(r.rating || 5)}</div>
      <p style="margin-bottom:0.8rem;">"${r.comment}"</p>
      <strong>— ${r.name}</strong> <span style="font-size:0.8rem; color:#6b4c9a;">(${r.date})</span>
    </div>
  `).join('');
}

async function submitReview(event) {
  event.preventDefault();
  const name = document.getElementById('rev-name').value;
  const rating = document.getElementById('rev-rating').value;
  const comment = document.getElementById('rev-comment').value;

  if (!CONFIG.GAS_WEB_APP_URL.includes('YOUR_SCRIPT_ID')) {
    await fetch(CONFIG.GAS_WEB_APP_URL, {
      method: 'POST',
      body: JSON.stringify({ action: 'addReview', name, rating, comment })
    });
  }
  DEFAULT_REVIEWS.unshift({ name, rating: Number(rating), comment, date: new Date().toISOString().split('T')[0] });
  renderReviews(DEFAULT_REVIEWS);
  event.target.reset();
  alert('💜 Thank you for your sweet review!');
}

async function submitContactForm(event) {
  event.preventDefault();
  const payload = {
    action: 'contactMessage',
    name: document.getElementById('contact-name').value,
    email: document.getElementById('contact-email').value,
    subject: document.getElementById('contact-subject').value,
    message: document.getElementById('contact-message').value
  };

  if (!CONFIG.GAS_WEB_APP_URL.includes('YOUR_SCRIPT_ID')) {
    await fetch(CONFIG.GAS_WEB_APP_URL, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }
  event.target.reset();
  alert('💜 Message received! Our Ube Munch bakery team will reply shortly.');
}

document.addEventListener('DOMContentLoaded', () => {
  injectChatbot();
  renderReviews();
  initStore();
});