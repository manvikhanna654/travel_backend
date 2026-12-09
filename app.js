(function loadAppFeatures() {
  var scripts = [
  "js/01-core.js",
  "js/02-weather.js",
  "js/03-ui-and-trip-creation.js",
  "js/04-dashboard.js",
  "js/05-trip-and-expenses.js",
  "js/06-debts.js",
  "js/07-polls.js",
  "js/08-itinerary-cafes-packing.js",
  "js/09-cloud-sync.js",
  "js/10-auth.js",
  "js/11-app-init-and-sharing.js",
  "js/12-packing-renderer.js"
];
  var index = 0;

  function loadNext() {
    if (index >= scripts.length) return;
    var script = document.createElement('script');
    script.src = scripts[index++];
    script.onload = loadNext;
    script.onerror = function () {
      console.error('Could not load ' + script.src);
    };
    document.body.appendChild(script);
  }

  loadNext();
})();
