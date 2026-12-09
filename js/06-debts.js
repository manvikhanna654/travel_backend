function calculateDebts(trip) {
  var balances = {}; trip.travelers.forEach(function(t) { balances[t] = 0; });
  trip.expenses.filter(function(e) { return !e.settled; }).forEach(function(exp) {
    var share = exp.amount / exp.splitBetween.length;
    exp.splitBetween.forEach(function(p) { balances[p] = (balances[p] || 0) - share; });
    balances[exp.paidBy] = (balances[exp.paidBy] || 0) + exp.amount;
  });
  return balances;
}
function simplifyDebts(balances) {
  var creditors = [], debtors = [];
  Object.entries(balances).forEach(function(e) { var p = e[0], b = e[1]; if (b > 0.01) creditors.push({ person: p, amount: b }); else if (b < -0.01) debtors.push({ person: p, amount: -b }); });
  creditors.sort(function(a, b) { return b.amount - a.amount; }); debtors.sort(function(a, b) { return b.amount - a.amount; });
  var tx = [], ci = 0, di = 0;
  while (ci < creditors.length && di < debtors.length) {
    var cr = creditors[ci], db = debtors[di], amt = Math.min(cr.amount, db.amount);
    tx.push({ from: db.person, to: cr.person, amount: amt }); cr.amount -= amt; db.amount -= amt;
    if (cr.amount < 0.01) ci++; if (db.amount < 0.01) di++;
  }
  return tx;
}
function renderDebts() {
  var trip = getTrip(); if (!trip) return;
  var balances = calculateDebts(trip); var tx = simplifyDebts(balances);
  var dlist = document.getElementById('debts-list');
  dlist.innerHTML = tx.length === 0 ? '<div style="text-align:center;padding:24px;font-family:Caveat,cursive;font-size:1.6rem;color:var(--secondary);">&#127881; All settled up!</div>' :
    tx.map(function(t) { return '<div class="debt-card"><span>' + t.from + '</span><span style="color:var(--primary);font-weight:700;">\u2192 \u20b9' + t.amount.toFixed(2) + ' \u2192</span><span>' + t.to + '</span><span class="badge badge-owe">owes</span></div>'; }).join('');
  document.getElementById('balances-list').innerHTML = Object.entries(balances).map(function(e) {
    var p = e[0], b = e[1];
    return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:var(--surface);border:1px solid var(--outline-variant);margin-bottom:6px;box-shadow:1px 1px 0 rgba(29,28,19,0.1);">' +
      '<span><span class="material-symbols-outlined" style="font-size:0.9rem;vertical-align:middle;">person</span> ' + p + '</span>' +
      '<span style="font-family:Space Mono,monospace;font-weight:700;color:' + (b >= 0 ? 'var(--secondary)' : 'var(--error)') + ';">' + (b >= 0 ? '+' : '') + '\u20b9' + Math.abs(b).toFixed(2) + '</span></div>';
  }).join('');
}


