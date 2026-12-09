// ─── POLLS SYSTEM ─────────────────────────────────────────────────────────

var POLL_EMOJIS = ['🍕','🍜','🥗','🏖️','🎡','🎭','🗺️','🚂','🌮','☕','🏕️','🍦','🎶','🍹','⛵'];
var POLL_REACTIONS = [
  { key: 'like', emoji: '👍', label: 'Like' },
  { key: 'cheer', emoji: '👏🏻', label: 'Cheer' },
  { key: 'celebrate', emoji: '🎉', label: 'Celebrate' },
  { key: 'appreciate', emoji: '✨', label: 'Appreciate' },
  { key: 'smile', emoji: '🙂', label: 'Smile' }
];

function togglePollReaction(pollId, reactionKey) {
  var trip = getTrip(); if (!trip || !trip.polls) return;
  var poll = trip.polls.find(function(p) { return p.id === pollId; });
  if (!poll) return;
  if (!poll.reactions) poll.reactions = {};
  if (!poll.reactions[reactionKey]) poll.reactions[reactionKey] = [];

  var voterName = guestName || (trip.travelers[0] || 'Traveler');
  var idx = poll.reactions[reactionKey].indexOf(voterName);
  if (idx !== -1) {
    poll.reactions[reactionKey].splice(idx, 1);
  } else {
    poll.reactions[reactionKey].push(voterName);
  }
  saveTrips();
  updateTripInCloud(trip);
  renderPolls();
}

function addPollOptionRow() {
  var wrap = document.getElementById('poll-options-wrap');
  var count = wrap.querySelectorAll('.poll-option-row').length + 1;
  var defaultEmoji = POLL_EMOJIS[(count - 1) % POLL_EMOJIS.length];
  var row = document.createElement('div');
  row.className = 'poll-option-row';
  row.innerHTML = '<input class="journal-input poll-opt-emoji" type="text" value="' + defaultEmoji + '" maxlength="2" title="Emoji" />' +
    '<input class="journal-input poll-option-input" type="text" placeholder="Option title (e.g. Spot ' + count + ')" />' +
    '<input class="journal-input poll-option-sub" type="text" placeholder="Short note (e.g. Sunset view)" />' +
    '<button class="poll-opt-remove" onclick="removePollOptionRow(this)">\u2715</button>';
  wrap.appendChild(row);
}
function removePollOptionRow(btn) {
  var wrap = document.getElementById('poll-options-wrap');
  if (wrap.querySelectorAll('.poll-option-row').length <= 2) { showToast('Need at least 2 options!'); return; }
  btn.parentElement.remove();
}

function createPoll() {
  var trip = getTrip(); if (!trip) return;
  var question = document.getElementById('poll-question-input').value.trim();
  if (!question) { showToast('Enter a poll question!'); return; }
  var rows = document.querySelectorAll('#poll-options-wrap .poll-option-row');
  var options = Array.from(rows).map(function(row, i) {
    var emojiInput = row.querySelector('.poll-opt-emoji');
    var titleInput = row.querySelector('.poll-option-input');
    var subInput = row.querySelector('.poll-option-sub');
    var emoji = emojiInput ? emojiInput.value.trim() : POLL_EMOJIS[i % POLL_EMOJIS.length];
    var text = titleInput ? titleInput.value.trim() : '';
    var sub = subInput ? subInput.value.trim() : '';
    return { id: i.toString(), text: text, sub: sub, emoji: emoji || POLL_EMOJIS[i % POLL_EMOJIS.length], votes: [] };
  }).filter(function(opt) { return opt.text !== ''; });

  if (options.length < 2) { showToast('Add at least 2 options!'); return; }
  if (!trip.polls) trip.polls = [];
  var poll = {
    id: Date.now().toString(),
    question: question,
    createdBy: guestName || (trip.travelers[0] || 'You'),
    createdAt: new Date().toISOString(),
    options: options,
    reactions: {}
  };
  trip.polls.unshift(poll);
  saveTrips();
  updateTripInCloud(trip);
  closeModal('modal-create-poll');
  // Reset modal fields
  document.getElementById('poll-question-input').value = '';
  renderPolls();
  showToast('Poll launched! Time to vote ✌️');
}

function castVote(pollId, optionId) {
  var trip = getTrip(); if (!trip || !trip.polls) return;
  var voterName = guestName || (trip.travelers[0] || 'Traveler');
  var poll = trip.polls.find(function(p) { return p.id === pollId; });
  if (!poll) return;
  // Remove previous vote by this person across all options (one vote per person)
  poll.options.forEach(function(opt) {
    opt.votes = opt.votes.filter(function(v) { return v !== voterName; });
  });
  // Add vote to chosen option
  var chosen = poll.options.find(function(o) { return o.id === optionId; });
  if (chosen) chosen.votes.push(voterName);
  saveTrips();
  updateTripInCloud(trip);
  renderPolls();
  showToast('Vote cast! ✌️');
}

function deletePoll(pollId) {
  var trip = getTrip(); if (!trip || !trip.polls) return;
  if (!confirm('Delete this poll?')) return;
  trip.polls = trip.polls.filter(function(p) { return p.id !== pollId; });
  saveTrips();
  updateTripInCloud(trip);
  renderPolls();
  showToast('Poll removed.');
}

function renderPolls() {
  var trip = getTrip(); if (!trip) return;
  
  // Render trip header badges
  var badgesBar = document.getElementById('polls-trip-badges');
  if (badgesBar) {
    var dateStr = trip.start ? new Date(trip.start + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Summer 2025';
    var dayCount = (trip.itinerary && trip.itinerary.length > 0) ? (trip.itinerary.length + ' Days') : 'Trip Diary';
    badgesBar.innerHTML =
      '<span class="poll-trip-tag">📍 ' + trip.dest + '</span>' +
      '<span class="poll-trip-tag">📖 ' + dayCount + '</span>' +
      '<span class="poll-trip-tag">👥 ' + trip.travelers.length + ' crew</span>' +
      '<span class="poll-trip-tag">☀️ ' + dateStr + '</span>';
  }

  if (badgesBar) badgesBar.innerHTML =
      '<span class="poll-trip-tag poll-tag-location"><span class="badge-icon">&#128205;</span><span>' + trip.dest + '</span></span>' +
      '<span class="poll-trip-tag poll-tag-diary"><span class="badge-icon">&#128214;</span><span>' + dayCount + '</span></span>' +
      '<span class="poll-trip-tag poll-tag-crew"><span class="badge-icon">&#128101;</span><span>' + trip.travelers.length + ' crew</span></span>' +
      '<span class="poll-trip-tag poll-tag-date"><span class="badge-icon">&#128197;</span><span>' + dateStr + '</span></span>';

  var container = document.getElementById('polls-list');
  if (!trip.polls || trip.polls.length === 0) {
    container.innerHTML = 
      '<div class="polls-empty">' +
        '<span style="font-size:3.5rem;">🗳️</span>' +
        '<p style="font-family:\'Caveat\',cursive;font-size:1.8rem;color:var(--primary);margin-top:8px;">No polls yet!</p>' +
        '<p style="font-size:0.9rem;color:var(--on-surf-var);">Create your first poll and let the group decide together!</p>' +
        '<button class="btn btn-primary" onclick="openModal(\'modal-create-poll\')" style="margin-top:14px;box-shadow:2px 3px 0 rgba(29,28,19,0.3);">+ Launch First Poll</button>' +
      '</div>';
    return;
  }

  var myName = guestName || (trip.travelers[0] || '');
  var WASHI_COLORS = ['washi-green','washi-blue','washi-orange'];

  container.innerHTML = trip.polls.map(function(poll, pi) {
    var totalVotes = poll.options.reduce(function(s, o) { return s + o.votes.length; }, 0);
    var myVote = '';
    poll.options.forEach(function(o) { if (o.votes.indexOf(myName) !== -1) myVote = o.id; });
    var winnerVotes = Math.max.apply(null, poll.options.map(function(o) { return o.votes.length; }));

    var optionsHtml = poll.options.map(function(opt, oi) {
      var pct = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
      var isMyVote = myVote === opt.id;
      var isWinner = totalVotes > 0 && opt.votes.length === winnerVotes && winnerVotes > 0;
      var rot = oi % 2 === 0 ? '-0.8' : '0.6';
      var voterChips = opt.votes.length > 0 ? 
        '<div class="poll-voter-chips">' + opt.votes.map(function(v) { return '<span class="poll-voter-chip" title="' + v + '">' + v + '</span>'; }).join('') + '</div>' : '';

      return '<div class="poll-option-card' + (isMyVote ? ' poll-voted' : '') + (isWinner ? ' poll-winner' : '') + '" style="transform:rotate(' + rot + 'deg);">' +
        (isMyVote ? '<div class="poll-stamp">VOTED ✋</div>' : '') +
        (isWinner && totalVotes > 0 ? '<div class="poll-winner-ribbon">🏆 Leading</div>' : '') +
        '<div class="poll-option-emoji-box">' + opt.emoji + '</div>' +
        '<div class="poll-option-content">' +
          '<h5 class="poll-option-text">' + opt.text + '</h5>' +
          (opt.sub ? '<p class="poll-option-sub-desc">' + opt.sub + '</p>' : '') +
          (totalVotes > 0 ? 
            '<div class="poll-results-row">' +
              '<div class="poll-bar-bg"><div class="poll-bar-fill' + (isWinner ? ' winner' : '') + '" style="width:' + pct + '%;"></div></div>' +
              '<span class="poll-pct">' + pct + '% (' + opt.votes.length + ')</span>' +
            '</div>' : '') +
          voterChips +
          '<button class="poll-vote-btn' + (isMyVote ? ' voted' : '') + '" onclick="castVote(\'' + poll.id + '\',\'' + opt.id + '\')">' +
            (isMyVote ? '✓ Voted' : 'Vote ✋') +
          '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var timeAgo = (function(iso) { 
      var diff = Math.round((Date.now() - new Date(iso)) / 60000); 
      if (diff < 1) return 'just now';
      if (diff < 60) return diff + 'm ago'; 
      if (diff < 1440) return Math.round(diff/60) + 'h ago'; 
      return Math.round(diff/1440) + 'd ago'; 
    })(poll.createdAt);

    // Build Reactions Bar
    var reactionsObj = poll.reactions || {};
    var reactionBtnsHtml = POLL_REACTIONS.map(function(r) {
      var voters = reactionsObj[r.key] || [];
      var isReacted = voters.indexOf(myName) !== -1;
      var count = voters.length;
      return '<button class="poll-reaction-btn' + (isReacted ? ' reacted' : '') + '" data-label="' + r.label + '" onclick="togglePollReaction(\'' + poll.id + '\',\'' + r.key + '\')">' +
        r.emoji + (count > 0 ? '<span class="poll-reaction-count">' + count + '</span>' : '') +
      '</button>';
    }).join('');

    var reactionSummaryHtml = Object.keys(reactionsObj).map(function(k) {
      var voters = reactionsObj[k] || [];
      if (voters.length === 0) return '';
      var rObj = POLL_REACTIONS.find(function(pr) { return pr.key === k; });
      var emoji = rObj ? rObj.emoji : k;
      return '<span class="poll-reaction-chip" title="' + voters.join(', ') + '">' + emoji + ' ' + voters.length + '</span>';
    }).join('');

    var reactionsBarHtml = 
      '<div class="poll-reaction-bar-container">' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
          '<span class="poll-reaction-bar-title">Reactions</span>' +
          '<div class="poll-reaction-bar">' + reactionBtnsHtml + '</div>' +
        '</div>' +
        (reactionSummaryHtml ? '<div class="poll-reactions-summary">' + reactionSummaryHtml + '</div>' : '') +
      '</div>';

    return '<div class="poll-card" style="transform:rotate(' + (pi % 2 === 0 ? '-0.5' : '0.4') + 'deg);">' +
      '<div class="washi-tape ' + WASHI_COLORS[pi % 3] + ' poll-washi"></div>' +
      '<div class="poll-card-header">' +
        '<div style="flex:1;">' +
          '<div class="poll-question-wrap">' +
            '<h4 class="poll-question">' + poll.question + '</h4>' +
            '<svg class="poll-wavy-underline" viewBox="0 0 200 10" fill="none" xmlns="http://www.w3.org/2000/svg">' +
              '<path d="M2 5C15 2 28 8 41 5C54 2 67 8 80 5C93 2 106 8 119 5C132 2 145 8 158 5C171 2 184 8 198 5" stroke="#C85A44" stroke-width="2.5" stroke-linecap="round" />' +
            '</svg>' +
          '</div>' +
          '<div class="poll-meta-row">' +
            '<span class="poll-author">by ' + poll.createdBy + ' · ' + timeAgo + '</span>' +
            '<span class="poll-status-pill">' + (totalVotes > 0 ? '🗳️ ' + totalVotes + ' vote' + (totalVotes !== 1 ? 's' : '') : '⏱️ Open to votes') + '</span>' +
          '</div>' +
        '</div>' +
        '<button class="btn-icon btn-danger poll-del-btn" onclick="deletePoll(\'' + poll.id + '\')" title="Delete Poll">' +
          '<span class="material-symbols-outlined" style="font-size:0.95rem;">delete</span>' +
        '</button>' +
      '</div>' +
      '<div class="poll-options-grid">' + optionsHtml + '</div>' +
      reactionsBarHtml +
    '</div>';
  }).join('');
}


