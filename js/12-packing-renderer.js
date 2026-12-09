// Refined scrapbook packing renderer. Kept as an override so existing trip data and controls remain compatible.
function renderPackingList() {
  var trip = getTrip(); if (!trip) return;
  var checked = trip.packing.filter(function(item) { return item.checked; }).length;
  document.getElementById('packing-progress-badge').textContent = checked + '/' + trip.packing.length + ' packed';
  var list = document.getElementById('packing-list');
  if (trip.packing.length === 0) {
    list.innerHTML = '<div class="packing-empty"><span class="packing-empty__icon">🎒</span><div><strong>Your bag is ready for a story.</strong><span>Add your first item above — passport, sunscreen, or something you can’t leave behind ✦</span></div></div>';
    return;
  }
  list.innerHTML = trip.packing.map(function(item) {
    return '<div class="pack-item ' + (item.checked ? 'checked' : '') + '">' +
      '<button class="pack-check ' + (item.checked ? 'checked' : '') + '" onclick="togglePack(\'' + item.id + '\')" aria-label="' + (item.checked ? 'Mark ' : 'Pack ') + item.text + '">' + (item.checked ? '✓' : '') + '</button>' +
      '<span class="pack-item__icon" aria-hidden="true">' + (item.checked ? '✓' : '✦') + '</span>' +
      '<span class="pack-item__text">' + item.text + '</span>' +
      '<span class="pack-item__status">' + (item.checked ? 'packed' : 'to pack') + '</span>' +
      '<button class="pack-remove" onclick="deletePackItem(\'' + item.id + '\')" title="Remove item" aria-label="Remove ' + item.text + '">×</button></div>';
  }).join('');
}

