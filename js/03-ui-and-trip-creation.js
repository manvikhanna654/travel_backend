function switchTab(tab) {
  document.querySelectorAll('.tab-panel').forEach(function(p) { p.classList.remove('active'); });
  document.querySelectorAll('.trip-tab').forEach(function(t) { t.classList.remove('active'); });
  document.getElementById('tab-' + tab).classList.add('active');
  document.querySelector('[data-tab="' + tab + '"]').classList.add('active');
  if (tab === 'expenses') renderExpenses();
  if (tab === 'itinerary') renderItinerary();
  if (tab === 'packing') renderPackingList();
  if (tab === 'cafes') {
    var cafeInput = document.getElementById('cafe-city-input');
    var activeTrip = getTrip();
    if (activeTrip && cafeInput && !cafeInput.value.trim()) cafeInput.value = activeTrip.dest;
    if (cafeInput && cafeInput.value.trim()) searchCafes();
  }
  if (tab === 'polls') renderPolls();
  if (tab === 'debts') renderDebts();
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
  if (id === 'modal-add-expense') populateExpenseModal();
  if (id === 'modal-new-trip') resetTripForm();
}
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal-overlay').forEach(function(m) {
  m.addEventListener('click', function(e) { if (e.target === m) m.classList.remove('open'); });
});

function toggleMobileMenu() {
  var m = document.getElementById('mobile-menu');
  m.style.display = m.style.display === 'none' ? 'block' : 'none';
}
function showToast(msg) {
  var t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 2800);
}

function resetTripForm() {
  currentTravelers = [];
  ['trip-name-input','trip-dest-input','trip-start-input','trip-end-input','trip-budget-input','traveler-input'].forEach(function(id) { document.getElementById(id).value = ''; });
  renderTravelerChips();
}
function handleTravelerInput(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    var val = e.target.value.trim().replace(/,$/, '');
    if (val && currentTravelers.indexOf(val) === -1) { currentTravelers.push(val); renderTravelerChips(); }
    e.target.value = '';
  }
}
function renderTravelerChips() {
  document.getElementById('traveler-chips').innerHTML = currentTravelers.map(function(t, i) {
    return '<span class="chip">' + t + '<button class="chip-remove" onclick="removeTraveler(' + i + ')">x</button></span>';
  }).join('');
}
function removeTraveler(i) { currentTravelers.splice(i, 1); renderTravelerChips(); }

function createTrip() {
  var name = document.getElementById('trip-name-input').value.trim();
  var dest = document.getElementById('trip-dest-input').value.trim();
  var start = document.getElementById('trip-start-input').value;
  var end = document.getElementById('trip-end-input').value;
  var budget = parseFloat(document.getElementById('trip-budget-input').value) || 0;
  var extra = document.getElementById('traveler-input').value.trim();
  if (extra && currentTravelers.indexOf(extra) === -1) currentTravelers.push(extra);
  if (!name) { showToast('Please enter a trip name!'); return; }
  if (!dest) { showToast('Please enter a destination!'); return; }
  if (currentTravelers.length === 0) { showToast('Add at least one traveler!'); return; }
  var trip = { id: Date.now().toString(), name: name, dest: dest, start: start, end: end, budget: budget, travelers: currentTravelers.slice(), expenses: [], itinerary: [], packing: [], createdAt: new Date().toISOString() };
  trips.unshift(trip); currentTripId = trip.id; saveTrips(); closeModal('modal-new-trip');
  showToast('"' + name + '" created! ✈️'); currentTripId = trip.id;
  showPage('trip');
}

