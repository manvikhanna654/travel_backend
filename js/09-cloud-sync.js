// ─── CLOUD SYNC HELPERS ───────────────────────────────────────────────────────

function setSyncBadge(state) {
  var badge = document.getElementById('sync-badge');
  if (!badge) return;
  if (state === 'syncing') { badge.style.display = 'inline-flex'; badge.textContent = '🔄 Syncing...'; badge.className = 'sync-badge syncing'; }
  else if (state === 'synced') { badge.style.display = 'inline-flex'; badge.textContent = '☁️ Synced'; badge.className = 'sync-badge synced'; }
  else { badge.style.display = 'none'; }
}

function showCloudStatus(msg) {
  var el = document.getElementById('share-cloud-status');
  if (el) el.textContent = msg;
}

// ─── CLOUD API FUNCTIONS (Async/Await + Fetch API) ────────────────────────────

// POST: Save a brand-new trip to the cloud and store the bin ID on the trip object
async function saveTripToCloud(trip) {
  var savedTrip = await saveTripToBackend(trip);
  return savedTrip ? savedTrip.id : null;
}

// PUT: Update an existing cloud bin with the latest trip state
async function updateTripInCloud(trip) {
  return saveTripToBackend(trip);
}

// GET: Fetch a shared trip by its bin ID (called when someone opens a shared link)
async function fetchTripFromCloud(binId) {
  try {
    var result = await apiRequest('/trips/' + encodeURIComponent(binId));
    return result.trip;
  } catch (err) {
    console.warn('Could not fetch shared trip:', err.message);
    return null;
  }
}

