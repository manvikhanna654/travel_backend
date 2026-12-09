function renderSummaryCards(trip) {
  var totalSpent = trip.expenses.reduce(function(s, e) { return s + e.amount; }, 0);
  var perPerson = trip.travelers.length > 0 ? totalSpent / trip.travelers.length : 0;
  var amounts = trip.expenses.slice(-6).map(function(e) { return e.amount; });
  var maxAmount = Math.max.apply(Math, amounts.concat([1]));
  var bars = amounts.length ? amounts.map(function(amount) { return '<span style="height:' + Math.max(4, Math.round((amount / maxAmount) * 22)) + 'px"></span>'; }).join('') : '<span style="height:5px"></span><span style="height:9px"></span><span style="height:7px"></span>';
  var ringPct = trip.budget > 0 ? Math.min((totalSpent / trip.budget) * 100, 100) : (totalSpent > 0 ? 65 : 0);
  var circumference = 2 * Math.PI * 18;
  var ringOffset = circumference - (ringPct / 100) * circumference;
  var avatars = trip.travelers.slice(0, 4).map(function(name) { return '<span class="avatar-dot" title="' + name + '">' + initials(name) + '</span>'; }).join('');
  if (trip.travelers.length > 4) avatars += '<span class="avatar-dot avatar-more">+' + (trip.travelers.length - 4) + '</span>';
  var activityDots = trip.expenses.slice(-4).map(function(exp) { return '<span class="activity-dot" title="' + exp.desc + '"></span>'; }).join('');
  if (!activityDots) activityDots = '<span class="activity-dot is-muted"></span><span class="activity-dot is-muted"></span><span class="activity-dot is-muted"></span>';
  var money = function(value) { return value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 }); };
  return '<div class="summary-stat summary-stat-spent"><div class="stat-card-inner"><div class="stat-card-top"><span class="stat-icon"><span class="material-symbols-outlined">payments</span></span><span class="stat-kicker">This journey</span></div><span class="stat-value">&#8377;' + money(totalSpent) + '</span><div class="stat-label">Total Spent</div><div class="spark-bars" aria-label="Recent spend trend">' + bars + '</div></div></div>' +
    '<div class="summary-stat summary-stat-person"><div class="stat-card-inner"><div class="stat-card-top"><span class="stat-icon"><span class="material-symbols-outlined">person</span></span><span class="stat-kicker">Fair share</span></div><span class="stat-value">&#8377;' + money(perPerson) + '</span><div class="stat-label">Per Person</div><div class="progress-ring" aria-label="Budget share"><svg viewBox="0 0 44 44"><circle class="ring-track" cx="22" cy="22" r="18"></circle><circle class="ring-value" cx="22" cy="22" r="18" style="stroke-dasharray:' + circumference + ';stroke-dashoffset:' + ringOffset + '"></circle></svg><span>' + Math.round(ringPct) + '%</span></div></div></div>' +
    '<div class="summary-stat summary-stat-travelers"><div class="stat-card-inner"><div class="stat-card-top"><span class="stat-icon"><span class="material-symbols-outlined">group</span></span><span class="stat-kicker">The crew</span></div><span class="stat-value">' + trip.travelers.length + '</span><div class="stat-label">Travelers</div><div class="avatar-stack" aria-label="Travelers">' + avatars + '</div></div></div>' +
    '<div class="summary-stat summary-stat-expenses"><div class="stat-card-inner"><div class="stat-card-top"><span class="stat-icon"><span class="material-symbols-outlined">receipt_long</span></span><span class="stat-kicker">Logged so far</span></div><span class="stat-value">' + trip.expenses.length + '</span><div class="stat-label">Expenses</div><div class="activity-dots" aria-label="Recent expenses">' + activityDots + '</div></div></div>';
}

function renderTripPage() {
  var trip = getTrip(); if (!trip) { showPage('dashboard'); return; }
  updateWeatherLocation(trip);
  document.getElementById('trip-title').textContent = trip.name;
  var sidebarTitle = document.getElementById('sidebar-trip-title');
  if (sidebarTitle) sidebarTitle.textContent = trip.name;
  var datesBadge = document.getElementById('trip-dates-badge');
  if (datesBadge) datesBadge.querySelector('.badge-text').textContent = trip.dest + (trip.start ? ' · ' + fmtDate(trip.start) + ' - ' + fmtDate(trip.end) : '');
  var cd = getCountdown(trip.start);
  var el = document.getElementById('trip-countdown');
  if (cd === null) el.textContent = '📅 No date set';
  else if (cd > 0) el.textContent = '📅 ' + cd + ' days to go!';
  else if (cd === 0) el.textContent = '🎉 Trip starts TODAY!';
  else el.textContent = '📸 ' + Math.abs(cd) + ' days ago';
  var totalSpent = trip.expenses.reduce(function(s, e) { return s + e.amount; }, 0);
  var perPerson = trip.travelers.length > 0 ? totalSpent / trip.travelers.length : 0;
  document.getElementById('trip-summary-grid').innerHTML =
    '<div class="summary-stat"><div class="flip-inner"><div class="flip-front"><span class="stat-emoji">💰</span><div class="stat-label">Total Spent</div></div><div class="flip-back"><span class="stat-value">&#8377;' + totalSpent.toFixed(2) + '</span><div class="stat-label">Total Spent</div></div></div></div>' +
    '<div class="summary-stat"><div class="flip-inner"><div class="flip-front"><span class="stat-emoji">🧑</span><div class="stat-label">Per Person</div></div><div class="flip-back"><span class="stat-value">&#8377;' + perPerson.toFixed(2) + '</span><div class="stat-label">Per Person</div></div></div></div>' +
    '<div class="summary-stat"><div class="flip-inner"><div class="flip-front"><span class="stat-emoji">👥</span><div class="stat-label">Travelers</div></div><div class="flip-back"><span class="stat-value">' + trip.travelers.length + '</span><div class="stat-label">Travelers</div></div></div></div>' +
    '<div class="summary-stat"><div class="flip-inner"><div class="flip-front"><span class="stat-emoji">🧾</span><div class="stat-label">Expenses</div></div><div class="flip-back"><span class="stat-value">' + trip.expenses.length + '</span><div class="stat-label">Expenses</div></div></div></div>';
  document.getElementById('trip-summary-grid').innerHTML = renderSummaryCards(trip);
  document.getElementById('trip-meta-bar').innerHTML = trip.travelers.map(function(t) {
    return '<span class="chip chip-crew"><span class="material-symbols-outlined" style="font-size:0.8rem;">person</span>' + t + '</span>';
  }).join('');
  switchTab('expenses');
}

function populateExpenseModal() {
  var trip = getTrip(); if (!trip) return;
  document.getElementById('exp-paidby-input').innerHTML = trip.travelers.map(function(t) { return '<option value="' + t + '">' + t + '</option>'; }).join('');
  document.getElementById('exp-split-checks').innerHTML = trip.travelers.map(function(t) {
    return '<label style="display:flex;align-items:center;gap:5px;cursor:pointer;font-size:0.82rem;"><input type="checkbox" value="' + t + '" checked style="accent-color:var(--primary);width:14px;height:14px;"/> ' + t + '</label>';
  }).join('');
}

async function uploadReceipt(file) {
  var token = localStorage.getItem('authToken');
  if (!token || !file) return null;
  var formData = new FormData();
  formData.append('receipt', file);
  var response = await fetch(API_BASE + '/uploads/receipts', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + token },
    body: formData
  });
  var result = await response.json();
  if (!response.ok) throw new Error(result.message || 'Receipt upload failed.');
  return result.receiptUrl;
}

async function openReceipt(event, receiptUrl) {
  event.preventDefault();
  var receiptWindow = window.open('', '_blank');
  if (!receiptWindow) { showToast('Please allow pop-ups to view the receipt.'); return; }
  receiptWindow.document.write('<p style="font-family:Arial;padding:24px;">Loading receipt...</p>');
  try {
    var response = await fetch(receiptUrl, { headers: { 'Authorization': 'Bearer ' + localStorage.getItem('authToken') } });
    if (!response.ok) throw new Error('Receipt could not be opened.');
    var objectUrl = URL.createObjectURL(await response.blob());
    receiptWindow.location.href = objectUrl;
  } catch (error) { receiptWindow.close(); showToast(error.message); }
}

async function addExpense() {
  var trip = getTrip(); if (!trip) return;
  var desc = document.getElementById('exp-desc-input').value.trim();
  var amount = parseFloat(document.getElementById('exp-amount-input').value);
  var category = document.getElementById('exp-category-input').value;
  var paidBy = document.getElementById('exp-paidby-input').value;
  var receiptInput = document.getElementById('exp-receipt-input');
  var receiptFile = receiptInput && receiptInput.files[0];
  var splitBoxes = document.querySelectorAll('#exp-split-checks input:checked');
  var splitBetween = Array.from(splitBoxes).map(function(b) { return b.value; });
  if (!desc) { showToast('Add a description!'); return; }
  if (!amount || amount <= 0) { showToast('Enter a valid amount!'); return; }
  if (splitBetween.length === 0) { showToast('Select who to split between!'); return; }
  var receiptUrl = null;
  if (receiptFile) {
    if (receiptFile.size > 5 * 1024 * 1024) { showToast('Receipt must be smaller than 5 MB.'); return; }
    try { showToast('Uploading receipt...'); receiptUrl = await uploadReceipt(receiptFile); }
    catch (error) { showToast(error.message || 'Receipt upload failed.'); return; }
  }
  trip.expenses.push({ id: Date.now().toString(), desc: desc, amount: amount, category: category, paidBy: paidBy, splitBetween: splitBetween, settled: false, receiptUrl: receiptUrl, receiptName: receiptFile ? receiptFile.name : '', createdAt: new Date().toISOString() });
  saveTrips(); closeModal('modal-add-expense');
  document.getElementById('exp-desc-input').value = ''; document.getElementById('exp-amount-input').value = ''; if (receiptInput) receiptInput.value = '';
  updateTripInCloud(trip); // async: sync new expense to cloud
  renderExpenses(); updateSummaryStats(); showToast('Expense added! 🧾');
}

function updateSummaryStats() {
  var trip = getTrip(); if (!trip) return;
  var totalSpent = trip.expenses.reduce(function(s, e) { return s + e.amount; }, 0);
  var perPerson = trip.travelers.length > 0 ? totalSpent / trip.travelers.length : 0;
  var sg = document.getElementById('trip-summary-grid');
  if (sg) sg.innerHTML =
    '<div class="summary-stat"><div class="flip-inner"><div class="flip-front"><span class="stat-emoji">💰</span><div class="stat-label">Total Spent</div></div><div class="flip-back"><span class="stat-value">&#8377;' + totalSpent.toFixed(2) + '</span><div class="stat-label">Total Spent</div></div></div></div>' +
    '<div class="summary-stat"><div class="flip-inner"><div class="flip-front"><span class="stat-emoji">🧑</span><div class="stat-label">Per Person</div></div><div class="flip-back"><span class="stat-value">&#8377;' + perPerson.toFixed(2) + '</span><div class="stat-label">Per Person</div></div></div></div>' +
    '<div class="summary-stat"><div class="flip-inner"><div class="flip-front"><span class="stat-emoji">👥</span><div class="stat-label">Travelers</div></div><div class="flip-back"><span class="stat-value">' + trip.travelers.length + '</span><div class="stat-label">Travelers</div></div></div></div>' +
    '<div class="summary-stat"><div class="flip-inner"><div class="flip-front"><span class="stat-emoji">🧾</span><div class="stat-label">Expenses</div></div><div class="flip-back"><span class="stat-value">' + trip.expenses.length + '</span><div class="stat-label">Expenses</div></div></div></div>';
  if (sg) sg.innerHTML = renderSummaryCards(trip);
}

function renderExpenses() {
  var trip = getTrip(); if (!trip) return;
  var total = trip.expenses.reduce(function(s, e) { return s + e.amount; }, 0);
  if (trip.budget > 0) {
    document.getElementById('budget-bar-wrap').style.display = 'block';
    var pct = Math.min((total / trip.budget) * 100, 100);
    document.getElementById('budget-bar-fill').style.width = pct + '%';
    var budgetFill = document.getElementById('budget-bar-fill');
    var budgetState = total > trip.budget ? ' over' : (pct >= 75 ? ' warning' : ' healthy');
    budgetFill.className = 'budget-bar-fill' + budgetState;
    document.getElementById('budget-label').textContent = '\u20b9' + total.toFixed(0) + ' / \u20b9' + trip.budget;
  }
  var list = document.getElementById('receipts-list');
  if (trip.expenses.length === 0) {
    list.innerHTML = '<div class="receipts-empty-box"><span class="receipts-empty-icon">🧾</span><span class="receipts-empty-title">No receipts yet!</span><p class="receipts-empty-sub">Hit <strong>+ Add Expense</strong> to log your first spend.<br>Everything is split automatically between travelers.</p></div>';
  } else {
    list.innerHTML = trip.expenses.map(function(exp, i) {
      var perPerson = (exp.amount / exp.splitBetween.length).toFixed(2);
      var sign = i % 2 === 0 ? '-' : '+'; var deg = 1 + (i % 2);
      var receiptLink = exp.receiptUrl ? '<a class="receipt-file-link" href="#" data-receipt-url="' + escapeHtml(exp.receiptUrl) + '" onclick="openReceipt(event, this.dataset.receiptUrl)">📎 View receipt</a>' : '';
      return '<div class="receipt-slip" style="transform:rotate(' + sign + deg + 'deg);' + (exp.settled ? 'opacity:0.55;' : '') + '">' +
        '<div class="receipt-dashed" style="display:flex;justify-content:space-between;align-items:flex-start;">' +
        '<div><p class="receipt-desc">' + exp.desc + (exp.settled ? ' <span style="color:var(--secondary);font-family:Caveat,cursive;font-size:0.95rem;">✓ settled</span>' : '') + '</p>' +
        '<p class="receipt-meta">' + CAT_ICONS[exp.category] + ' ' + exp.category + ' · Paid by ' + exp.paidBy + '</p>' +
        '<p class="receipt-meta" style="margin-top:3px;">Split: ' + exp.splitBetween.join(', ') + ' · \u20b9' + perPerson + '/person</p></div>' +
        '<span class="receipt-amount">\u20b9' + exp.amount.toFixed(2) + '</span></div>' +
        receiptLink +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button class="btn-icon" onclick="toggleSettled(\'' + exp.id + '\')" style="font-size:0.7rem;">' + (exp.settled ? '↩ Unsettle' : '✓ Settle') + '</button>' +
        '<button class="btn-icon btn-danger" onclick="deleteExpense(\'' + exp.id + '\')" style="font-size:0.7rem;">✕ Remove</button></div></div>';
    }).join('');
  }
  renderExpenseChart(trip);
}

function renderExpenseChart(trip) {
  var cats = ['food', 'stay', 'transport', 'activities', 'misc'];
  var totals = cats.map(function(c) {
    return trip.expenses.filter(function(e) { return e.category === c; }).reduce(function(s, e) { return s + e.amount; }, 0);
  });
  var totalSpent = totals.reduce(function(a, b) { return a + b; }, 0);

  var wrap = document.getElementById('chart-wrap-container');
  var centerVal = document.getElementById('chart-center-val');
  var centerLbl = document.querySelector('.chart-center-sticker .center-label');
  var totalValEl = document.getElementById('legend-total-val');

  if (expenseChart) { expenseChart.destroy(); expenseChart = null; }

  var hasData = totals.some(function(v) { return v > 0; });

  // Update center sticker & legend total
  if (centerVal) centerVal.textContent = '\u20b9' + totalSpent.toLocaleString();
  if (centerLbl) centerLbl.textContent = 'total';
  if (totalValEl) totalValEl.textContent = '\u20b9' + totalSpent.toLocaleString();

  // If no data, use dummy equal proportions for preview donut chart
  var chartData = hasData ? totals : [1, 1, 1, 1, 1];
  var chartColors = cats.map(function(c) { return CAT_COLORS[c]; });

  var ctx = document.getElementById('expense-chart');
  if (ctx) {
    expenseChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: cats.map(function(c) { return CAT_NAMES[c] || c; }),
        datasets: [{
          data: chartData,
          backgroundColor: chartColors,
          borderWidth: 3,
          borderColor: '#FAF5E9',
          hoverBorderColor: '#2D231F',
          hoverOffset: 6
        }]
      },
      options: {
        cutout: '68%',
        rotation: -90,
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: hasData,
            backgroundColor: '#2D231F',
            titleFont: { family: 'Caveat', size: 14 },
            bodyFont: { family: 'Caveat', size: 13 },
            padding: 10,
            displayColors: false,
            callbacks: {
              label: function(context) {
                var idx = context.dataIndex;
                var val = totals[idx];
                var pct = totalSpent > 0 ? ((val / totalSpent) * 100).toFixed(0) : '0';
                return '\u20b9' + val.toFixed(0) + ' (' + pct + '%)';
              }
            }
          }
        },
        onHover: function(event, elements) {
          if (elements && elements.length > 0 && hasData) {
            var index = elements[0].index;
            var cat = cats[index];
            var val = totals[index];
            if (centerVal) centerVal.textContent = '\u20b9' + val.toFixed(0);
            if (centerLbl) centerLbl.textContent = (CAT_NAMES[cat] || cat).toLowerCase();
          } else {
            if (centerVal) centerVal.textContent = '\u20b9' + totalSpent.toLocaleString();
            if (centerLbl) centerLbl.textContent = 'total';
          }
        }
      }
    });
  }

  // Render legend list with all 5 categories
  document.getElementById('category-summary').innerHTML = cats.map(function(c, i) {
    var val = totals[i];
    var pct = totalSpent > 0 ? ((val / totalSpent) * 100).toFixed(0) : '0';
    return '<div class="legend-row" onmouseenter="highlightChartSlice(' + i + ')" onmouseleave="highlightChartSlice(-1)">' +
      '<div class="legend-left">' +
        '<span class="legend-swatch" style="background:' + CAT_COLORS[c] + ';"></span>' +
        '<span>' + CAT_ICONS[c] + ' ' + (CAT_NAMES[c] || c) + '</span>' +
      '</div>' +
      '<div class="legend-dots"></div>' +
      '<div class="legend-right">' +
        '<span class="legend-amount">\u20b9' + (val > 0 ? val.toFixed(0) : '0') + '</span>' +
        '<span class="legend-pct">' + pct + '%</span>' +
      '</div>' +
    '</div>';
  }).join('');
}

function highlightChartSlice(index) {
  if (!expenseChart) return;
  if (index >= 0) {
    expenseChart.setActiveElements([{ datasetIndex: 0, index: index }]);
  } else {
    expenseChart.setActiveElements([]);
  }
  expenseChart.update();
}

function toggleSettled(expId) { var trip = getTrip(); if (!trip) return; var exp = trip.expenses.find(function(e) { return e.id === expId; }); if (exp) { exp.settled = !exp.settled; saveTrips(); renderExpenses(); updateSummaryStats(); } }
function deleteExpense(expId) { var trip = getTrip(); if (!trip) return; trip.expenses = trip.expenses.filter(function(e) { return e.id !== expId; }); saveTrips(); renderExpenses(); updateSummaryStats(); }

