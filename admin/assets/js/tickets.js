/* Ticket Tiers - CRUD with event selector, modal, DataTables, SweetAlert2 */
(function () {
  var eventSelect = document.getElementById('eventSelect');
  var tiersTable = document.getElementById('tiersTable');
  var currentEventLabel = document.getElementById('currentEventLabel');
  var addTierBtn = document.getElementById('addTierBtn');
  var tiersEmpty = document.getElementById('tiersEmpty');
  var tierForm = document.getElementById('tierForm');
  var editTierId = document.getElementById('editTierId');
  var tierModalEl = document.getElementById('tierModal');
  var tierModalTitle = document.getElementById('tierModalTitle');
  var adminSearch = document.getElementById('adminSearch');
  var demoResetBtn = document.getElementById('demoResetBtn');

  var currentEventId = null;
  var dt = null;

  function fmtMoney(n) { return 'KSh ' + Number(n || 0).toLocaleString('en-KE', {minimumFractionDigits:2}); }

  function getCurrentEventId() {
    var events = msaniiGetEvents();
    if (!events.length) return '';
    if (currentEventId && events.some(function (e) { return e.id === currentEventId; })) return currentEventId;
    currentEventId = events[0].id;
    return currentEventId;
  }

  function currentTiers() {
    return msaniiGetTiers(getCurrentEventId());
  }

  function populateEventSelect() {
    var events = msaniiGetEvents();
    if (!events.length) {
      eventSelect.innerHTML = '<option value="">No events</option>';
      currentEventLabel.textContent = 'No events created yet.';
      return;
    }
    eventSelect.innerHTML = events.map(function (e) { return '<option value="' + e.id + '">' + e.title + '</option>'; }).join('');
    getCurrentEventId();
    eventSelect.value = currentEventId;
    var ev = msaniiGetEvent(currentEventId);
    currentEventLabel.textContent = ev.title + ' — ' + msaniiEventWhen(ev).when;
  }

  function tierRows(tiers) {
    return tiers.map(function (tier) {
      var sold = tier.sold || 0;
      var pct = tier.quantity ? Math.round((sold / tier.quantity) * 100) : 0;
      return [
        '<strong>' + tier.name + '</strong>',
        fmtMoney(tier.price),
        sold + ' / ' + tier.quantity,
        '<div class="progress-wrap"><div class="progress-bar" style="width:' + pct + '%"></div></div>',
        '<span class="badge ' + (tier.active ? 'badge-valid' : 'badge-danger') + '">' + (tier.active ? 'Active' : 'Inactive') + '</span>',
        '<button class="btn btn-sm btn-toggle edit-tier" data-id="' + tier.id + '"><i class="bi bi-pencil"></i></button> ' +
        '<button class="btn btn-sm btn-delete delete-tier" data-id="' + tier.id + '"><i class="bi bi-trash"></i></button>'
      ];
    });
  }

  function renderTiers() {
    if (!tiersTable) return;
    var q = (adminSearch ? adminSearch.value : '').toLowerCase();
    var tiers = currentTiers().filter(function (t) {
      return !q || t.name.toLowerCase().indexOf(q) !== -1 || String(t.price).indexOf(q) !== -1;
    });

    if (dt) {
      dt.clear();
      tiersEmpty.style.display = 'none';
      if (!tiers.length) {
        tiersEmpty.style.display = '';
        return;
      }
      dt.rows.add(tierRows(tiers)).draw();
      dt.columns.adjust().draw(false);
      return;
    }

    tiersTable.querySelector('tbody').innerHTML = '';
    tiersEmpty.style.display = 'none';
    if (!tiers.length) {
      tiersTable.querySelector('tbody').innerHTML = '<tr><td colspan="6" class="text-muted text-center py-4">No matching tiers.</td></tr>';
      return;
    }
    tiers.forEach(function (tier) {
      var sold = tier.sold || 0;
      var pct = tier.quantity ? Math.round((sold / tier.quantity) * 100) : 0;
      var row = document.createElement('tr');
      row.innerHTML =
        '<td><strong>' + tier.name + '</strong></td>' +
        '<td>' + fmtMoney(tier.price) + '</td>' +
        '<td>' + sold + ' / ' + tier.quantity + '</td>' +
        '<td><div class="progress-wrap"><div class="progress-bar" style="width:' + pct + '%"></div></div></td>' +
        '<td><span class="badge ' + (tier.active ? 'badge-valid' : 'badge-danger') + '">' + (tier.active ? 'Active' : 'Inactive') + '</span></td>' +
        '<td style="white-space: nowrap"><button class="btn btn-sm btn-toggle edit-tier" data-id="' + tier.id + '"><i class="bi bi-pencil"></i></button> ' +
        '<button class="btn btn-sm btn-delete delete-tier" data-id="' + tier.id + '"><i class="bi bi-trash"></i></button></td>';
      tiersTable.appendChild(row);
    });

    setTimeout(function () {
      document.querySelectorAll('#tiersTable .progress-bar').forEach(function (b) {
        var w = b.style.width;
        b.style.width = '0%';
        setTimeout(function () { b.style.width = w; }, 50);
      });
    }, 100);
  }

  function openNewTier() {
    editTierId.value = '';
    tierForm.reset();
    tierModalTitle.textContent = 'Add Ticket Tier';
    bootstrap.Modal.getOrCreateInstance(tierModalEl).show();
  }

  function openEditTier(id) {
    var tier = currentTiers().find(function (t) { return t.id === id; });
    if (!tier) return;
    editTierId.value = tier.id;
    tierForm.tierName.value = tier.name;
    tierForm.price.value = tier.price;
    tierForm.quantity.value = tier.quantity;
    tierForm.perks.value = tier.perks || '';
    tierModalTitle.textContent = 'Edit Ticket Tier';
    bootstrap.Modal.getOrCreateInstance(tierModalEl).show();
  }

  function deleteTier(id) {
    var name = (adminSearch ? adminSearch.value : '') || 'this tier';
    Swal.fire({
      title: 'Delete tier?',
      text: 'This tier will be removed. This cannot be undone.',
      icon: 'warning',
      position: 'top-end',
      toast: true,
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete'
    }).then(function (result) {
      if (!result.isConfirmed) return;
      msaniiSaveTiers(currentTiers().filter(function (t) { return t.id !== id; }), getCurrentEventId());
      renderTiers();
      Swal.fire({
        title: 'Deleted',
        text: 'Tier removed.',
        icon: 'success',
        position: 'top-end',
        toast: true
      });
    });
  }

  tierForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var tiers = currentTiers();
    var data = {
      id: editTierId.value || 'tier-' + Date.now(),
      name: tierForm.tierName.value,
      price: parseFloat(tierForm.price.value),
      quantity: parseInt(tierForm.quantity.value),
      perks: tierForm.perks.value,
      active: true
    };
    var existing = tiers.find(function (t) { return t.id === data.id; });
    if (existing) data.sold = existing.sold;
    else data.sold = 0;

    var idx = tiers.findIndex(function (t) { return t.id === data.id; });
    if (idx >= 0) tiers[idx] = data; else tiers.push(data);
    msaniiSaveTiers(tiers, getCurrentEventId());
    bootstrap.Modal.getOrCreateInstance(tierModalEl).hide();
    renderTiers();
  });

  addTierBtn.addEventListener('click', openNewTier);

  document.addEventListener('click', function (e) {
    var editBtn = e.target.closest('.edit-tier');
    if (editBtn) openEditTier(editBtn.dataset.id);
    var delBtn = e.target.closest('.delete-tier');
    if (delBtn) deleteTier(delBtn.dataset.id);
  });

  eventSelect.addEventListener('change', function () {
    currentEventId = this.value;
    renderTiers();
  });
  adminSearch.addEventListener('input', function () { renderTiers(); });

  if (window.jQuery && jQuery.fn && jQuery.fn.DataTable) {
    jQuery(document).ready(function () {
      dt = jQuery('#tiersTable').DataTable({
        pageLength: 10,
        searching: true,
        paging: true,
        ordering: true,
        columnDefs: [{ orderable: false, targets: -1, className: 'action-td' }],
        language: { emptyTable: "No matching tiers." },
        dom: "<'row'<'col-sm-12 col-md-6'l><'col-sm-12 col-md-6'f>><'row'<'col-sm-12'tr>><'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>"
      });
      populateEventSelect();
      renderTiers();
    });
  } else {
    populateEventSelect();
    renderTiers();
  }

  if (demoResetBtn) {
    demoResetBtn.addEventListener('click', function () {
      setTimeout(function () {
        populateEventSelect();
        renderTiers();
      }, 60);
    });
  }

})();


