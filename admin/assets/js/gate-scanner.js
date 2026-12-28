/* Gate Scanner - camera, manual lookup, status actions */
(function () {
  var modeBadge = document.getElementById('modeBadge');
  var startScanBtn = document.getElementById('startScanBtn');
  var stopScanBtn = document.getElementById('stopScanBtn');
  var manualTicketId = document.getElementById('manualTicketId');
  var manualLookupBtn = document.getElementById('manualLookupBtn');
  var detailsEmpty = document.getElementById('ticketDetailsEmpty');
  var detailsCard = document.getElementById('ticketDetailsCard');
  var detEventTitle = document.getElementById('detEventTitle');
  var detEventMeta = document.getElementById('detEventMeta');
  var detTicketCode = document.getElementById('detTicketCode');
  var detAttendee = document.getElementById('detAttendee');
  var detTier = document.getElementById('detTier');
  var detTicketId = document.getElementById('detTicketId');
  var detStatusMsg = document.getElementById('detStatusMsg');
  var btnStatusValid = document.getElementById('btnStatusValid');
  var btnStatusCheckedIn = document.getElementById('btnStatusCheckedIn');
  var btnStatusInvalid = document.getElementById('btnStatusInvalid');

  var currentTicketId = null;
  var html5Scanner = null;
  var cameraActive = false;

  function showDetails(ticket) {
    detailsEmpty.style.display = 'none';
    detailsCard.style.display = '';
    currentTicketId = ticket.id;

    var ev = msaniiGetEvent(ticket.eventId);
    var when = ev ? msaniiEventWhen(ev) : { when: '—' };

    detEventTitle.textContent = ev ? ev.title : '—';
    detEventMeta.textContent = when.when + (ev ? ' · ' + ev.venue : '');
    detTicketCode.textContent = ticket.id;
    detTicketId.textContent = ticket.id;
    detAttendee.textContent = ticket.attendeeName;
    detTier.textContent = ticket.tierName + ' · KSh ' + Number(ticket.tierPrice).toLocaleString('en-KE', {minimumFractionDigits:2});

    var isCheckedIn = ticket.status === 'checked_in';
    detStatusMsg.textContent = isCheckedIn
      ? 'This ticket was already checked in at ' + (ticket.checkedInAt ? new Date(ticket.checkedInAt).toLocaleString() : '—')
      : 'Ticket is valid and ready for entry.';
    detStatusMsg.className = 'ticket-notice mt-3 text-' + (isCheckedIn ? 'info' : 'muted');

    btnStatusValid.style.display = isCheckedIn ? 'none' : '';
    btnStatusCheckedIn.style.display = isCheckedIn ? 'none' : '';
    btnStatusInvalid.style.display = '';
  }

  function clearDetails() {
    detailsEmpty.style.display = '';
    detailsCard.style.display = 'none';
    currentTicketId = null;
  }

  function setMode(label, cls) {
    modeBadge.textContent = label;
    modeBadge.className = 'badge ' + cls;
  }

  function showResult(msg, type) {
    detStatusMsg.textContent = msg;
    detStatusMsg.className = 'ticket-notice mt-3 text-' + (type === 'success' ? 'success' : type === 'danger' ? 'danger' : 'muted');
    setTimeout(function () { detStatusMsg.textContent = ''; }, 4000);
  }

  async function startCamera() {
    try {
      html5Scanner = new Html5Qrcode('reader');
      await html5Scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        function (decodedText) {
          if (currentTicketId === decodedText) return;
          verifyTicket(decodedText);
        },
        function () {}
      );
      cameraActive = true;
      startScanBtn.style.display = 'none';
      stopScanBtn.style.display = 'inline-block';
      setMode('CAMERA LIVE', 'bg-success');
    } catch (err) {
      console.warn('Camera unavailable:', err);
      startScanBtn.style.display = 'inline-block';
      Swal.fire({
        title: 'Camera unavailable',
        text: 'Camera access is not available on this device. Use Manual Ticket ID Lookup instead.',
        icon: 'warning',
        position: 'top-end',
        toast: true
      });
    }
  }

  function stopCamera() {
    if (html5Scanner && cameraActive) {
      html5Scanner.stop().then(function () { html5Scanner.clear(); }).catch(function () {});
      cameraActive = false;
    }
    startScanBtn.style.display = 'inline-block';
    stopScanBtn.style.display = 'none';
    setMode('SCANNER READY', 'bg-secondary');
  }

  function verifyTicket(ticketId) {
    if (!ticketId) return;
    var ticket = msaniiGetTicket(ticketId);
    if (!ticket) {
      showResult('Ticket not found in system.', 'danger');
      return;
    }
    showDetails(ticket);
  }

  function updateStatus(newStatus) {
    if (!currentTicketId) return;
    var res = msaniiSetTicketStatus(currentTicketId, newStatus);
    if (res.invalid) {
      showResult('Ticket not found.', 'danger');
      return;
    }
    var ticket = res.ticket;
    var labels = { valid: 'Marked Valid', checked_in: 'Checked In', invalid: 'Marked Invalid' };
    showResult(labels[newStatus] + ' for ' + ticket.attendeeName, 'success');
    showDetails(ticket);
  }

  if (startScanBtn) startScanBtn.addEventListener('click', startCamera);
  if (stopScanBtn) stopScanBtn.addEventListener('click', stopCamera);

  if (manualLookupBtn) manualLookupBtn.addEventListener('click', function () { verifyTicket(manualTicketId.value.trim()); });
  if (manualTicketId) {
    manualTicketId.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') verifyTicket(this.value.trim());
    });
  }

  if (btnStatusValid) btnStatusValid.addEventListener('click', function () { updateStatus('valid'); });
  if (btnStatusCheckedIn) btnStatusCheckedIn.addEventListener('click', function () { updateStatus('checked_in'); });
  if (btnStatusInvalid) btnStatusInvalid.addEventListener('click', function () { updateStatus('invalid'); });

  // URL prefill (e.g. from ticket page "Test at Gate Scanner")
  var params = new URLSearchParams(window.location.search);
  var prefill = params.get('id');
  if (prefill) {
    manualTicketId.value = prefill;
    verifyTicket(prefill);
  }

  // Demo reset with SweetAlert2
  var resetBtn = document.getElementById('demoResetBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      Swal.fire({
        title: 'Reset all demo data?',
        text: 'This will un-check all attendees and reset tickets/tiers/ledger to defaults.',
        icon: 'warning',
        position: 'top-end',
        toast: true,
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        confirmButtonText: 'Yes, reset',
        cancelButtonText: 'Cancel'
      }).then(function (result) {
        if (result.isConfirmed) {
          stopCamera();
          msaniiResetDemo();
          clearDetails();
          var toast = document.getElementById('demoToast');
          if (toast) {
            toast.classList.add('show');
            setTimeout(function () { toast.classList.remove('show'); }, 2000);
          }
        }
      });
    });
  }

  window.addEventListener('beforeunload', stopCamera);

})();
