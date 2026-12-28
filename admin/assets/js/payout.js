/* Payout & Ledger - ledger table, payout setup, DataTables, SweetAlert2 */
(function () {
  var ledgerTable = document.getElementById('ledgerTable');
  var payoutForm = document.getElementById('payoutForm');
  var payoutModalEl = document.getElementById('payoutModal');
  var editPayoutBtn = document.getElementById('editPayoutBtn');
  var totalEl = document.getElementById('totalAmount');
  var adminSearch = document.getElementById('adminSearch');
  var demoResetBtn = document.getElementById('demoResetBtn');
  var loaderEl = document.getElementById('ledgerLoader');
  var dt = null;

  function fmtMoney(n) { return 'KSh ' + Number(n || 0).toLocaleString('en-KE', {minimumFractionDigits:2}); }
  function fmtDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function loadLedger() {
    if (!ledgerTable) return;
    if (loaderEl) loaderEl.style.display = 'flex';
    var q = (adminSearch ? adminSearch.value : '').toLowerCase();
    var ledger = msaniiGetLedger().filter(function (tx) {
      return !q ||
        tx.ticketId.toLowerCase().indexOf(q) !== -1 ||
        tx.attendeeName.toLowerCase().indexOf(q) !== -1 ||
        tx.tier.toLowerCase().indexOf(q) !== -1 ||
        (tx.eventTitle || '').toLowerCase().indexOf(q) !== -1;
    });

    var total = msaniiGetLedger().reduce(function (s, t) { return s + (t.amount || 0); }, 0);
    if (totalEl) totalEl.textContent = fmtMoney(total);
    console.log('[Payout] Ledger loaded:', ledger.length, 'entries, total:', fmtMoney(total));

    var rows = ledger.map(function (tx) {
      return [
        '<code>' + tx.ticketId + '</code>',
        tx.eventTitle || tx.eventId,
        tx.attendeeName,
        tx.tier,
        fmtMoney(tx.amount),
        '<span class="badge badge-valid">' + tx.status + '</span>',
        fmtDate(tx.date)
      ];
    });

    if (dt) {
      dt.clear();
      if (!ledger.length) {
        if (loaderEl) loaderEl.style.display = 'none';
        return;
      }
      dt.rows.add(rows).draw();
      if (dt) dt.columns.adjust().draw(false);
      if (loaderEl) loaderEl.style.display = 'none';
      return;
    }

    var tbody = ledgerTable.querySelector('tbody');
    if (!tbody) { if (loaderEl) loaderEl.style.display = 'none'; return; }
    tbody.innerHTML = '';
    if (!ledger.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-muted text-center py-4">No transactions yet.</td></tr>';
      if (loaderEl) loaderEl.style.display = 'none';
      return;
    }
    tbody.innerHTML = rows.map(function (r) {
      return '<tr>' + r.map(function (c, i) { return i === 6 ? '<td style="white-space: nowrap">' + c + '</td>' : '<td>' + c + '</td>'; }).join('') + '</tr>';
    }).join('');
    if (loaderEl) loaderEl.style.display = 'none';
  }

  if (editPayoutBtn) {
    editPayoutBtn.addEventListener('click', function () {
      var saved = msaniiGetPayout();
      payoutForm.accountHolder.value = saved.accountHolder;
      payoutForm.bank.value = saved.bank;
      payoutForm.accountNumber.value = saved.accountNumber;
      payoutForm.currency.value = saved.currency;
      bootstrap.Modal.getOrCreateInstance(payoutModalEl).show();
    });
  }

  if (payoutForm) {
    payoutForm.addEventListener('submit', function (e) {
      e.preventDefault();
      msaniiSavePayout({
        accountHolder: payoutForm.accountHolder.value,
        bank: payoutForm.bank.value,
        accountNumber: payoutForm.accountNumber.value,
        currency: payoutForm.currency.value
      });
      console.log('[Payout] Payout details saved:', {
        accountHolder: payoutForm.accountHolder.value,
        bank: payoutForm.bank.value,
        accountNumber: payoutForm.accountNumber.value,
        currency: payoutForm.currency.value
      });
      bootstrap.Modal.getOrCreateInstance(payoutModalEl).hide();
      Swal.fire({
        title: 'Saved',
        text: 'Payout details updated.',
        icon: 'success',
        position: 'top-end',
        toast: true
      });
    });
  }

  if (window.jQuery && jQuery.fn && jQuery.fn.DataTable) {
    jQuery(document).ready(function () {
      dt = jQuery('#ledgerTable').DataTable({
        pageLength: 10,
        searching: true,
        paging: true,
        ordering: true,
        columnDefs: [{ orderable: false, targets: 6, className: 'action-td' }],
        language: { search: "Filter: ", searchPlaceholder: "Search ledger…" },
        dom: "<'row'<'col-sm-12 col-md-6'l><'col-sm-12 col-md-6'f>><'row'<'col-sm-12'tr>><'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>"
      });
      loadLedger();
      if (adminSearch) adminSearch.addEventListener('input', function () { loadLedger(); });
    });
  } else {
    loadLedger();
  }

  if (demoResetBtn) {
    demoResetBtn.addEventListener('click', function () {
      setTimeout(loadLedger, 60);
    });
  }

})();


