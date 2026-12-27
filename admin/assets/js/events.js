/* Events - CRUD with overlap validation, modal, DataTables, SweetAlert2 */
(function () {
  var eventForm = document.getElementById('eventForm');
  var editEventId = document.getElementById('editEventId');
  var eventModalEl = document.getElementById('eventModal');
  var eventModalTitle = document.getElementById('eventModalTitle');
  var eventsTable = document.getElementById('eventsTable');
  var addEventBtn = document.getElementById('addEventBtn');
  var demoResetBtn = document.getElementById('demoResetBtn');

  var placeholder = 'assets/img/placeholder.svg';
  var dt = null;

  function fmtDate(ev) {
    if (!ev || !ev.date) return '—';
    var d = new Date(ev.date + 'T' + (ev.startTime || '18:00'));
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function fmtTime(ev) {
    if (!ev) return '—';
    return (ev.startTime || '18:00') + ' – ' + (ev.endTime || '21:00');
  }

  function openNewEvent() {
    editEventId.value = '';
    eventForm.reset();
    eventForm.date.value = new Date().toISOString().slice(0, 10);
    eventForm.startTime.value = '20:00';
    eventForm.endTime.value = '23:00';
    eventForm.totalCapacity.value = 100;
    eventModalTitle.textContent = 'Add Event';
    bootstrap.Modal.getOrCreateInstance(eventModalEl).show();
  }

  function openEditEvent(id) {
    var ev = msaniiGetEvent(id);
    if (!ev) return;
    editEventId.value = ev.id;
    eventForm.title.value = ev.title;
    eventForm.date.value = ev.date;
    eventForm.startTime.value = ev.startTime || '20:00';
    eventForm.endTime.value = ev.endTime || '23:00';
    eventForm.doors.value = ev.doors || '';
    eventForm.venue.value = ev.venue || '';
    eventForm.venueAddress.value = ev.venueAddress || '';
    eventForm.description.value = ev.description || '';
    eventForm.image.value = (ev.image && ev.image.indexOf('data:') !== 0) ? ev.image : '';
    eventForm.totalCapacity.value = ev.totalCapacity;
    eventModalTitle.textContent = 'Edit Event';
    bootstrap.Modal.getOrCreateInstance(eventModalEl).show();
  }

  function deleteEvent(id, name) {
    var events = msaniiGetEvents();
    if (events.length <= 1) {
      Swal.fire({
        title: 'Cannot delete',
        text: 'At least one event must remain.',
        icon: 'warning',
        position: 'top-end',
        toast: true
      });
      return;
    }
    Swal.fire({
      title: 'Delete event?',
      text: '"' + name + '" and all its tickets/ledger entries will be removed. This cannot be undone.',
      icon: 'warning',
      position: 'top-end',
      toast: true,
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete'
    }).then(function (result) {
      if (!result.isConfirmed) return;
      msaniiSet(MSANII_STORAGE.TICKETS, msaniiGetTickets().filter(function (t) { return t.eventId !== id; }));
      msaniiSet(MSANII_STORAGE.LEDGER, msaniiGetLedger().filter(function (t) { return t.eventId !== id; }));
      msaniiSaveEvents(events.filter(function (e) { return e.id !== id; }));
      renderEvents();
      Swal.fire({
        title: 'Deleted',
        text: 'Event and related data removed.',
        icon: 'success',
        position: 'top-end',
        toast: true
      });
    });
  }

  function renderEvents() {
    if (!eventsTable) return;
    var events = msaniiGetEvents();
    var rows = events.map(function (ev) {
      var when = msaniiEventWhen(ev);
      var tiers = msaniiGetTiers(ev.id);
      var sold = tiers.reduce(function (s, t) { return s + (t.sold || 0); }, 0);
      var eventDate = new Date(ev.date + 'T' + (ev.startTime || '23:59') + ':00');
      var status = eventDate.getTime() > Date.now() ? 'Active' : 'Expired';
      var statusClass = status === 'Active' ? 'text-success' : 'text-muted';
      return [
        '<div class="d-flex align-items-center gap-2">' +
          '<img src="' + (ev.image ? ev.image : placeholder) + '" alt="" style="width:48px;height:48px;object-fit:cover;flex:0 0 48px;">' +
          '<div><div class="admin-heading">' + ev.title + '</div><div class="text-muted small">' + ev.id + '</div></div>' +
        '</div>',
        when.when,
        '<div>' + (ev.venue || '—') + '</div>' + (ev.venueAddress ? '<div class="text-muted small">' + ev.venueAddress + '</div>' : ''),
        String(ev.totalCapacity || 0),
        '<span class="' + statusClass + '">' + status + '</span>',
        tiers.length + ' tier(s) · ' + sold + ' sold',
        '<button class="btn btn-sm btn-toggle edit-event" data-id="' + ev.id + '"><i class="bi bi-pencil"></i></button> ' +
        '<button class="btn btn-sm btn-delete delete-event" data-id="' + ev.id + '"><i class="bi bi-trash"></i></button>'
      ];
    });

    if (dt) {
      dt.clear();
      if (!events.length) {
        return;
      }
      dt.rows.add(rows).draw();
      if (dt) dt.columns.adjust().draw(false);
      return;
    }

    eventsTable.querySelector('tbody').innerHTML = '';
    if (!events.length) {
      eventsTable.querySelector('tbody').innerHTML = '<tr><td colspan="7" class="text-muted text-center py-4">No events yet. Add your first event.</td></tr>';
      return;
    }
    eventsTable.querySelector('tbody').innerHTML = rows.map(function (r) {
      return '<tr>' + r.map(function (c, i) { return i === 5 ? '<td style="white-space: nowrap">' + c + '</td>' : '<td>' + c + '</td>'; }).join('') + '</tr>';
    }).join('');
  }

  eventForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = {
      id: editEventId.value || 'evt-' + Date.now(),
      title: eventForm.title.value.trim(),
      date: eventForm.date.value,
      startTime: eventForm.startTime.value,
      endTime: eventForm.endTime.value,
      doors: eventForm.doors.value.trim(),
      venue: eventForm.venue.value.trim(),
      venueAddress: eventForm.venueAddress.value.trim(),
      description: eventForm.description.value.trim(),
      image: eventForm.image.value.trim(),
      totalCapacity: parseInt(eventForm.totalCapacity.value) || 0
    };

    if (data.endTime <= data.startTime) {
      Swal.fire({
        title: 'Invalid times',
        text: 'End time must be after start time.',
        icon: 'error',
        position: 'top-end',
        toast: true
      });
      return;
    }

    var conflict = msaniiEventOverlaps(data, editEventId.value || undefined);
    if (conflict) {
      var cWhen = msaniiEventWhen(conflict);
      Swal.fire({
        title: 'Overlap detected',
        text: '"' + data.title + '" overlaps "' + conflict.title + '" (' + cWhen.when + '). Please choose a different time.',
        icon: 'error',
        position: 'top-end',
        toast: true
      });
      return;
    }

    var events = msaniiGetEvents();
    var idx = events.findIndex(function (x) { return x.id === data.id; });
    if (idx >= 0) {
      data.tiers = events[idx].tiers || [];
      events[idx] = data;
    } else {
      data.tiers = [];
      events.push(data);
    }
    msaniiSaveEvents(events);
    bootstrap.Modal.getOrCreateInstance(eventModalEl).hide();
    renderEvents();
    Swal.fire({
      title: 'Saved',
      text: 'Event updated successfully.',
      icon: 'success',
      position: 'top-end',
      toast: true
    });
  });

  addEventBtn.addEventListener('click', openNewEvent);

  document.addEventListener('click', function (e) {
    var editBtn = e.target.closest('.edit-event');
    if (editBtn) openEditEvent(editBtn.dataset.id);
    var delBtn = e.target.closest('.delete-event');
    if (delBtn) deleteEvent(delBtn.dataset.id, delBtn.closest('tr') ? delBtn.closest('tr').querySelector('td').textContent : 'this event');
  });

  if (window.jQuery && jQuery.fn && jQuery.fn.DataTable) {
    jQuery(document).ready(function () {
      dt = jQuery('#eventsTable').DataTable({
        pageLength: 10,
        searching: true,
        paging: true,
        ordering: true,
        columnDefs: [{ orderable: false, targets: 6, className: 'action-td' }],
        language: { search: "Filter: ", searchPlaceholder: "Search events…" },
        dom: "<'row'<'col-sm-12 col-md-6'l><'col-sm-12 col-md-6'f>><'row'<'col-sm-12'tr>><'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>"
      });
      renderEvents();
    });
  } else {
    renderEvents();
  }

  if (demoResetBtn) {
    demoResetBtn.addEventListener('click', function () {
      setTimeout(renderEvents, 60);
    });
  }

})();
