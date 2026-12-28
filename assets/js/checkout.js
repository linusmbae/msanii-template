/* ============================================================
   Msanii — Shared Checkout (direct artist payment modal)
   Used by the storefront and the events page.
   ============================================================ */
(function () {
  function money(n) { return 'KSh ' + Number(n || 0).toFixed(2); }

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
    totalEl.innerHTML = tier ? `<strong>Total: ${money(tier.price * qty)}</strong>` : '<strong>Total: KSh 0.00</strong>';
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
          sendTicketEmail(ticket, fd.get('email'), fd.get('attendeeName'));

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

  async function sendTicketEmail(ticket, toEmail, attendeeName) {
    const event = msaniiGetEvent(ticket.eventId);
    const when = event ? msaniiEventWhen(event) : { dateStr: '', timeStr: '', venue: '' };

    const content = `
      <p>Thank you, <strong>${escapeHtml(attendeeName)}!</strong> Your ticket is confirmed.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
        <tr><td style="padding: 8px 0; color: #64748b; width: 40%;"><strong>Ticket ID</strong></td><td style="padding: 8px 0; font-weight: 700; text-align: right;">${escapeHtml(ticket.id)}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;"><strong>Event</strong></td><td style="padding: 8px 0; font-weight: 700; text-align: right;">${escapeHtml(ticket.eventTitle)}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;"><strong>Tier</strong></td><td style="padding: 8px 0; text-align: right;">${escapeHtml(ticket.tierName)}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;"><strong>Date &amp; Time</strong></td><td style="padding: 8px 0; text-align: right;">${escapeHtml(when.dateStr + ' · ' + when.timeStr)}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;"><strong>Venue</strong></td><td style="padding: 8px 0; text-align: right;">${escapeHtml(event ? event.venue : '')}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;"><strong>Quantity</strong></td><td style="padding: 8px 0; text-align: right;">${ticket.quantity}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;"><strong>Amount Paid</strong></td><td style="padding: 8px 0; font-weight: 700; text-align: right;">KSh ${Number(ticket.amount).toLocaleString('en-KE', {minimumFractionDigits:2})}</td></tr>
      </table>
      <p style="color: #64748b; font-size: 14px;">Present your ticket (printed or on your phone) at the venue entrance. Each ticket can only be scanned once.</p>
      <p style="color: #64748b; font-size: 14px;">See you there! — Prince Indah &amp; the Msanii Team</p>
    `;

    try {
      const res = await fetch('includes/send-email.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: toEmail,
          subject: 'Your Ticket — ' + escapeHtml(ticket.eventTitle) + ' (' + escapeHtml(ticket.id) + ')',
          body: content,
          fromName: 'Prince Indah',
          fromEmail: 'info@siasainsight.co.ke',
          replyTo: 'bookings@prince-indah.live',
          ticket: {
            id: ticket.id,
            eventTitle: ticket.eventTitle,
            tierName: ticket.tierName,
            eventDate: when.dateStr,
            eventTime: when.timeStr,
            venue: event ? event.venue : '',
            attendeeName: ticket.attendeeName,
            quantity: ticket.quantity,
            amount: ticket.amount
          }
        })
      });
      const data = await res.json();
      if (!data.success) {
        console.warn('[Ticket Email] Failed:', data.error);
      }
    } catch (err) {
      console.warn('[Ticket Email] Error:', err.message);
    }
  }

  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
})();
