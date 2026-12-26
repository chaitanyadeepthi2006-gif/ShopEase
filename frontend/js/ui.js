(function () {
  const FALLBACK_IMAGE = 'data:image/svg+xml;base64,' + btoa(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">' +
    '<rect width="600" height="400" fill="#e2e8f0"/>' +
    '<text x="300" y="210" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#64748b" text-anchor="middle">No Image Available</text>' +
    '</svg>'
  );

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
      .se-footer {
        background-color: #ffffff;
        border-top: 1px solid #e2e8f0;
        color: #475569;
        margin-top: auto;
      }
      .se-footer a {
        color: #64748b;
        text-decoration: none;
        font-size: 0.9rem;
      }
      .se-footer a:hover {
        color: #0d9488;
      }
      .se-toast-success {
        background-color: #0d9488;
        color: #ffffff;
      }
      .se-toast-error,
      .se-toast-danger {
        background-color: #dc2626;
        color: #ffffff;
      }
      .se-toast-info {
        background-color: #334155;
        color: #ffffff;
      }
      .se-toast-warning {
        background-color: #d97706;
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

  function showToast(message, type = 'success') {
    const normalizedType = type === 'danger' ? 'error' : type;
    const container = ensureToastContainer();
    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center border-0 shadow se-toast-${normalizedType}`;
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');

    const inner = document.createElement('div');
    inner.className = 'd-flex';

    const body = document.createElement('div');
    body.className = 'toast-body fw-medium';
    body.textContent = message;
    inner.appendChild(body);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-close btn-close-white me-2 m-auto';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.onclick = () => toastEl.remove();
    inner.appendChild(closeBtn);

    toastEl.appendChild(inner);
    container.appendChild(toastEl);

    if (window.bootstrap && window.bootstrap.Toast) {
      const instance = new window.bootstrap.Toast(toastEl, { delay: 3000 });
      toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
      instance.show();
    } else {
      toastEl.classList.add('show');
      setTimeout(() => toastEl.remove(), 3000);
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
              <li><a href="index.html">Help Center</a></li>
              <li><a href="orders.html">Shipping Info</a></li>
              <li><a href="orders.html">Returns Policy</a></li>
              <li><a href="mailto:support@shopease.com">support@shopease.com</a></li>
            </ul>
          </div>
        </div>
        <div class="border-top pt-3 text-center text-muted small">
          &copy; 2026 ShopEase. All rights reserved.
        </div>
      </div>
    `;
    document.body.appendChild(footer);
  }

  injectSharedStyles();

  window.ShopEaseUI = {
    FALLBACK_IMAGE,
    escapeHtml,
    showToast,
    renderLoadingSpinner,
    renderEmptyState,
    renderFooter
  };
  window.showToast = showToast;
})();
