/* ============================================================
   Msanii — Shared Checkout (direct artist payment modal)
   Used by the storefront and the events page.
   ============================================================ */
(function () {
  function money(n) { return '$' + Number(n || 0).toFixed(2); }

  function populateTiers(eventId, selectedTierId) {
    const tiers = msaniiGetTiers(eventId).filter(t => t.active);
    const sel = document.getElementById('checkoutTierSelect');
    if (!sel) return;
    sel.innerHTML = '';
    tiers.forEach(t => {
      const remaining = Math.max(t.quantity - (t.sold || 0), 0);
      const o = document.createElement('option');
      o.value = t.id;
      o.textContent = `${t.name} — ${money(t.price)} (${remaining} left)`;
      if (remaining <= 0) o.disabled = true;
      sel.appendChild(o);
    });
    if (selectedTierId && sel.querySelector(`option[value="${selectedTierId}"]`)) {
      sel.value = selectedTierId;
    } else if (sel.options.length) {
      sel.value = sel.options[0].value;
    }
  }

  function updateTotal() {
    const sel = document.getElementById('checkoutTierSelect');
    const qtySel = document.getElementById('checkoutQuantity');
    const totalEl = document.getElementById('checkoutTotal');
    if (!sel || !qtySel || !totalEl) return;
    const tiers = msaniiGetTiers(window.__checkoutEventId);
    const tier = tiers.find(t => t.id === sel.value);
    const qty = parseInt(qtySel.value) || 1;
    totalEl.innerHTML = tier ? `<strong>Total: ${money(tier.price * qty)}</strong>` : '<strong>Total: $0</strong>';
  }

  window.MsaniiCheckout = {
    open(eventId, tierId) {
      window.__checkoutEventId = eventId;
      populateTiers(eventId, tierId);
      updateTotal();
      const modalEl = document.getElementById('checkoutModal');
      if (modalEl) bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('checkoutForm');
    const payBtn = document.getElementById('checkoutPayBtn');
    if (!form || !payBtn) return;
    const tierSel = document.getElementById('checkoutTierSelect');
    const qtySel = document.getElementById('checkoutQuantity');
    const spinner = document.getElementById('checkoutSpinner');
    const payLabel = form.querySelector('.pay-label');

    if (tierSel) tierSel.addEventListener('change', updateTotal);
    if (qtySel) qtySel.addEventListener('change', updateTotal);
    form.addEventListener('submit', e => e.preventDefault());

    payBtn.addEventListener('click', function () {
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const btn = payBtn;
      btn.disabled = true;
      if (spinner) spinner.classList.remove('d-none');
      if (payLabel) payLabel.style.display = 'none';

      setTimeout(function () {
        const fd = new FormData(form);
        const ticket = msaniiCreateTicketOrder({
          eventId: window.__checkoutEventId,
          tierId: fd.get('tierId'),
          attendeeName: fd.get('attendeeName'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          quantity: fd.get('quantity'),
          paymentMethod: fd.get('paymentMethod')
        });
        btn.disabled = false;
        if (spinner) spinner.classList.add('d-none');
        if (payLabel) payLabel.style.display = 'inline';

        if (ticket) {
          const modalEl = document.getElementById('checkoutModal');
          const modal = bootstrap.Modal.getInstance(modalEl) || bootstrap.Modal.getOrCreateInstance(modalEl);
          modal.hide();
          window.location.href = 'ticket.html?id=' + encodeURIComponent(ticket.id);
        } else {
          alert('Unable to process order: the selected tier may be sold out. Please try another tier or quantity.');
        }
      }, 1200);
    });
  });
})();
