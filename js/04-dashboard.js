function renderDashboard() {
  var grid = document.getElementById('trips-grid');
  if (!grid) return;
  var markup = trips.length === 0 ?
    '<div class="empty-state" id="empty-trips">' +
    '<span class="empty-icon">&#9992;&#65039;</span>' +
    '<p class="empty-title">No trips yet!</p>' +
    '<span class="empty-sub">Your travel journal is empty.<br />Create your first trip and start tracking<br />memories, expenses &amp; itineraries.</span>' +
    '<button class="btn btn-primary" onclick="openModal(\'modal-new-trip\')" style="transform:rotate(0.5deg);">&#43; Create First Trip</button>' +
    '</div>' :
    trips.map(function(trip, i) { return renderTripCard(trip, i); }).join('');

  // React renders the trip-list area. The fallback keeps the app working if a CDN is unavailable.
  if (window.renderDashboardReact && window.renderDashboardReact(markup)) return;
  grid.innerHTML = markup;
}

function renderTripCard(trip, i) {
  var rot = CARD_ROTS[i % CARD_ROTS.length];
  var washi = WASHI[i % WASHI.length];
  var totalSpent = trip.expenses.reduce(function(s, e) { return s + e.amount; }, 0);
  var confirmedCount = trip.itinerary.reduce(function(s, d) { return s + d.activities.filter(function(a) { return a.confirmed; }).length; }, 0);
  var photoUrl = getDestPhoto(trip.dest);
  var dateStr = trip.start ? fmtDate(trip.start) + ' - ' + fmtDate(trip.end) : 'Dates TBD';
  var countdown = getCountdown(trip.start);
  var statusHtml = '';
  if (trip.budget && totalSpent > trip.budget) statusHtml = '<span class="badge badge-owe" style="transform:rotate(-1.5deg)">Over Budget</span>';
  else if (totalSpent > 0) statusHtml = '<span class="badge badge-active" style="transform:rotate(1deg)">Active</span>';
  else statusHtml = '<span class="badge badge-settled" style="transform:rotate(2deg)">Planning</span>';
  var badges = '';
  if (confirmedCount > 0) badges += '<span class="badge badge-info">' + confirmedCount + ' confirmed</span>';
  if (totalSpent > 0) badges += '<span class="badge badge-info">&#8377;' + totalSpent.toFixed(0) + ' spent</span>';
  if (countdown !== null && countdown > 0) badges += '<span class="badge badge-active">' + countdown + ' days away</span>';
  else if (countdown === 0) badges += '<span class="badge badge-active">Today!</span>';
  var polRot = i % 2 === 0 ? '-1.5' : '1';
  return '<div class="journal-card ' + rot + '" onclick="openTrip(\'' + trip.id + '\')" id="card-' + trip.id + '">' +
    '<div class="washi-tape ' + washi + '"></div>' +
    '<div class="polaroid" style="transform:rotate(' + polRot + 'deg);margin-bottom:14px;">' +
    '<img src="' + photoUrl + '" alt="' + trip.dest + '" onerror="this.src=\'' + DEST_PHOTOS.default + '\'"/>' +
    '<span class="polaroid-caption">' + trip.dest.toLowerCase() + ', ' + (trip.start ? new Date(trip.start + 'T00:00:00').getFullYear() : '--') + '</span></div>' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-end;">' +
    '<div><h3 style="font-family:\'Caveat\',cursive;font-size:1.8rem;color:var(--primary);line-height:1.1;">' + trip.name + '</h3>' +
    '<p style="font-family:\'Space Mono\',monospace;font-size:0.68rem;color:var(--on-surf-var);margin-top:4px;">' + dateStr + ' · ' + trip.travelers.length + ' traveler' + (trip.travelers.length !== 1 ? 's' : '') + '</p>' +
    '<div style="margin-top:8px;display:flex;gap:5px;flex-wrap:wrap;">' + badges + '</div></div>' +
    statusHtml + '</div>' +
    '<button class="btn-icon btn-danger" style="position:absolute;top:10px;right:10px;font-size:0.68rem;" onclick="event.stopPropagation();deleteTrip(\'' + trip.id + '\')">' +
    '<span class="material-symbols-outlined" style="font-size:0.85rem;">delete</span></button></div>';
}

function openTrip(id) { currentTripId = id; showPage('trip'); }
function deleteTrip(id) {
  if (!confirm('Delete this trip? This cannot be undone.')) return;
  deleteTripFromBackend(id);
  trips = trips.filter(function(t) { return t.id !== id; });
  saveTrips(); renderDashboard(); showToast('Trip deleted.');
}

function initials(name) {
  return name.split(/\s+/).map(function(part) { return part.charAt(0); }).join('').slice(0, 2).toUpperCase();
}

