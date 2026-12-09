function addDay() {
  var trip = getTrip(); if (!trip) return;
  var label = document.getElementById('day-label-input').value.trim();
  if (!label) { showToast('Enter a day label!'); return; }
  trip.itinerary.push({ id: Date.now().toString(), label: label, activities: [] });
  saveTrips(); closeModal('modal-add-day'); document.getElementById('day-label-input').value = '';
  updateTripInCloud(trip); // async: sync new day to cloud
  renderItinerary(); showToast('Day added!');
}
function addActivity(dayId) {
  var trip = getTrip(); if (!trip) return;
  var input = document.getElementById('act-input-' + dayId); var text = input.value.trim(); if (!text) return;
  var day = trip.itinerary.find(function(d) { return d.id === dayId; }); if (!day) return;
  day.activities.push({ id: Date.now().toString(), text: text, upvotes: 0, downvotes: 0, confirmed: false });
  saveTrips(); input.value = '';
  updateTripInCloud(trip); // async: sync new activity to cloud
  renderItinerary(); showToast('Activity added!');
}
function voteActivity(dayId, actId, type) {
  var trip = getTrip(); if (!trip) return;
  var day = trip.itinerary.find(function(d) { return d.id === dayId; }); if (!day) return;
  var act = day.activities.find(function(a) { return a.id === actId; }); if (!act) return;
  if (type === 'up') act.upvotes++; else act.downvotes++;
  var maxNet = Math.max.apply(null, day.activities.map(function(a) { return a.upvotes - a.downvotes; }));
  day.activities.forEach(function(a) { a.confirmed = (a.upvotes - a.downvotes === maxNet && maxNet > 0); });
  saveTrips(); renderItinerary();
}
function deleteDay(dayId) { var trip = getTrip(); if (!trip) return; trip.itinerary = trip.itinerary.filter(function(d) { return d.id !== dayId; }); saveTrips(); renderItinerary(); }
function deleteActivity(dayId, actId) { var trip = getTrip(); if (!trip) return; var day = trip.itinerary.find(function(d) { return d.id === dayId; }); if (!day) return; day.activities = day.activities.filter(function(a) { return a.id !== actId; }); saveTrips(); renderItinerary(); }

function renderItinerary() {
  var trip = getTrip(); if (!trip) return;
  var tl = document.getElementById('itinerary-timeline');
  if (trip.itinerary.length === 0) { tl.innerHTML = '<div class="tip-strip"><span class="tip-icon">📓</span><span>Your journey diary is blank! Click <strong>+ Add Day</strong> to create day-by-day plans. Vote on activities and the best one gets highlighted automatically.</span></div>'; return; }
  tl.innerHTML = trip.itinerary.map(function(day, di) {
    var activityMarkup = day.activities.map(function(act) {
      var icon = act.text.indexOf('☕') === 0 ? '☕' : '✦';
      return '<div class="activity-item ' + (act.confirmed ? 'confirmed' : (act.downvotes > act.upvotes ? 'maybe' : '')) + '">' +
        '<span class="activity-icon" aria-hidden="true">' + icon + '</span>' +
        '<span class="activity-text">' + (act.confirmed ? '<span class="highlighter">' + act.text + '</span>' : act.text) + (act.confirmed ? ' <span class="confirmed-label">✓ confirmed</span>' : '') + '</span>' +
        '<span class="activity-votes" aria-label="Vote for ' + act.text + '">' +
        '<button class="vote-button vote-up" onclick="voteActivity(\'' + day.id + '\',\'' + act.id + '\',\'up\')" title="Upvote">↑ <span class="vote-count">' + act.upvotes + '</span></button>' +
        '<button class="vote-button vote-down" onclick="voteActivity(\'' + day.id + '\',\'' + act.id + '\',\'down\')" title="Downvote">↓ <span class="vote-count">' + act.downvotes + '</span></button></span>' +
        '<button class="activity-remove" onclick="deleteActivity(\'' + day.id + '\',\'' + act.id + '\')" title="Remove activity" aria-label="Remove ' + act.text + '">×</button></div>';
    }).join('');
    return '<div class="day-block">' +
      '<div class="day-dot"><span>' + String(di + 1).padStart(2, '0') + '</span></div>' +
      '<span class="day-tape" aria-hidden="true"></span><span class="day-paperclip" aria-hidden="true">⌇</span>' +
      '<div class="day-heading-row"><h3 class="day-heading">' + day.label + '</h3>' +
      '<button class="day-delete" onclick="deleteDay(\'' + day.id + '\')" title="Remove day" aria-label="Remove ' + day.label + '">×</button></div>' +
      (day.activities.length === 0 ? '<p class="day-empty">No plans yet — suggest something below ✦</p>' : activityMarkup) +
      '<div class="add-activity-form"><div class="add-activity-row">' +
      '<input id="act-input-' + day.id + '" class="journal-input" type="text" placeholder="Suggest an activity..." aria-label="Suggest an activity for ' + day.label + '" onkeydown="if(event.key===\'Enter\')addActivity(\'' + day.id + '\')" />' +
      '<button class="btn btn-sm add-activity-button" onclick="addActivity(\'' + day.id + '\')">+ Add</button></div></div></div>';
  }).join('');
}

function addCafeToDay(dayId, cafeName) {
  var trip = getTrip(); if (!trip) return;
  var day = trip.itinerary.find(function(d) { return d.id === dayId; });
  if (!day) { showToast('Day not found. Add days in Itinerary tab first!'); return; }
  day.activities.push({ id: Date.now().toString(), text: '☕ ' + cafeName, upvotes: 0, downvotes: 0, confirmed: false });
  saveTrips(); showToast('"' + cafeName + '" added to ' + day.label + '!');
}

async function searchCafes() {
  var city = document.getElementById('cafe-city-input').value.trim();
  if (!city) { showToast('Enter a city name!'); return; }
  var loading = document.getElementById('cafe-loading'); var grid = document.getElementById('cafe-grid');
  loading.style.display = 'block';
  grid.innerHTML = '<div class="cafe-skeleton-grid"><div class="cafe-skeleton"></div><div class="cafe-skeleton"></div><div class="cafe-skeleton"></div></div>';
  await new Promise(function(resolve) { setTimeout(resolve, 300); });
  loading.style.display = 'none';
  renderCafes(getCuratedCafes(city));
}
function getCuratedCafes(city) {
  var normalized = city.toLowerCase();
  var key = Object.keys(CURATED_CAFES).find(function(name) { return normalized.indexOf(name) !== -1; });
  var cityLabel = city.replace(/\s+/g, ' ').trim().replace(/\b\w/g, function(letter) { return letter.toUpperCase(); });
  var items = key ? CURATED_CAFES[key] : [
    ['The Morning Brew', 'A relaxed local-style cafe idea for coffee, breakfast, and a slow start.', 4.5],
    ['Old Town Coffee', 'A cosy stop for espresso, pastries, and a little neighbourhood atmosphere.', 4.4],
    ['The Green Table', 'A bright cafe idea with light meals, fresh drinks, and a peaceful setting.', 4.6],
    ['Roast & Wander', 'A casual coffee-and-bites pick for a break between sightseeing plans.', 4.3],
    ['The Courtyard Cafe', 'A laid-back place idea for brunch, conversation, and a relaxed afternoon.', 4.5],
    ['Sunset Brew House', 'An easy evening cafe idea for desserts, coffee, and winding down.', 4.4]
  ];
  return items.map(function(item, index) {
    return {
      name: item[0],
      description: item[1],
      rating: item[2],
      ratingLabel: key ? 'TripSplit pick' : 'Sample idea',
      address: key ? key.charAt(0).toUpperCase() + key.slice(1) : cityLabel,
      photoUrl: CURATED_CAFE_IMAGES[index % CURATED_CAFE_IMAGES.length],
      isSample: !key
    };
  });
}
function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>'"]/g, function(char) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char];
  });
}
function renderCafes(cafes) {
  var grid = document.getElementById('cafe-grid'); var trip = getTrip();
  if (cafes.length === 0) { grid.innerHTML = '<div class="cafe-empty"><span class="material-symbols-outlined">local_cafe</span><strong>No cafes found</strong><p>Try another city or a nearby neighbourhood.</p></div>'; return; }
  grid.innerHTML = cafes.map(function(cafe, i) {
    var name = cafe.name || 'Cafe';
    var safeName = escapeHtml(name);
    var addr = escapeHtml(cafe.address || 'Address not available');
    var score = cafe.rating ? Number(cafe.rating).toFixed(1) : '--';
    var reviewCount = cafe.ratingLabel || (cafe.reviewCount ? Number(cafe.reviewCount).toLocaleString() + ' reviews' : 'No reviews');
    var description = escapeHtml(cafe.description || cafe.category || 'A local cafe worth exploring.');
    var photoUrl = cafe.photoUrl ? escapeHtml(cafe.photoUrl) : '';
    var highlyRated = cafe.rating && cafe.rating >= 4.5;
    var photo = photoUrl ? '<img class="cafe-photo" src="' + photoUrl + '" alt="Illustrative cafe image for ' + safeName + '" loading="lazy" />' : '<div class="cafe-photo cafe-photo-placeholder"><span class="material-symbols-outlined">local_cafe</span></div>';
    var daySelHtml = trip && trip.itinerary.length > 0 ?
      '<div class="cafe-checkin"><label>CHECK IN TO A DAY</label><select class="journal-input cafe-sel-' + i + '">' +
      trip.itinerary.map(function(d) { return '<option value="' + d.id + '">' + d.label + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-sm cafe-add-btn" onclick="addCafeToItinerary(' + JSON.stringify(name).replace(/</g, '\\u003c') + ',' + i + ')"><span class="material-symbols-outlined">add</span> Add to Day</button></div>' :
      '<p class="cafe-no-day">Add a day in Itinerary first</p>';
    return '<article class="cafe-card">' +
      '<div class="cafe-photo-wrap">' + photo + '<span class="cafe-photo-tag">' + (cafe.isSample ? 'Sample idea' : 'Illustrative image') + '</span></div>' +
      '<div class="cafe-card-body"><p class="cafe-name">' + safeName + '</p><p class="cafe-description">' + description + '</p><p class="cafe-address"><span class="material-symbols-outlined">location_on</span>' + addr + '</p><div class="cafe-card-meta"><span class="cafe-rating"><span class="material-symbols-outlined">star</span>' + score + ' / 5</span><span class="cafe-meta-note">' + reviewCount + '</span></div>' + daySelHtml + '</div></article>';
  }).join('');
}
function addCafeToItinerary(cafeName, idx) {
  var sel = document.querySelector('.cafe-sel-' + idx);
  if (!sel) { showToast('No day selected!'); return; }
  addCafeToDay(sel.value, cafeName);
}

function addPackItem() {
  var trip = getTrip(); if (!trip) return;
  var input = document.getElementById('pack-input'); var text = input.value.trim(); if (!text) return;
  trip.packing.push({ id: Date.now().toString(), text: text, checked: false });
  saveTrips(); input.value = '';
  updateTripInCloud(trip); // async: sync new packing item to cloud
  renderPackingList(); showToast('Item added!');
}
function togglePack(itemId) { var trip = getTrip(); if (!trip) return; var item = trip.packing.find(function(p) { return p.id === itemId; }); if (item) { item.checked = !item.checked; saveTrips(); renderPackingList(); } }
function deletePackItem(itemId) { var trip = getTrip(); if (!trip) return; trip.packing = trip.packing.filter(function(p) { return p.id !== itemId; }); saveTrips(); renderPackingList(); }
function renderPackingList() {
  var trip = getTrip(); if (!trip) return;
  var checked = trip.packing.filter(function(p) { return p.checked; }).length;
  document.getElementById('packing-progress-badge').textContent = checked + '/' + trip.packing.length + ' packed';
  var list = document.getElementById('packing-list');
  if (trip.packing.length === 0) { list.innerHTML = '<div class="tip-strip"><span class="tip-icon">🎒</span><span>Your bag is empty! Type an item above and press <strong>Enter</strong> or <strong>+ Add</strong> to start your packing list.</span></div>'; return; }
  list.innerHTML = trip.packing.map(function(item) {
    return '<div class="pack-item ' + (item.checked ? 'checked' : '') + '">' +
      '<div class="pack-check ' + (item.checked ? 'checked' : '') + '" onclick="togglePack(\'' + item.id + '\')">' + (item.checked ? '✓' : '') + '</div>' +
      '<span style="flex:1;font-size:0.88rem;">' + item.text + '</span>' +
      '<button class="btn-icon btn-danger" onclick="deletePackItem(\'' + item.id + '\')" style="font-size:0.7rem;">✕</button></div>';
  }).join('');
}

function fmtDate(d) { if (!d) return '--'; var dt = new Date(d + 'T00:00:00'); return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }
function getCountdown(startDate) { if (!startDate) return null; var now = new Date(); now.setHours(0, 0, 0, 0); var start = new Date(startDate + 'T00:00:00'); return Math.round((start - now) / (1000 * 60 * 60 * 24)); }
function getDestPhoto(dest) { var key = (dest || '').toLowerCase().split(',')[0].trim(); return DEST_PHOTOS[key] || DEST_PHOTOS['default']; }

