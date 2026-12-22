/* Payout & Ledger - ledger table, payout setup, DataTables, SweetAlert2 */
(function () {
  var ledgerTable = document.getElementById('ledgerTable');
  var payoutForm = document.getElementById('payoutForm');
  var payoutModalEl = document.getElementById('payoutModal');
  var editPayoutBtn = document.getElementById('editPayoutBtn');
  var totalEl = document.getElementById('totalAmount');
  var adminSearch = document.getElementById('adminSearch');
  var demoResetBtn = document.getElementById('demoResetBtn');
  var dt = null;

  function fmtMoney(n) { return '$' + Number(n || 0).toFixed(2); }
  function fmtDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function loadLedger() {
    if (!ledgerTable) return;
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
        return;
      }
      dt.rows.add(rows).draw();
      if (dt) dt.columns.adjust().draw(false);
      return;
    }

    var tbody = ledgerTable.querySelector('tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (!ledger.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-muted text-center py-4">No transactions yet.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
    }).join('');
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

  if (adminSearch) adminSearch.addEventListener('input', loadLedger);

  if (window.jQuery && jQuery.fn && jQuery.fn.DataTable) {
    jQuery(document).ready(function () {
      loadLedger();
      dt = jQuery('#ledgerTable').DataTable({
        pageLength: 10,
        searching: true,
        paging: true,
        ordering: true,
        columnDefs: [{ orderable: false, targets: 6 }],
        language: { search: "Filter: ", searchPlaceholder: "Search ledger…" },
        dom: "<'row'<'col-sm-12 col-md-6'l><'col-sm-12 col-md-6'f>><'row'<'col-sm-12'tr>><'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>"
      });
      if (adminSearch) {
        adminSearch.addEventListener('input', function () { dt.search(this.value).draw(); });
      }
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
