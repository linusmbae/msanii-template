/* Attendees - attendee list, check-in/out, DataTables, SweetAlert2 */
(function () {
  var attendeesTable = document.getElementById('attendeesTable');
  var adminSearch = document.getElementById('adminSearch');
  var checkInBtn = document.getElementById('checkInBtn');
  var checkOutBtn = document.getElementById('checkOutBtn');
  var attendeeStatus = document.getElementById('attendeeStatus');
  var demoResetBtn = document.getElementById('demoResetBtn');
  var dt = null;

  function fmtDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString();
  }

  function renderAttendees() {
    if (!attendeesTable) return;
    var q = (adminSearch ? adminSearch.value : '').toLowerCase();
    var tickets = msaniiGetTickets().filter(function (t) {
      return !q ||
        t.id.toLowerCase().indexOf(q) !== -1 ||
        (t.attendeeName || '').toLowerCase().indexOf(q) !== -1 ||
        (t.email || '').toLowerCase().indexOf(q) !== -1 ||
        (t.tierName || '').toLowerCase().indexOf(q) !== -1 ||
        (t.eventTitle || '').toLowerCase().indexOf(q) !== -1;
    });

    var rows = tickets.map(function (t) {
      var statusClass = t.status === 'checked_in' ? 'badge-checked' : (t.status === 'invalid' ? 'badge-danger' : 'badge-valid');
      var statusLabel = t.status === 'checked_in' ? 'Checked In' : (t.status === 'invalid' ? 'Invalid' : 'Valid — Unused');
      var actionBtn = t.status === 'checked_in'
        ? '<button class="btn btn-sm btn-ghost check-out" data-id="' + t.id + '"><i class="bi bi-door-closed"></i></button>'
        : '<button class="btn btn-sm btn-gradient check-in" data-id="' + t.id + '"><i class="bi bi-door-open"></i></button>';
      return [
        '<code>' + t.id + '</code>',
        t.eventTitle || '—',
        t.attendeeName,
        t.tierName,
        'KSh ' + Number(t.amount || 0).toLocaleString('en-KE', {minimumFractionDigits:2}),
        '<span class="badge ' + statusClass + '">' + statusLabel + '</span>',
        '<a href="ticket.html?id=' + encodeURIComponent(t.id) + '" class="btn btn-sm btn-ghost" title="View ticket"><i class="bi bi-qr-code"></i></a> ' + actionBtn
      ];
    });

    if (dt) {
      dt.clear();
      if (!tickets.length) {
        return;
      }
      dt.rows.add(rows).draw();
      if (dt) dt.columns.adjust().draw(false);
      return;
    }

    var tbody = attendeesTable.querySelector('tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (!tickets.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-muted text-center py-4">No matching tickets.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map(function (r) {
      return '<tr>' + r.map(function (c, i) { return i === 6 ? '<td style="white-space: nowrap">' + c + '</td>' : '<td>' + c + '</td>'; }).join('') + '</tr>';
    }).join('');
  }

  if (attendeesTable) {
    attendeesTable.addEventListener('click', function (e) {
      var inBtn = e.target.closest('.check-in');
      if (inBtn) {
        var ticket = msaniiGetTicket(inBtn.dataset.id);
        if (ticket) {
          var res = msaniiCheckIn(ticket.id);
          if (res.invalid) {
            Swal.fire({
              title: 'Not found',
              text: 'Ticket not found.',
              icon: 'error',
              position: 'top-end',
              toast: true
            });
          } else if (res.duplicate) {
            Swal.fire({
              title: 'Already checked in',
              text: ticket.attendeeName + ' is already checked in at ' + (ticket.checkedInAt ? fmtDate(ticket.checkedInAt) : '—') + '.',
              icon: 'warning',
              position: 'top-end',
              toast: true
            });
          } else {
            Swal.fire({
              title: 'Access granted',
              text: ticket.attendeeName + ' checked in successfully.',
              icon: 'success',
              position: 'top-end',
              toast: true
            });
          }
          renderAttendees();
          return;
        }
      }
      var outBtn = e.target.closest('.check-out');
      if (outBtn) {
        msaniiSetTicketStatus(outBtn.dataset.id, 'valid');
        Swal.fire({
          title: 'Checked out',
          text: 'Ticket marked valid again.',
          icon: 'success',
          position: 'top-end',
          toast: true
        });
        renderAttendees();
      }
    });
  }

  if (checkInBtn) {
    checkInBtn.addEventListener('click', function () {
      Swal.fire({
        title: 'Check In all valid tickets?',
        text: 'This will mark all valid tickets as checked in.',
        icon: 'question',
        position: 'top-end',
        toast: true,
        showCancelButton: true,
        confirmButtonText: 'Yes, check in'
      }).then(function (result) {
        if (result.isConfirmed) {
          var tickets = msaniiGetTickets().filter(function (t) { return t.status === 'valid'; });
          tickets.forEach(function (t) { msaniiCheckIn(t.id); });
          Swal.fire({
            title: 'Done',
            text: tickets.length + ' tickets checked in.',
            icon: 'success',
            position: 'top-end',
            toast: true
          });
          renderAttendees();
        }
      });
    });
  }

  if (checkOutBtn) {
    checkOutBtn.addEventListener('click', function () {
      Swal.fire({
        title: 'Check Out all checked-in tickets?',
        text: 'This will mark all checked-in tickets as valid again.',
        icon: 'question',
        position: 'top-end',
        toast: true,
        showCancelButton: true,
        confirmButtonText: 'Yes, check out'
      }).then(function (result) {
        if (result.isConfirmed) {
          var tickets = msaniiGetTickets().filter(function (t) { return t.status === 'checked_in'; });
          tickets.forEach(function (t) { msaniiSetTicketStatus(t.id, 'valid'); });
          Swal.fire({
            title: 'Done',
            text: tickets.length + ' tickets checked out.',
            icon: 'success',
            position: 'top-end',
            toast: true
          });
          renderAttendees();
        }
      });
    });
  }

  if (window.jQuery && jQuery.fn && jQuery.fn.DataTable) {
    jQuery(document).ready(function () {
      dt = jQuery('#attendeesTable').DataTable({
        pageLength: 10,
        searching: true,
        paging: true,
        ordering: true,
        columnDefs: [{ orderable: false, targets: 6, className: 'action-td' }],
        language: { search: "Filter: ", searchPlaceholder: "Search attendees…" },
        dom: "<'row'<'col-sm-12 col-md-6'l><'col-sm-12 col-md-6'f>><'row'<'col-sm-12'tr>><'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>"
      });
      renderAttendees();
      if (adminSearch) adminSearch.addEventListener('input', function () { renderAttendees(); });
    });
  } else {
    if (adminSearch) adminSearch.addEventListener('input', renderAttendees);
    renderAttendees();
  }

  if (demoResetBtn) {
    demoResetBtn.addEventListener('click', function () {
      setTimeout(renderAttendees, 60);
    });
  }

})();


