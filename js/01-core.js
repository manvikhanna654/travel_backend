var legacyTrips = JSON.parse(localStorage.getItem('ts_trips') || '[]');
var trips = [];
var currentTripId = null;
var currentTravelers = [];
var expenseChart = null;
var guestName = null; // Name of a user who joined via shared link
var API_BASE = window.TRIPSPLIT_API_BASE || 'http://localhost:5000/api';
var weatherCache = Object.create(null);
var weatherRequestSerial = 0;
var destinationCountryHints = { bali: 'ID' };

// ─── JSONBIN CLOUD CONFIG ─────────────────────────────────────────────────────
// Using JSONBin.io (free public bin) as the shared cloud REST API.
// Each trip is stored as an individual bin. The bin ID IS the trip's cloud key.
// Students: Sign up at https://jsonbin.io/ and replace JSONBIN_KEY with your own.
var JSONBIN_KEY = null;
var JSONBIN_BASE = null;


var CAT_ICONS = { food: '🍟', stay: '🏠', transport: '🚗', activities: '🎡', misc: '📌' };
var CAT_NAMES = { food: 'Food', stay: 'Stay', transport: 'Transport', activities: 'Activities', misc: 'Misc' };
var CAT_COLORS = { food: '#C85A44', stay: '#6B8E4E', transport: '#4A7B9D', activities: '#D4A038', misc: '#8B5D7A' };
var CARD_ROTS = ['card-r1', 'card-r2', 'card-r3', 'card-r4'];
var WASHI = ['washi-green', 'washi-blue', 'washi-orange'];
var DEST_PHOTOS = {
  alps: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=400&q=75',
  bali: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=75',
  florence: 'https://images.unsplash.com/photo-1534351735168-2f8b31a5b0ae?w=400&q=75',
  paris: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&q=75',
  tokyo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=75',
  manali: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=400&q=75',
  goa: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&q=75',
  rome: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&q=75',
  london: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400&q=75',
  santorini: 'https://images.unsplash.com/photo-1507501336603-6760d5b09d47?w=400&q=75',
  default: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=75'
};
var CURATED_CAFES = {
  goa: [
    ['Baba Au Rum', 'A relaxed Panjim favourite for creative plates, coffee, and cocktails.', 4.8],
    ['Cafe Bodega', 'A leafy courtyard cafe inside a heritage art space with easy brunches.', 4.7],
    ['Artjuna', 'A bright Anjuna garden cafe known for healthy bowls, bakes, and a calm atmosphere.', 4.6],
    ['Mojigao', 'A lush Assagao hideaway for slow breakfasts, fresh juices, and long lunches.', 4.7],
    ['Cafe Chocolatti', 'A cosy chocolate-and-coffee stop surrounded by a peaceful garden.', 4.5],
    ['Patisserie Victoria', 'A charming Panjim bakery cafe for pastries, tea, and quick sweet breaks.', 4.4]
  ],
  bali: [
    ['Revolver Espresso', 'A lively Seminyak coffee bar serving strong espresso and all-day comfort food.', 4.8],
    ['Sisterfields', 'A bright brunch spot with coffee, salads, and generous plates in Seminyak.', 4.7],
    ['Kynd Community', 'A colourful plant-based cafe famous for smoothie bowls and playful interiors.', 4.6],
    ['The Loft', 'A relaxed Canggu cafe with coffee, brunch plates, and a laid-back workspace feel.', 4.5],
    ['Crate Cafe', 'A popular Canggu breakfast stop with fresh juices and generous cafe classics.', 4.5],
    ['Milk & Madu', 'A friendly family-style cafe for pizza, coffee, brunch, and sunset bites.', 4.6]
  ]
};
var CURATED_CAFE_IMAGES = [
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&q=80',
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=900&q=80',
  'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=900&q=80',
  'https://images.unsplash.com/photo-1511081692775-05d0f180a065?w=900&q=80'
];

async function apiRequest(path, options) {
  var requestOptions = options || {};
  requestOptions.headers = Object.assign({ 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + localStorage.getItem('authToken') }, requestOptions.headers || {});
  var response = await fetch(API_BASE + path, requestOptions);
  var result = await response.json();
  if (!response.ok) throw new Error(result.message || 'Backend request failed');
  return result;
}

function saveTrips() {
  var trip = getTrip();
  if (trip) saveTripToBackend(trip);
}

async function saveTripToBackend(trip) {
  if (!trip || !localStorage.getItem('authToken')) return null;
  setSyncBadge('syncing');
  try {
    var result = await apiRequest('/trips', { method: 'POST', body: JSON.stringify({ trip: trip }) });
    setSyncBadge('synced');
    return result.trip;
  } catch (error) {
    setSyncBadge(null);
    console.warn('Could not save trip to MongoDB:', error.message);
    return null;
  }
}

async function deleteTripFromBackend(id) {
  try { await apiRequest('/trips/' + encodeURIComponent(id), { method: 'DELETE' }); }
  catch (error) { console.warn('Could not delete trip from MongoDB:', error.message); }
}

async function loadTripsFromBackend() {
  try {
    var result = await apiRequest('/trips');
    trips = result.trips || [];
    if (trips.length === 0 && Array.isArray(legacyTrips) && legacyTrips.length > 0) {
      trips = legacyTrips;
      for (var i = 0; i < trips.length; i++) await saveTripToBackend(trips[i]);
    }
    localStorage.removeItem('ts_trips');
  } catch (error) {
    console.warn('Could not load trips from MongoDB:', error.message);
    trips = [];
    showToast('Could not load your trips from the backend.');
  }
}
function getTrip() { return trips.find(function(t) { return t.id === currentTripId; }); }

function showPage(page) {
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  document.getElementById('page-' + page).classList.add('active');
  document.querySelectorAll('.nav-link').forEach(function(n) { n.classList.remove('active'); });
  if (page === 'dashboard') { document.getElementById('nav-dashboard').classList.add('active'); renderDashboard(); updateWeatherLocation(null); }
  if (page === 'trip') { document.getElementById('nav-trip').classList.add('active'); renderTripPage(); }
  window.scrollTo(0, 0);
}

