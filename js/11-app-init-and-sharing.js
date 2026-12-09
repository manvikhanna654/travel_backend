// ─── URL PARAM: Detect shared link and load trip ──────────────────────────────

async function initApp() {
  // ES6: URLSearchParams to read query string
  var urlParams = new URLSearchParams(window.location.search);
  var sharedBinId = urlParams.get('tripId'); // e.g. ?tripId=abc123

  await loadTripsFromBackend();

  if (sharedBinId) {
    // User arrived via a shared link — fetch from cloud
    showToast('Loading shared trip... ☁️');
    var cloudTrip = await fetchTripFromCloud(sharedBinId);
    if (cloudTrip) {
      // Check if we already have this trip locally (avoid duplicates)
      var existing = trips.find(function(t) { return t.id === cloudTrip.id; });
      if (!existing) {
        trips.unshift(cloudTrip);
        await saveTripToBackend(cloudTrip);
      } else {
        // Overwrite local copy with latest cloud version
        var idx = trips.indexOf(existing);
        trips[idx] = cloudTrip;
        await saveTripToBackend(cloudTrip);
      }
      currentTripId = cloudTrip.id;
      renderDashboard();
      showPage('trip');
      // Show the guest banner so joining user can enter their name
      document.getElementById('guest-banner').style.display = 'flex';
      setSyncBadge('synced');
      showToast('Trip loaded! Add your name to collaborate. ✈️');
    } else {
      showToast('Could not load shared trip. Check the link or your connection.');
      renderDashboard();
    }
  } else renderDashboard();
}

// ─── SHARE MODAL FUNCTIONS ────────────────────────────────────────────────────

async function openShareModal() {
  var trip = getTrip(); if (!trip) return;
  openModal('modal-share-trip');
  var linkInput = document.getElementById('share-link-input');
  var statusEl = document.getElementById('share-cloud-status');

  trip.binId = trip.id;
  if (trip.binId) {
    // Already synced — just show the link
    var shareUrl = window.location.origin + window.location.pathname + '?tripId=' + trip.binId;
    linkInput.value = shareUrl;
    statusEl.textContent = '✅ Trip is live on cloud. Link is ready to share!';
    statusEl.style.color = 'var(--secondary)';
  } else {
    // First time sharing — save to cloud first
    linkInput.value = 'Uploading to cloud...';
    statusEl.textContent = '⏳ Saving trip to cloud...';
    statusEl.style.color = 'var(--on-surface-variant)';
    var binId = await saveTripToCloud(trip);
    if (binId) {
      var shareUrl = window.location.origin + window.location.pathname + '?tripId=' + binId;
      linkInput.value = shareUrl;
      statusEl.textContent = '✅ Trip saved to cloud! Link is ready to share.';
      statusEl.style.color = 'var(--secondary)';
    } else {
      linkInput.value = '';
      statusEl.textContent = '⚠️ Cloud save failed. Check your JSONBin API key in app.js.';
      statusEl.style.color = 'var(--error)';
    }
  }
}

function copyShareLink() {
  var linkInput = document.getElementById('share-link-input');
  if (!linkInput.value || linkInput.value === 'Uploading to cloud...') { showToast('Please wait, link is being generated...'); return; }
  // Use Clipboard API (modern browser standard)
  navigator.clipboard.writeText(linkInput.value).then(function() {
    var btn = document.getElementById('copy-btn');
    btn.innerHTML = '<span class="material-symbols-outlined" style="font-size:0.9rem;vertical-align:middle;">check</span> Copied!';
    btn.style.background = 'var(--secondary)';
    showToast('Link copied to clipboard! 🔗');
    setTimeout(function() {
      btn.innerHTML = '<span class="material-symbols-outlined" style="font-size:0.9rem;vertical-align:middle;">content_copy</span> Copy';
      btn.style.background = '';
    }, 2500);
  }).catch(function() {
    // Fallback for older browsers
    linkInput.select();
    document.execCommand('copy');
    showToast('Link copied! 🔗');
  });
}

// ─── GUEST NAME HANDLING ──────────────────────────────────────────────────────

function setGuestName() {
  var input = document.getElementById('guest-name-input');
  var name = input.value.trim();
  if (!name) { showToast('Please enter your name!'); return; }
  guestName = name;
  var trip = getTrip();
  // Add guest as a traveler if not already in the list
  if (trip && trip.travelers.indexOf(name) === -1) {
    trip.travelers.push(name);
    saveTrips();
    updateTripInCloud(trip);
    renderTripPage(); // Re-render to show new traveler chip
  }
  // Show confirmation, hide input
  document.getElementById('guest-name-display').style.display = 'block';
  document.getElementById('guest-name-display').textContent = '👋 Welcome, ' + name + '! You can now add expenses and items.';
  input.style.display = 'none';
  input.nextElementSibling.style.display = 'none'; // hide Join button
  showToast('Welcome ' + name + '! Happy travels! ✈️');
}

initAuthState();
setupLandingExperience();
initApp();

