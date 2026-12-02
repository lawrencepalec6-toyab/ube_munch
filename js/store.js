let storeProducts = [...FALLBACK_PRODUCTS];
let cart = JSON.parse(localStorage.getItem('ube_munch_cart') || '[]');

async function initStore() {
  updateCartUI();
  try {
    if (!CONFIG.GAS_WEB_APP_URL.includes('YOUR_SCRIPT_ID')) {
      const res = await fetch(`${CONFIG.GAS_WEB_APP_URL}?action=getStoreData`);
      const data = await res.json();
      if (data.status === 'success') {
        storeProducts = data.products;
        renderReviews(data.reviews);
      }
    }
  } catch (err) {
    console.warn('Using local fallback catalog:', err);
  }
  renderProducts();
}

function renderProducts() {
  const featuredContainer = document.getElementById('featured-products');
  const fullCatalogContainer = document.getElementById('all-products');

  const createCard = (p) => `
    <article class="card">
      <div class="card-img-box">
        <span class="card-badge">${p.badge || 'Ube Special'}</span>
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
      </div>
      <div class="card-body">
        <span class="card-category">${p.category}</span>
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.description}</p>
        <div class="card-footer">
          <span class="price">$${Number(p.price).toFixed(2)}</span>
          <button class="btn btn-primary" onclick="addToCart('${p.id}')">+ Add to Box</button>
        </div>
      </div>
    </article>
  `;

  if (featuredContainer) {
    featuredContainer.innerHTML = storeProducts.slice(0, 3).map(createCard).join('');
  }
  if (fullCatalogContainer) {
    fullCatalogContainer.innerHTML = storeProducts.map(createCard).join('');
  }
}

function addToCart(productId) {
  const product = storeProducts.find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }
  saveCart();
  toggleCart(true);
}

function updateQty(productId, delta) {
  const idx = cart.findIndex(i => i.id === productId);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
}

function saveCart() {
  localStorage.setItem('ube_munch_cart', JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const countEl = document.getElementById('cart-count');
  const itemsEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const checkoutAmountEl = document.getElementById('checkout-amount-display');

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  if (countEl) countEl.textContent = totalItems;
  if (totalEl) totalEl.textContent = `$${totalPrice.toFixed(2)}`;
  if (checkoutAmountEl) checkoutAmountEl.textContent = `$${totalPrice.toFixed(2)}`;

  if (itemsEl) {
    itemsEl.innerHTML = cart.length === 0
      ? '<p style="text-align:center; color:#6b4c9a; margin-top:2rem;">Your ube box is empty! 💜</p>'
      : cart.map(item => `
        <div class="cart-item">
          <div>
            <strong>${item.name}</strong>
            <div style="font-size:0.85rem; color:#6b4c9a;">$${item.price.toFixed(2)} x ${item.qty}</div>
          </div>
          <div style="display:flex; gap:0.4rem; align-items:center;">
            <button class="btn-secondary" style="padding:0.2rem 0.6rem; border-radius:8px;" onclick="updateQty('${item.id}', -1)">-</button>
            <span>${item.qty}</span>
            <button class="btn-secondary" style="padding:0.2rem 0.6rem; border-radius:8px;" onclick="updateQty('${item.id}', 1)">+</button>
          </div>
        </div>
      `).join('');
  }
}

function toggleCart(forceOpen) {
  const drawer = document.getElementById('cart-drawer');
  if (!drawer) return;
  if (typeof forceOpen === 'boolean') {
    drawer.classList.toggle('open', forceOpen);
  } else {
    drawer.classList.toggle('open');
  }
}

async function processCheckout(event) {
  event.preventDefault();
  if (cart.length === 0) return alert('Please add at least one ube dessert first!');

  const btn = document.getElementById('checkout-submit-btn');
  btn.disabled = true;
  btn.textContent = 'Verifying GCash Payment...';

  const customer = {
    name: document.getElementById('cust-name').value,
    email: document.getElementById('cust-email').value,
    address: document.getElementById('cust-address').value
  };
  const gcashReference = document.getElementById('gcash-ref').value.trim();
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  try {
    // 1. Validate GCash Reference via Vercel Serverless Function
    const payRes = await fetch(CONFIG.VERCEL_CHECKOUT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: cart, customer, total, gcashReference })
    });
    const payData = await payRes.json();

    if (!payRes.ok || !payData.verified) {
      alert(payData.error || 'Invalid GCash Reference Number.');
      return;
    }

    // 2. Save confirmed GCash order to Google Drive JSON via Google Apps Script
    let orderId = 'UBE-' + Math.floor(100000 + Math.random() * 900000);
    if (!CONFIG.GAS_WEB_APP_URL.includes('YOUR_SCRIPT_ID')) {
      const gasRes = await fetch(CONFIG.GAS_WEB_APP_URL, {
        method: 'POST',
        body: JSON.stringify({
          action: 'createOrder',
          customer,
          items: cart,
          total,
          paymentReference: payData.reference
        })
      });
      const gasData = await gasRes.json();
      if (gasData.order?.orderId) orderId = gasData.order.orderId;
    }

    cart = [];
    saveCart();
    event.target.reset();
    alert(`💜 GCash Payment Logged (${payData.reference})!\nYour Ube Munch Order ID is: ${orderId}\nSave this ID to track your order anytime!`);
  } catch (err) {
    alert('Checkout encountered an error. Please try again.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirm GCash Payment & Order';
  }
}

async function trackOrder(event) {
  event.preventDefault();
  const orderId = document.getElementById('track-order-id').value.trim().toUpperCase();
  const resultBox = document.getElementById('track-result');
  resultBox.textContent = 'Searching Google Drive database...';

  try {
    const res = await fetch(`${CONFIG.GAS_WEB_APP_URL}?action=trackOrder&orderId=${encodeURIComponent(orderId)}`);
    const data = await res.json();
    if (data.status === 'success') {
      resultBox.innerHTML = `<strong>Status:</strong> ${data.order.orderStatus} | <strong>Total:</strong> $${Number(data.order.total).toFixed(2)} | <strong>Customer:</strong> ${data.order.customer.name}`;
    } else {
      resultBox.textContent = 'Order ID not found. Please double-check your UBE-XXXXXX code.';
    }
  } catch (err) {
    resultBox.textContent = 'Unable to reach order database right now.';
  }
}
