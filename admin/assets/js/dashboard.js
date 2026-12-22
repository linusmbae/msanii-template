/* Dashboard - KPIs, charts, recent transactions, DataTables (API-driven) */
(function () {
  function fmtMoney(n) { return '$' + Number(n || 0).toFixed(2); }
  function fmtDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function renderKPIs() {
    var kpiRow = document.getElementById('kpiRow');
    if (!kpiRow) return;
    var events = msaniiGetEvents();
    var tiersAll = events.flatMap(function (e) { return e.tiers || []; });
    var tickets = msaniiGetTickets();
    var ledger = msaniiGetLedger();
    var gross = ledger.reduce(function (s, t) { return s + (t.amount || 0); }, 0);
    var sold = tickets.reduce(function (s, t) { return s + t.quantity; }, 0);
    var capacity = 0, remaining = 0;
    events.forEach(function (ev) {
      var evCap = ev.totalCapacity || 0;
      var soldInEv = tickets.filter(function (t) { return t.eventId === ev.id; }).reduce(function (s, t) { return s + t.quantity; }, 0);
      capacity += evCap;
      remaining += Math.max(evCap - soldInEv, 0);
    });
    var validTickets = tickets.filter(function (t) { return t.status === 'valid'; }).length;
    var activeTiers = tiersAll.filter(function (t) { return t.active; }).length;
    var checkedIn = tickets.filter(function (t) { return t.status === 'checked_in'; }).length;

    kpiRow.innerHTML = [
      '<div class="kpi-card"><div class="label">Total Gross Revenue</div><div class="value">' + fmtMoney(gross) + '</div><div class="delta up"><i class="bi bi-arrow-up"></i> Wired direct to artist</div><div class="kpi-icon"><i class="bi bi-wallet2"></i></div></div>',
      '<div class="kpi-card"><div class="label">Total Events</div><div class="value">' + events.length + '</div><div class="delta up"><i class="bi bi-calendar3"></i> scheduled</div><div class="kpi-icon"><i class="bi bi-calendar3"></i></div></div>',
      '<div class="kpi-card"><div class="label">Active Tiers</div><div class="value">' + activeTiers + '</div><div class="delta up"><i class="bi bi-ticket"></i> on sale</div><div class="kpi-icon"><i class="bi bi-ticket"></i></div></div>',
      '<div class="kpi-card"><div class="label">Total Tickets Sold</div><div class="value">' + sold + '</div><div class="delta up"><i class="bi bi-ticket"></i> across ' + tiersAll.length + ' tiers</div><div class="kpi-icon"><i class="bi bi-ticket"></i></div></div>',
      '<div class="kpi-card"><div class="label">Valid Tickets</div><div class="value">' + validTickets + '</div><div class="delta up"><i class="bi bi-qr-code"></i> awaiting check-in</div><div class="kpi-icon"><i class="bi bi-qr-code"></i></div></div>',
      '<div class="kpi-card"><div class="label">Remaining Capacity</div><div class="value">' + remaining + '</div><div class="delta ' + (sold >= capacity ? 'down' : 'up') + '"><i class="bi bi-' + (sold >= capacity ? 'x-circle' : 'people') + '"></i> of ' + capacity + '</div><div class="kpi-icon"><i class="bi bi-people"></i></div></div>',
      '<div class="kpi-card"><div class="label">Checked-In Attendees</div><div class="value">' + checkedIn + '</div><div class="delta up"><i class="bi bi-door-open"></i> at the gate</div><div class="kpi-icon"><i class="bi bi-door-open"></i></div></div>'
    ].join('');
  }

  var revenueChart = null;
  var statusChart = null;

  function renderCharts() {
    var events = msaniiGetEvents();
    var tickets = msaniiGetTickets();

    var revLabels = events.map(function (ev) { return ev.title; });
    var revData = events.map(function (ev) {
      return tickets.filter(function (t) { return t.eventId === ev.id; }).reduce(function (s, t) { return s + (t.amount || 0); }, 0);
    });

    var revCtx = document.getElementById('revenueChart');
    if (revCtx) {
      if (revenueChart) revenueChart.destroy();
      revenueChart = new Chart(revCtx.getContext('2d'), {
        type: 'bar',
        data: {
          labels: revLabels,
          datasets: [{
            label: 'Revenue ($)',
            data: revData,
            backgroundColor: 'rgba(37, 99, 235, 0.7)',
            borderColor: 'rgba(37, 99, 235, 1)',
            borderWidth: 1,
            borderRadius: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { callback: function (v) { return '$' + v; } } },
            x: { ticks: { font: { size: 11 } } }
          }
        }
      });
    }

    var valid = tickets.filter(function (t) { return t.status === 'valid'; }).length;
    var checkedIn = tickets.filter(function (t) { return t.status === 'checked_in'; }).length;
    var invalid = tickets.filter(function (t) { return t.status === 'invalid'; }).length;

    var stCtx = document.getElementById('statusChart');
    if (stCtx) {
      if (statusChart) statusChart.destroy();
      statusChart = new Chart(stCtx.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: ['Valid', 'Checked In', 'Invalid'],
          datasets: [{
            data: [valid, checkedIn, invalid],
            backgroundColor: ['rgba(37, 99, 235, 0.8)', 'rgba(16, 185, 129, 0.8)', 'rgba(239, 68, 68, 0.8)'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { font: { size: 11 } } },
            title: { display: false }
          },
          cutout: '70%'
        }
      });
    }
  }

  var dt = null;

  function renderRecent() {
    var tbody = document.querySelector('#recentTable tbody');
    if (!tbody) return;
    var ledger = msaniiGetLedger().slice(0, 10);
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

    // Fallback (no DataTables): plain rows
    tbody.innerHTML = '';
    if (!ledger.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-muted text-center py-4">No transactions yet.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
    }).join('');
  }

  function renderAll() {
    renderKPIs();
    renderCharts();
    renderRecent();
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Create DataTable first (on empty tbody) so renderRecent() never
    // manipulates innerHTML while a live DataTable is attached.
    if (window.jQuery && jQuery.fn && jQuery.fn.DataTable) {
      dt = jQuery('#recentTable').DataTable({
        pageLength: 10,
        searching: true,
        paging: true,
        ordering: true,
        columnDefs: [{ orderable: false, targets: -1 }],
        language: { search: "Filter: ", searchPlaceholder: "Search transactions…" },
        dom: "<'row'<'col-sm-12 col-md-6'l><'col-sm-12 col-md-6'f>>" +
             "<'row'<'col-sm-12'tr>>" +
             "<'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>"
      });
    }

    renderAll();

    // Demo reset: re-render via API (no destroy/recreate to avoid desync)
    var resetBtn = document.getElementById('demoResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        setTimeout(function () {
          renderKPIs();
          renderCharts();
          renderRecent();
        }, 60);
      });
    }
  });

})();
