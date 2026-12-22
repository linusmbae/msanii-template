/* ============================================================
   Admin Common - shared logic across all admin pages
   ============================================================ */

(function () {
  // Auth guard
  if (sessionStorage.getItem('artist_logged_in') !== 'true') {
    window.location.href = 'admin-login.html';
    return;
  }

  // Set admin user name
  var adminUserNameEl = document.getElementById('adminUserName');
  if (adminUserNameEl && typeof msaniiGetArtist === 'function') {
    adminUserNameEl.textContent = msaniiGetArtist().name;
  }

  // Logout handler with confirmation + result alert
  function setupLogout(btnId) {
    var el = document.getElementById(btnId);
    if (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        Swal.fire({
          title: 'Log out?',
          text: 'You will be signed out of your artist dashboard.',
          icon: 'question',
          position: 'top-end',
          toast: true,
          showCancelButton: true,
          confirmButtonText: 'Yes, log out',
          cancelButtonText: 'Cancel',
          confirmButtonColor: '#dc2626',
          cancelButtonColor: '#6b7280'
        }).then(function (result) {
          if (result.isConfirmed) {
            sessionStorage.removeItem('artist_logged_in');
            Swal.fire({
              icon: 'success',
              title: 'Signed out',
              text: 'You have been logged out successfully.',
              position: 'top-end',
              toast: true
            }).then(function () {
              window.location.href = 'admin-login.html';
            });
          }
        });
      });
    }
  }
  setupLogout('logoutLink');

  // Sidebar toggle (desktop collapse / mobile open-close)
  var adminShell = document.querySelector('.admin-shell');
  var sidebarToggle = document.getElementById('sidebarToggle');
  var adminSidebar = document.getElementById('adminSidebar');
  if (sidebarToggle && adminSidebar) {
    sidebarToggle.addEventListener('click', function () {
      if (window.innerWidth <= 991.98) {
        adminShell.classList.toggle('admin-sidebar-open');
      } else {
        adminSidebar.classList.toggle('collapsed');
      }
    });
  }

  // Overlay tap closes mobile sidebar
  var sidebarOverlay = document.getElementById('sidebarOverlay');
  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', function () {
      if (adminShell) adminShell.classList.remove('admin-sidebar-open');
    });
  }

  // Profile dropdown
  var profileMenu = document.getElementById('adminProfileMenu');
  var adminUser = document.querySelector('.admin-user');
  if (profileMenu && adminUser) {
    adminUser.addEventListener('click', function (e) {
      e.stopPropagation();
      profileMenu.classList.toggle('open');
    });
    document.addEventListener('click', function () {
      profileMenu.classList.remove('open');
    });
  }

  // Demo reset with SweetAlert2
  function setupDemoReset(btnId, afterReset) {
    var btn = document.getElementById(btnId);
    if (!btn) return;
    btn.addEventListener('click', function () {
      Swal.fire({
        title: 'Reset demo data?',
        text: 'All demo data (events, tiers, tickets, ledger) will be reset to defaults. This cannot be undone.',
        icon: 'warning',
        position: 'top-end',
        toast: true,
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, reset',
        cancelButtonText: 'Cancel'
      }).then(function (result) {
        if (result.isConfirmed) {
          msaniiResetDemo();
          var toast = document.getElementById('demoToast');
          if (toast) {
            toast.classList.add('show');
            setTimeout(function () { toast.classList.remove('show'); }, 2000);
          }
          if (typeof afterReset === 'function') afterReset();
        }
      });
    });
  }
  setupDemoReset('demoResetBtn');
  setupDemoReset('demoResetSettings');

})();
