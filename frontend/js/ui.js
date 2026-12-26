(function () {
  const FALLBACK_IMAGE = 'data:image/svg+xml;base64,' + btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">' +
    '<rect width="600" height="400" fill="#e2e8f0"/>' +
    '<text x="300" y="210" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#64748b" text-anchor="middle">No Image Available</text>' +
    '</svg>'
  );

  const INFO_TOPICS = {
    help: {
      title: 'Help Center',
      body: `
        <h6 class="fw-semibold mb-2">Frequently Asked Questions</h6>
        <ul class="small text-muted ps-3 mb-3">
          <li class="mb-2"><strong class="text-dark">How do I place an order?</strong> Log in, add items to your cart, enter your shipping address, choose a payment method (UPI, Card, or Cash on Delivery), and click Proceed to Checkout.</li>
          <li class="mb-2"><strong class="text-dark">Can I use a promo code?</strong> Yes! Enter <code>SAVE10</code> at checkout to get 10% off your order subtotal.</li>
          <li class="mb-2"><strong class="text-dark">Where can I track my orders?</strong> Visit <a href="orders.html" class="text-decoration-none fw-medium" style="color:#0d9488;">My Orders</a> anytime after logging in to view order status and history.</li>
        </ul>
        <p class="small text-muted mb-0">Need more help? Email us at <a href="mailto:support@shopease.com" style="color:#0d9488;">support@shopease.com</a>.</p>
      `
    },
    shipping: {
      title: 'Shipping Information',
      body: `
        <ul class="small text-muted ps-3 mb-3">
          <li class="mb-2"><strong class="text-dark">Delivery Fee:</strong> Free delivery on orders above &#8377;999. A flat &#8377;49 shipping fee applies to orders of &#8377;999 or less.</li>
          <li class="mb-2"><strong class="text-dark">Estimated Delivery:</strong> 3&ndash;5 business days across standard service areas after order confirmation.</li>
          <li class="mb-2"><strong class="text-dark">Order Processing:</strong> Orders are confirmed immediately upon checkout and appear under <a href="orders.html" class="text-decoration-none fw-medium" style="color:#0d9488;">My Orders</a> with status updates (Placed, Shipped, Delivered).</li>
        </ul>
        <p class="small text-muted mb-0">For shipping inquiries, contact <a href="mailto:support@shopease.com" style="color:#0d9488;">support@shopease.com</a>.</p>
      `
    },
    returns: {
      title: 'Returns Policy',
      body: `
        <ul class="small text-muted ps-3 mb-3">
          <li class="mb-2"><strong class="text-dark">7-Day Returns:</strong> Unused items in original packaging may be returned within 7 days of delivery.</li>
          <li class="mb-2"><strong class="text-dark">How to Request a Return:</strong> Email <a href="mailto:support@shopease.com" style="color:#0d9488;">support@shopease.com</a> with your Order ID (found in <a href="orders.html" class="text-decoration-none fw-medium" style="color:#0d9488;">My Orders</a>) and reason for return.</li>
          <li class="mb-2"><strong class="text-dark">Refunds:</strong> Prepaid orders (UPI/Card) are refunded to the original payment method after inspection. Cash on Delivery refunds are issued via bank transfer or UPI.</li>
        </ul>
        <p class="small text-muted mb-0">Damaged or incorrect items are replaced at no extra charge.</p>
      `
    }
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function injectSharedStyles() {
    if (document.getElementById('shopease-ui-styles')) return;
    const style = document.createElement('style');
    style.id = 'shopease-ui-styles';
    style.textContent = `
      html, body {
        min-height: 100vh;
      }
      body {
        display: flex;
        flex-direction: column;
      }
      .shopease-main {
        flex: 1 0 auto;
      }
      .modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        overflow-x: hidden;
        overflow-y: auto;
        z-index: 1060;
      }
      .modal-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: 1050;
      }
      .se-footer {
        background-color: #ffffff;
        border-top: 1px solid #e2e8f0;
        color: #475569;
        margin-top: auto;
      }
      .se-footer a,
      .se-footer-btn {
        color: #64748b;
        text-decoration: none;
        font-size: 0.9rem;
        background: transparent;
        border: 0;
        padding: 0;
        text-align: left;
      }
      .se-footer a:hover,
      .se-footer-btn:hover {
        color: #0d9488;
      }
      .se-toast-success {
        --bs-toast-bg: #0f766e;
        --bs-toast-color: #ffffff;
        background-color: #0f766e !important;
        color: #ffffff !important;
      }
      .se-toast-error,
      .se-toast-danger {
        --bs-toast-bg: #b91c1c;
        --bs-toast-color: #ffffff;
        background-color: #b91c1c !important;
        color: #ffffff !important;
      }
      .se-toast-info {
        --bs-toast-bg: #1e293b;
        --bs-toast-color: #ffffff;
        background-color: #1e293b !important;
        color: #ffffff !important;
        border-left: 4px solid #0d9488 !important;
      }
      .se-toast-warning {
        --bs-toast-bg: #1e293b;
        --bs-toast-color: #ffffff;
        background-color: #1e293b !important;
        color: #ffffff !important;
        border-left: 4px solid #f59e0b !important;
      }
      .se-toast-action {
        color: #ffffff !important;
        background-color: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.55);
        border-radius: 0.375rem;
        padding: 0.15rem 0.6rem;
        font-size: 0.8rem;
        font-weight: 600;
        text-decoration: none;
        white-space: nowrap;
        margin-left: 0.6rem;
        display: inline-block;
      }
      .se-toast-action:hover,
      .se-toast-action:focus {
        background-color: rgba(255, 255, 255, 0.32);
        color: #ffffff;
      }
      .se-empty-card {
        background-color: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 0.875rem;
        padding: 2.5rem 1.5rem;
        text-align: center;
      }
      .se-empty-icon {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background-color: #f0fdfa;
        color: #0d9488;
        border: 1px solid #ccfbf1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        margin-bottom: 1rem;
      }
      .se-spinner-teal {
        color: #0d9488;
      }
    `;
    document.head.appendChild(style);
  }

  function ensureToastContainer() {
    let container = document.getElementById('shopease-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'shopease-toast-container';
      container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      container.style.zIndex = '1100';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = 'success', action = null) {
    const normalizedType = type === 'danger' ? 'error' : type;
    const container = ensureToastContainer();

    // Prevent identical toasts from stacking on repeated clicks
    container.querySelectorAll('.toast').forEach(existing => {
      if (existing.dataset.toastMessage === message) {
        existing.remove();
      }
    });
    while (container.children.length >= 3) {
      container.firstElementChild.remove();
    }

    const toastEl = document.createElement('div');
    toastEl.dataset.toastMessage = message;
    toastEl.className = `toast align-items-center border-0 shadow se-toast-${normalizedType}`;
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');

    const inner = document.createElement('div');
    inner.className = 'd-flex align-items-center';

    const body = document.createElement('div');
    body.className = 'toast-body fw-medium d-flex align-items-center flex-wrap gap-1';

    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    body.appendChild(textSpan);

    if (action && action.text && action.href) {
      const actionLink = document.createElement('a');
      actionLink.className = 'se-toast-action';
      actionLink.href = action.href;
      actionLink.textContent = action.text;
      body.appendChild(actionLink);
    }

    inner.appendChild(body);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-close btn-close-white me-2 m-auto';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.onclick = () => toastEl.remove();
    inner.appendChild(closeBtn);

    toastEl.appendChild(inner);
    container.appendChild(toastEl);

    const delay = action ? 5000 : 4000;
    if (window.bootstrap && window.bootstrap.Toast) {
      const instance = window.bootstrap.Toast.getOrCreateInstance(toastEl, { autohide: true, delay });
      toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
      instance.show();
    } else {
      toastEl.classList.add('show');
      setTimeout(() => toastEl.remove(), delay);
    }
  }

  function ensureInfoModal() {
    let modalEl = document.getElementById('shopeaseInfoModal');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'shopeaseInfoModal';
      modalEl.className = 'modal fade';
      modalEl.tabIndex = -1;
      modalEl.setAttribute('aria-hidden', 'true');
      modalEl.innerHTML = `
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div class="modal-content border-0 shadow">
            <div class="modal-header border-bottom">
              <h5 class="modal-title fw-semibold mb-0" id="shopeaseInfoModalTitle">Info</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" id="shopeaseInfoModalBody"></div>
            <div class="modal-footer border-top py-2">
              <button type="button" class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);
    }
    return modalEl;
  }

  function openInfoModal(topicKey) {
    const topic = INFO_TOPICS[topicKey];
    if (!topic) return;
    const modalEl = ensureInfoModal();
    document.getElementById('shopeaseInfoModalTitle').textContent = topic.title;
    document.getElementById('shopeaseInfoModalBody').innerHTML = topic.body;

    if (window.bootstrap && window.bootstrap.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  }

  function renderLoadingSpinner(label = 'Loading...') {
    return `
      <div class="d-flex flex-column align-items-center justify-content-center py-5 text-muted">
        <div class="spinner-border se-spinner-teal mb-2" role="status" aria-hidden="true"></div>
        <span class="small">${escapeHtml(label)}</span>
      </div>
    `;
  }

  function renderEmptyState({ icon = '&#128230;', title = 'Nothing here yet', message = '', ctaText = '', ctaHref = '' }) {
    const ctaHtml = ctaText && ctaHref
      ? `<a href="${escapeHtml(ctaHref)}" class="btn btn-teal btn-sm mt-3">${escapeHtml(ctaText)}</a>`
      : '';
    return `
      <div class="se-empty-card shadow-sm">
        <div class="se-empty-icon" aria-hidden="true">${icon}</div>
        <h5 class="fw-semibold mb-1">${escapeHtml(title)}</h5>
        <p class="text-muted small mb-0">${escapeHtml(message)}</p>
        ${ctaHtml}
      </div>
    `;
  }

  function renderFooter() {
    if (document.getElementById('shopease-global-footer')) return;
    const footer = document.createElement('footer');
    footer.id = 'shopease-global-footer';
    footer.className = 'se-footer pt-5 pb-3 mt-5';
    footer.innerHTML = `
      <div class="container">
        <div class="row g-4 pb-4">
          <div class="col-md-5">
            <h5 class="fw-bold text-dark mb-2">ShopEase</h5>
            <p class="text-muted small mb-0" style="max-width: 340px;">
              Your everyday destination for curated electronics, clothing, accessories, and home essentials at fair prices.
            </p>
          </div>
          <div class="col-6 col-md-3">
            <h6 class="fw-semibold text-dark small text-uppercase mb-2">Quick Links</h6>
            <ul class="list-unstyled mb-0 d-flex flex-column gap-1">
              <li><a href="index.html">Home</a></li>
              <li><a href="cart.html">Cart</a></li>
              <li><a href="wishlist.html">Wishlist</a></li>
              <li><a href="orders.html">My Orders</a></li>
              <li><a href="profile.html">Profile</a></li>
            </ul>
          </div>
          <div class="col-6 col-md-4">
            <h6 class="fw-semibold text-dark small text-uppercase mb-2">Support &amp; Info</h6>
            <ul class="list-unstyled mb-0 d-flex flex-column gap-1">
              <li><button type="button" class="se-footer-btn" data-se-info="help">Help Center</button></li>
              <li><button type="button" class="se-footer-btn" data-se-info="shipping">Shipping Info</button></li>
              <li><button type="button" class="se-footer-btn" data-se-info="returns">Returns Policy</button></li>
              <li><a href="mailto:support@shopease.com">support@shopease.com</a></li>
            </ul>
          </div>
        </div>
        <div class="border-top pt-3 text-center text-muted small">
          &copy; 2026 ShopEase. All rights reserved.
        </div>
      </div>
    `;
    footer.querySelectorAll('[data-se-info]').forEach(btn => {
      btn.addEventListener('click', () => openInfoModal(btn.dataset.seInfo));
    });
    document.body.appendChild(footer);
  }

  injectSharedStyles();

  window.ShopEaseUI = {
    FALLBACK_IMAGE,
    escapeHtml,
    showToast,
    openInfoModal,
    renderLoadingSpinner,
    renderEmptyState,
    renderFooter
  };
  window.showToast = showToast;
})();
